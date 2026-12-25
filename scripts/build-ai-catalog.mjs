import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import postcss from 'postcss';
import { rules, BREAKPOINTS } from '../packages/utilities/scripts/generate.mjs';
import { RULES as CHECK_RULES } from '../packages/cli/bin/check.mjs';
import { readRuleTables, buildModes, buildMotion, buildIcons, buildCharts, assertRealNames, readComponentChoices } from './ai-catalog-extensions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const outputs = new Map();
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const exists = p => fs.existsSync(path.join(root, p));
const json = x => JSON.stringify(x, null, 2) + '\n';
// Large generated data: one record per line. Half the size of indented JSON, and a changed record is still one changed line.
const rows = list => list.length ? `[\n${list.map(x => JSON.stringify(x)).join(',\n')}\n]` : '[]';
const recordJson = x => Array.isArray(x) ? rows(x) + '\n' : `{\n${Object.entries(x).map(([key, value]) => `${JSON.stringify(key)}:${Array.isArray(value) ? rows(value) : JSON.stringify(value)}`).join(',\n')}\n}\n`;
const hash = x => crypto.createHash('sha256').update(x).digest('hex');
function files(dir) {
  if (!exists(dir)) return [];
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name, 'en')).flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
}
const sources = {};
const source = id => { if (!(id in sources)) sources[id] = read(id); return id; };
const emit = (p, content) => outputs.set(p, typeof content === 'string' ? content : json(content));
const parse = id => ts.createSourceFile(id, sources[source(id)], ts.ScriptTarget.Latest, true, id.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const authored = files('ai/authoring').filter(p => p.endsWith('.json')).map(p => JSON.parse(read(p)));
const guidance = authored.flatMap(x => x.packages ?? []);
const sections = authored.flatMap(x => x.sections ?? []).filter(s => !s.optional || s.sourcePaths.every(exists));
const authoredModes = authored.flatMap(x => x.modes ?? []);
const authoredMotion = authored.flatMap(x => x.motion ?? []);
const authoredSkills = authored.flatMap(x => x.skills ?? []);
// Virtari Native is a separate workspace under native/. Its packages, their
// guidance (one JSON file per package) and its example pages join the same
// catalog when the folder exists, marked with platform "react-native".
const NATIVE = 'native';
const nativeRoot = exists(`${NATIVE}/package.json`) ? JSON.parse(read(`${NATIVE}/package.json`)) : null;
const nativeAuthored = files(`${NATIVE}/ai/authoring`).filter(p => p.endsWith('.json')).map(p => JSON.parse(read(p)));
const nativeGuidance = nativeAuthored.flatMap(data => data.packages ?? (data.id ? [data] : []));
// Native foundation sections name their sources relative to native/ and get their own skill names.
for (const section of nativeAuthored.flatMap(data => data.sections ?? [])) {
  const sourcePaths = section.sourcePaths.map(p => `${NATIVE}/${p}`);
  if (sourcePaths.every(exists)) sections.push({ ...section, id: `native-${section.id}`, area: 'react-native', sourcePaths });
}
const warnings = [];
unique(sections, 'section');
function unique(records, label) {
  const seen = new Set();
  for (const x of records) { if (seen.has(x.id)) throw new Error(`Duplicate ${label}: ${x.id}`); seen.add(x.id); }
}
unique(guidance, 'authored package'); unique(sections, 'section');
const packages = [];
const types = new Map();
const dependencyIndexes=new Map();
function externalIndex(module,from) {
  if(dependencyIndexes.has(module)) return dependencyIndexes.get(module);
  const resolved=ts.resolveModuleName(module,path.join(root,from),{moduleResolution:ts.ModuleResolutionKind.Bundler},ts.sys).resolvedModule;
  if(!resolved) throw new Error(`Install dependencies before indexing re-exported module ${module}`);
  const ast=ts.createSourceFile(resolved.resolvedFileName,fs.readFileSync(resolved.resolvedFileName,'utf8'),ts.ScriptTarget.Latest,true);
  const symbols=[];
  for(const node of ast.statements) {
    if(ts.isExportDeclaration(node)&&node.exportClause&&ts.isNamedExports(node.exportClause)) for(const e of node.exportClause.elements) symbols.push({name:e.name.text,kind:node.isTypeOnly||e.isTypeOnly?'type':'export'});
    else if(node.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)&&node.name?.text) symbols.push({name:node.name.text,kind:ts.isTypeAliasDeclaration(node)||ts.isInterfaceDeclaration(node)?'type':'export'});
  }
  const sourceId=`ai/dependencies/${module.replace(/^@/,'').replaceAll('/','-')}-exports.json`;
  const data={module,version:resolved.packageId?.version ?? null,symbols};
  sources[sourceId]=json(data); emit(sourceId,data);
  const result={module,version:data.version,symbolCount:symbols.length,symbolsSourceId:sourceId};
  dependencyIndexes.set(module,result);return result;
}
function addPackage(base, id, pkg, authoredPackage, platform) {
  const sourceIds = files(`${base}/${id}/src`).filter(p => /\.(tsx?|css)$/.test(p));
  if (exists(`${base}/${id}/package.json`)) sourceIds.push(`${base}/${id}/package.json`);
  if (exists(`${base}/${id}/scripts/generate.mjs`)) sourceIds.push(`${base}/${id}/scripts/generate.mjs`);
  sourceIds.forEach(source);
  const publicSymbols = [], externalReexports = [], declarations = [], forwarded = [];
  const visitBarrel = (p, entrypoint, seen = new Set()) => {
    if (seen.has(p) || !exists(p)) return;
    seen.add(p);
    const ast = parse(p);
    for (const node of ast.statements) {
      if (ts.isExportDeclaration(node)) {
        if (node.exportClause && ts.isNamedExports(node.exportClause)) for (const e of node.exportClause.elements) publicSymbols.push({ name:e.name.text, kind:node.isTypeOnly || e.isTypeOnly ? 'type' : 'export', entrypoint, sourceId:p });
        else if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) && node.moduleSpecifier.text.startsWith('.')) {
          const stem = path.posix.normalize(path.posix.join(path.posix.dirname(p), node.moduleSpecifier.text));
          const target = [stem+'.ts',stem+'.tsx',stem+'/index.ts',stem+'/index.tsx'].find(exists);
          if (target) visitBarrel(target, entrypoint, seen);
        } else if (!node.exportClause && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
          // A native barrel forwards sibling workspace packages; those are catalog packages already.
          if (platform === 'react-native' && node.moduleSpecifier.text.startsWith('@virtari-packages/')) forwarded.push(node.moduleSpecifier.text.split('/')[1]);
          else if (platform === 'react-native') { try { externalReexports.push({...externalIndex(node.moduleSpecifier.text,p),entrypoint,sourceId:p}); } catch { warnings.push(`${id}: dependency ${node.moduleSpecifier.text} is not installed here, so its forwarded names are not indexed`); } }
          else externalReexports.push({...externalIndex(node.moduleSpecifier.text,p),entrypoint,sourceId:p});
        }
      } else if (node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
        if (node.name?.text) publicSymbols.push({ name:node.name.text, kind:ts.isTypeAliasDeclaration(node)||ts.isInterfaceDeclaration(node)?'type':'export',entrypoint,sourceId:p });
        if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name)) publicSymbols.push({name:d.name.text,kind:'export',entrypoint,sourceId:p});
      }
    }
  };
  const exportLeaves = value => typeof value==='string'?[value]:Object.values(value??{}).flatMap(exportLeaves);
  for (const [sub, target] of Object.entries(pkg.exports ?? {})) {
    const js=exportLeaves(target).find(p=>/\.(m?js)$/.test(p));
    if(!js) continue;
    const stem=`${base}/${id}/`+js.replace(/^\.\/dist\//,'src/').replace(/\.(m?js)$/,'');
    const p=[stem+'.ts',stem+'.tsx'].find(exists);
    if(p) visitBarrel(p,sub==='.'?pkg.name:pkg.name+sub.slice(1));
  }
  // Native packages are consumed from source, so their barrel is src/index.ts whatever the export map says.
  if (platform === 'react-native' && !publicSymbols.length) for (const p of [`${base}/${id}/src/index.ts`, `${base}/${id}/src/index.tsx`]) visitBarrel(p, pkg.name);
  for (const p of sourceIds.filter(p => /\.tsx?$/.test(p))) {
    for (const node of parse(p).statements) {
      if(!node.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)) continue;
      if(ts.isInterfaceDeclaration(node)||ts.isTypeAliasDeclaration(node)) declarations.push({sourceId:p,code:node.getText()});
      if(ts.isFunctionDeclaration(node)) declarations.push({sourceId:p,code:node.body?node.getText().slice(0,node.body.getStart()-node.getStart()).trimEnd()+';':node.getText()});
    }
  }
  types.set(id,declarations);
  const symbolKeys = new Set();
  packages.push({id,name:pkg.name,version:pkg.version,platform,category:authoredPackage?.category ?? 'pending',description:authoredPackage?.description ?? pkg.description ?? id,exports:pkg.exports,publicSymbols:publicSymbols.filter(s => {const k=s.entrypoint+':'+s.name;if(symbolKeys.has(k)) return false;symbolKeys.add(k);return true;}),externalReexports,sourceIds,exampleIds:[],guidance:authoredPackage?.guidance ?? [],pitfalls:authoredPackage?.pitfalls ?? [],related:[...new Set([...(authoredPackage?.related ?? []), ...forwarded])],skill:`ai/skills/virtari-${id}/SKILL.md`});
}
const webPlatform = id => id.startsWith('react-') || id === 'primitives' ? 'react' : 'web';
for (const id of fs.readdirSync(path.join(root, 'packages')).sort()) {
  if (!exists(`packages/${id}/package.json`)) continue;
  const authoredPackage = guidance.find(x => x.id === id);
  if (!authoredPackage) throw new Error(`Missing authored guidance: ${id}`);
  addPackage('packages', id, JSON.parse(read(`packages/${id}/package.json`)), authoredPackage, webPlatform(id));
}
const nativeIds = exists(`${NATIVE}/packages`) ? fs.readdirSync(path.join(root, NATIVE, 'packages')).sort().filter(id => exists(`${NATIVE}/packages/${id}/src`)) : [];
const nativeFallback = id => {
  warnings.push(`${id}: no guidance in ${NATIVE}/ai/authoring/${id}.json, so its skill carries only the shared native conventions`);
  return { category: 'native', description: `Virtari Native ${id.replace(/^native-/, '').replaceAll('-', ' ')} for React Native.`, guidance: ['Read the exported names and prop types in the API reference before use; this package has no reviewed guidance yet.', 'Follow the shared native conventions: every value comes from the theme, every pressable is the Virtari Pressable, and layout uses start and end.'], pitfalls: ['Do not assume the web package\'s props all exist here. Check the native source.'], related: [] };
};
for (const id of nativeIds) {
  const manifest = exists(`${NATIVE}/packages/${id}/package.json`) ? JSON.parse(read(`${NATIVE}/packages/${id}/package.json`)) : {};
  const pkg = { name: `@virtari-packages/${id}`, version: nativeRoot?.version ?? '0.0.0', exports: { '.': './src/index.ts' }, ...manifest };
  const authoredPackage = nativeGuidance.find(x => x.id === id) ?? nativeFallback(id);
  addPackage(`${NATIVE}/packages`, id, pkg, authoredPackage, 'react-native');
}
// Native packages land one by one, so a relation to one that is not here yet is dropped, not fatal.
for (const p of packages.filter(x => x.platform === 'react-native')) p.related = p.related.filter(r => r !== p.id && packages.some(x => x.id === r));
for (const p of nativeGuidance) if (!packages.some(x => x.id === p.id)) warnings.push(`${NATIVE}/ai/authoring names ${p.id}, which has no package folder yet`);
for (const p of guidance) if (!packages.some(x => x.id === p.id)) throw new Error(`Unknown authored package ${p.id}`);
for (const p of packages) for (const r of p.related) if (!packages.some(x => x.id === r)) throw new Error(`Unknown related package ${p.id} -> ${r}`);
for (const s of sections) {
  s.skill = `ai/skills/virtari-foundation-${s.id}/SKILL.md`;
  for (const p of s.sourcePaths) {if (!exists(p)) throw new Error(`Missing section source ${p}`); if (fs.statSync(path.join(root,p)).isFile()) source(p);}
}

const tokens = [];
for (const p of Object.keys(sources).filter(p => p.endsWith('.css'))) {
  const ast = postcss.parse(sources[p], { from:p });
  ast.walkDecls(/^--/, decl => {
    const ancestors = []; let parent = decl.parent;
    while (parent && parent.type !== 'root') {ancestors.unshift(parent); parent = parent.parent;}
    const selector = ancestors.filter(x => x.type === 'rule').map(x => x.selector).join(' ');
    const conditions = ancestors.filter(x => x.type === 'atrule').map(x => `@${x.name} ${x.params}`.trim());
    const category = p.startsWith('packages/tokens/') ? p.slice('packages/tokens/src/'.length).split('/')[0].replace('.css','') : 'component';
    tokens.push({id:`${p}:${decl.source.start.line}:${decl.source.start.column}`,name:decl.prop,value:decl.value,selector,conditions,category,sourceId:p,line:decl.source.start.line});
  });
}
const utilitySource = source('packages/utilities/scripts/generate.mjs');
const breakpointSource = read('packages/tokens/src/breakpoints.css');
const utilityCategory = declarations => {
  const p = declarations.map(x => x.property).join(' ');
  if (/margin|padding|gap/.test(p)) return 'spacing';
  if (/width|height|inline-size|block-size|aspect-ratio/.test(p)) return 'sizing';
  if (/font|text|line-height|letter-spacing|white-space|word|overflow-wrap/.test(p)) return 'typography';
  if (/background|color|opacity|border|shadow/.test(p)) return 'appearance';
  if (/overflow|scroll/.test(p)) return 'scroll';
  if (/position|inset|top|bottom|left|right|z-index/.test(p)) return 'position';
  if (/cursor|pointer|user-select|touch/.test(p)) return 'interaction';
  return 'layout';
};
const utilities = [];
for (const breakpoint of ['',...BREAKPOINTS]) for (const [name,css] of rules) {
  const declarations = [];
  postcss.parse(`x{${css}}`).walkDecls(d => declarations.push({property:d.prop,value:d.value}));
  // Builder names carry CSS selector escapes; the catalog lists the HTML class.
  const literal = name.replaceAll('\\', '');
  const className = breakpoint ? `${breakpoint}:${literal}` : literal;
  const duplicate = utilities.find(u => u.id === className);
  if (duplicate) {
    // Preserve declaration order when the generator repeats a selector: later
    // declarations win in CSS (e.g. min-w-0 emits a literal zero after its token).
    duplicate.declarations.push(...declarations);
    continue;
  }
  const condition = breakpoint ? breakpointSource.match(new RegExp(`@custom-media\\s+--vds-${breakpoint}\\s+([^;]+)`))?.[1] ?? `(--vds-${breakpoint})` : null;
  utilities.push({id:className,className,category:utilityCategory(declarations),declarations,breakpoint:breakpoint||null,condition,sourceId:utilitySource});
}
const examples = [];
// Core ships three separate accessibility helpers; they are not responsive utilities.
postcss.parse(read('packages/core/src/utilities.css')).walkRules(rule => {
  for (const selector of rule.selectors) {
    const className=selector.trim().slice(1);
    if(!/^vds-[a-z-]+$/.test(className)) throw new Error(`Review complex core utility selector: ${selector}`);
    const declarations=[]; rule.walkDecls(d=>declarations.push({property:d.prop,value:d.value}));
    utilities.push({id:className,className,category:'accessibility',declarations,breakpoint:null,condition:null,sourceId:source('packages/core/src/utilities.css')});
  }
});
for (const p of files('apps/docs/src/pages').filter(p => /\.tsx$/.test(p))) {
  const ast = parse(p);
  const imports = ast.statements.filter(ts.isImportDeclaration).map(n => n.getText());
  const packageIds = packages.filter(pkg => ast.statements.some(n => ts.isImportDeclaration(n)&&ts.isStringLiteral(n.moduleSpecifier)&&(n.moduleSpecifier.text===pkg.name||n.moduleSpecifier.text.startsWith(pkg.name+'/')))).map(pkg=>pkg.id);
  const page = path.posix.basename(p,'.tsx').replace(/Page$/,'').replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase();
  let number = 0;
  function walk(node) {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'Section') {
      number++;
      const attr = node.openingElement.attributes.properties.find(a => ts.isJsxAttribute(a)&&a.name.text==='title');
      const title = attr?.initializer ? (ts.isStringLiteral(attr.initializer) ? attr.initializer.text : attr.initializer.getText()) : `Example ${number}`;
      const line = ast.getLineAndCharacterOfPosition(node.getStart()).line+1;
      examples.push({id:`${page}/${number}`,title,page,packageIds,sourceId:p,startLine:line,endLine:ast.getLineAndCharacterOfPosition(node.end).line+1,code:node.getText(),imports});
    }
    ts.forEachChild(node,walk);
  }
  walk(ast);
  // Pages with custom/factory demos remain readable even without Section wrappers.
  if (!number) examples.push({id:`${page}/page`,title:`${page} page`,page,packageIds,sourceId:p,startLine:1,endLine:sources[p].split('\n').length,code:null,imports});
}
// Native example pages: one record per <Demo>, or the whole page when it has none.
for (const p of files(`${NATIVE}/apps/example/src/pages`).filter(p => /Page\.tsx$/.test(p))) {
  source(p);
  const ast = parse(p);
  const imports = ast.statements.filter(ts.isImportDeclaration).map(n => n.getText());
  const packageIds = packages.filter(pkg => pkg.platform === 'react-native' && ast.statements.some(n => ts.isImportDeclaration(n)&&ts.isStringLiteral(n.moduleSpecifier)&&(n.moduleSpecifier.text===pkg.name||n.moduleSpecifier.text.startsWith(pkg.name+'/')))).map(pkg=>pkg.id);
  const page = 'native-' + path.posix.basename(p,'.tsx').replace(/Page$/,'').replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase();
  let number = 0;
  const walk = node => {
    if ((ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'Demo') || (ts.isJsxSelfClosingElement(node) && node.tagName.getText() === 'Demo')) {
      number++;
      const attributes = (ts.isJsxElement(node) ? node.openingElement : node).attributes.properties;
      const attr = attributes.find(a => ts.isJsxAttribute(a)&&a.name.getText()==='title');
      const title = attr?.initializer ? (ts.isStringLiteral(attr.initializer) ? attr.initializer.text : attr.initializer.getText()) : `Example ${number}`;
      examples.push({id:`${page}/${number}`,title,page,packageIds,sourceId:p,startLine:ast.getLineAndCharacterOfPosition(node.getStart()).line+1,endLine:ast.getLineAndCharacterOfPosition(node.end).line+1,code:node.getText(),imports});
    }
    ts.forEachChild(node,walk);
  };
  walk(ast);
  if (!number) examples.push({id:`${page}/page`,title:`${page} page`,page,packageIds,sourceId:p,startLine:1,endLine:sources[p].split('\n').length,code:null,imports});
}
for (const p of files('apps/docs/src').filter(p => /\.(tsx?|css|json)$/.test(p)&&!p.includes('/data/generated'))) source(p);
for (const p of files(`${NATIVE}/docs`).filter(p => p.endsWith('.md'))) source(p);
for (const p of files('docs').filter(p => p.endsWith('.md'))) source(p);
for (const p of packages) p.exampleIds = examples.filter(x => x.packageIds.includes(p.id)).map(x=>x.id);
const bullet = items => items.map(x => `- ${x}`).join('\n');
const fence = (text,lang='') => `${'`'.repeat(Math.max(3,...Array.from(text.matchAll(/`+/g),m=>m[0].length+1)))}${lang}\n${text}\n${'`'.repeat(Math.max(3,...Array.from(text.matchAll(/`+/g),m=>m[0].length+1)))}`;
const nativeDocs = files(`${NATIVE}/docs`).filter(p => p.endsWith('.md'));
const webDocs = ['docs/design-language.md','docs/surface-styles.md','docs/color-system.md','docs/nested-surfaces.md','docs/radius-audit.md','docs/component-quality.md','docs/source-registry.md'].filter(exists);
// A shared document is kept once per area, in the skill that owns it. Every other
// skill links to that copy by a path that holds wherever skills are sibling folders.
const WEB_OWNER = 'virtari-design-system', NATIVE_OWNER = 'virtari-react-native';
const sectionRequires = new Map();
const sharedOwner = p => webDocs.includes(p) ? WEB_OWNER : nativeDocs.includes(p) ? NATIVE_OWNER : null;
const sharedLink = p => `../../${sharedOwner(p)}/references/${path.posix.basename(p)}`;
for (const p of [...webDocs, ...nativeDocs]) emit(`ai/skills/${sharedOwner(p)}/references/${path.posix.basename(p)}`, read(p));
// The rules an agent needs even when it opens a package skill and nothing else.
const always = native => native
  ? `## Always\n\n- Every color, space, size, radius, type size, shadow and spring comes from the theme (\`useTheme()\`). Never write a literal value.\n- Every pressable is the Virtari \`Pressable\`, with a role, a name and a state.\n- Never give an icon beside text a \`size\`: the component that holds the text sets it. Beside a heading or a line of text, use \`leftSection\` of \`Heading\` or \`Text\`.\n- Lay out with \`start\` and \`end\`, never \`left\` and \`right\`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.\n- Search the installed source before building: a component that exists is installed with \`virtari add <item>\`, not rebuilt.\n- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the \`${NATIVE_OWNER}\` skill, which is installed next to this one; [design contracts](references/design.md) links to them.\n`
  : `## Always\n\n- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use \`var(--vds-*)\` semantic roles, never numbered color steps.\n- Never guess a name. A \`--vds-*\` token or \`vds-u-*\` class must exist in the installed source. There are no Tailwind classes, arbitrary values or \`hover:\` variants.\n- Never write a raw \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<dialog>\`, \`<table>\` or \`<hr>\` when the Virtari component exists. Search the target, then \`virtari list\`, before creating one.\n- Never give an icon beside text a \`size\`: the component that holds the text sets it. Beside a heading or a line of text, use \`leftSection\` of \`Heading\` or \`Text\`.\n- Never position application content with \`absolute\` or \`fixed\`, a negative margin or a \`translate\` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.\n- Never use \`left\`/\`right\` properties, \`!important\` or \`outline: none\`. Every control has an accessible name.\n- Done means \`virtari check\` reports no finding. The lookup tables and every rule are in \`virtari-foundation-design-rules\`; the shared design contracts are kept once, in the \`${WEB_OWNER}\` skill, which is installed next to this one; [design contracts](references/design.md) links to them.\n`;
const nativeSkillBody = p => {
  const twin = packages.find(x => x.id === 'react-' + p.id.slice('native-'.length));
  return `# ${p.name}\n\nReact Native package of Virtari Native (snapshot ${p.version}). ${twin ? `It mirrors the web package \`${twin.name}\`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win.` : 'It has no web twin; the native source is the only contract.'} Do not invent exports, props or theme keys.\n\n## Workflow\n\n1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from \`${p.name}\`.\n2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need \`VirtariProvider\` above them.\n3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (\`useTheme()\`), never from a literal.\n4. With MCP, call \`get_record\` with collection \`packages\`, id \`${p.id}\`, then \`read_source\` for the returned source IDs. \`list_records\` with \`platform: "react-native"\` lists every native package.\n5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.\n\n## Integration rules\n\n${bullet(p.guidance)}\n\n## Known limits and mistakes to avoid\n\n${bullet(p.pitfalls.length?p.pitfalls:['Check the source contracts before adding unsupported behavior.'])}\n\nRelated package IDs: ${p.related.map(r=>'`'+r+'`').join(', ') || 'none'}. Discover their focused skills from the catalog; do not load all packages at once.\n\n${always(true)}`;
};
// The CLI is a tool, not something to import, so its skill lists commands instead of the component workflow.
const cliSkillBody = p => `# ${p.name}\n\nThe command line tool that installs Virtari as source the project owns, updates it, and checks application code against the design rules. There is nothing to import from it. This is a snapshot of version ${p.version}; \`npx virtari --help\` and \`npx virtari check --help\` in the project describe the installed one.\n\n## Commands\n\n| Command | What it does |\n| --- | --- |\n${[
  ['`virtari init`', 'Writes `virtari.json`, installs the base, the skills and the managed block in `AGENTS.md`. `--surface <mode,...>` adds surface modes, `--target` and `--skills-dir` choose the folders, `--no-skills` leaves the AI files out. Nothing is written until the registry has loaded. In a project that depends on `react-native` or `expo` it uses the Virtari Native registry and writes the React Native contract.'],
  ['`virtari add <item...>`', 'Installs items with the Virtari items they depend on, and the skill of each. On an installed item it updates the files nobody edited and stops, naming them, at files that were edited. `--overwrite` replaces those.'],
  ['`virtari diff <item...>`', 'Prints the lines that differ between the project and the registry, and says for each file whether it was edited here or only changed upstream. `--summary` prints one line per file, `--json` is for tools.'],
  ['`virtari list`', 'Every installable item of the registry in `virtari.json`.'],
  ['`virtari check [path...]`', 'The design-rule check. Exits 1 on any finding. In a React Native project it runs the native checker that the `virtari-ai` item installs.'],
  ['`virtari doctor`', 'Reports a missing target, leftover package imports, a missing install record or missing AI files.'],
  ['`virtari skills list`, `add`, `sync`', '`add` installs the skills the project uses, a named skill or an `--area`. `sync` refreshes installed skill files that nobody edited and lists the edited ones; `--overwrite` replaces those too.'],
].map(row => `| ${row.join(' | ')} |`).join('\n')}\n\n\`--dry-run\` previews \`init\`, \`add\` and \`skills\` without writing. \`--cwd <dir>\` runs any command in another folder. The record of what was installed, with a hash for each file, is \`.virtari/installed.json\`; commit it, because it is how an edit is told from an older version.\n\n## Rules for using it\n\n${bullet(p.guidance)}\n\n## Known limits and mistakes to avoid\n\n${bullet(p.pitfalls.length?p.pitfalls:['Check the source contracts before adding unsupported behavior.'])}\n\nRelated package IDs: ${p.related.map(r=>'`'+r+'`').join(', ') || 'none'}. [Source files of this snapshot](references/api.md).\n\n## Always\n\n- Never copy component source by hand or from another project. Install it with \`virtari add <item>\`, so its dependencies, its install record and its skill come with it.\n- Never pass \`--overwrite\` to get past a refused update before reading \`virtari diff <item>\`. The files the message names hold edits made in this project.\n- Never edit \`.virtari/installed.json\` by hand.\n- Done means \`virtari check\` reports no finding and \`virtari doctor\` reports a healthy installation.\n`;
for (const p of packages) {
  const dir = path.posix.dirname(p.skill), name = path.posix.basename(dir);
  const native = p.platform === 'react-native';
  const primaryPages = [...new Set(examples.filter(e => native ? e.page === p.id : e.page === p.id.replace(/^react-/, '') || (p.id==='react-text' && e.page==='heading')).map(e=>e.sourceId))];
  if (native) emit(p.skill,`---\nname: ${name}\ndescription: ${JSON.stringify(`Use when building, reviewing, or troubleshooting ${p.name} in a React Native or Expo app. ${p.description}`.slice(0,1024))}\n---\n\n${nativeSkillBody(p)}`);
  else if (p.id === 'cli') emit(p.skill,`---\nname: ${name}\ndescription: ${JSON.stringify(`Use when installing, updating, checking or troubleshooting Virtari source with the ${p.name} command line tool. ${p.description}`.slice(0,1024))}\n---\n\n${cliSkillBody(p)}`);
  else emit(p.skill,`---\nname: ${name}\ndescription: ${JSON.stringify(`Use when building, reviewing, or troubleshooting ${p.name}. ${p.description}`.slice(0,1024))}\n---\n\n# ${p.name}\n\nUse the existing package and its composition API. Verify the installed version against this snapshot (${p.version}); do not invent exports, class names, CSS variables, or Tailwind utilities.\n\n**In a project that has \`virtari.json\`, import this from the local target, for example \`<target>/components/<item>\`.** Every \`@virtari-packages/*\` import path below applies only to package-consumer mode, and \`virtari check\` rejects it in a source-owned project. For props, the component's \`.tsx\` file in the target is short and authoritative.\n\n## Workflow\n\n1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect \`virtari.json\` and the configured local target. If \`virtari list\` shows a matching registry item but it is absent locally, install that exact item with \`virtari add <item>\` and import the installed source.\n2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.\n3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing \`--vds-*\` semantic variables and exact \`vds-u-*\` utilities.\n4. For complete repository context, use MCP \`get_record\` with collection \`packages\`, id \`${p.id}\`, then \`read_source\` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.\n5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.\n\n## Integration rules\n\n${bullet(p.guidance)}\n\n## Known limits and mistakes to avoid\n\n${bullet(p.pitfalls.length?p.pitfalls:['Check the source contracts before adding unsupported behavior.'])}\n\nRelated package IDs: ${p.related.map(r=>'`'+r+'`').join(', ') || 'none'}. Discover their focused skills from the catalog; do not load all packages at once.\n\n${always(false)}`);
  emit(`${dir}/references/api.md`,`# ${p.name} API snapshot\n\nVersion: ${p.version}. Export entry points (exact package.json map):\n\n${fence(JSON.stringify(p.exports ?? {},null,2),'json')}\n\n${native?'React Native packages ship no stylesheet. Styles are objects built from the theme.':'Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.'}\n\n## Public symbols\n\n${p.publicSymbols.length? p.publicSymbols.map(s=>`- \`${s.name}\` (${s.kind}) from \`${s.entrypoint}\`; source: \`${s.sourceId}\`.`).join('\n'):'This package has no inventoried JavaScript barrel exports; use its package export map.'}\n\n## Source type declarations\n\n${types.get(p.id).map(d=>`Source: \`${d.sourceId}\`\n\n${fence(d.code,'tsx')}`).join('\n\n')}\n\n## Source files\n\n${bullet(p.sourceIds.map(s=>'`'+s+'`'))}\n`);
  if(p.externalReexports.length) {
    outputs.set(`${dir}/references/api.md`,outputs.get(`${dir}/references/api.md`)+`\n## Dependency re-exports\n\nThis package also forwards dependency exports. Explicit local exports take precedence over export-star names. Read [dependency names](external-exports.md) only when selecting a forwarded symbol.\n`);
    emit(`${dir}/references/external-exports.md`,p.externalReexports.map(e=>`## ${e.module} ${e.version}\n\nForwarded by \`${e.entrypoint}\`; ${e.symbolCount} dependency names. MCP source ID: \`${e.symbolsSourceId}\`.\n\n${fence(sources[e.symbolsSourceId],'json')}`).join('\n\n'));
  }
  const exampleLinks = primaryPages.map(s => {const dest=`examples/${path.posix.basename(s)}.md`; emit(`${dir}/references/${dest}`,`# Original documentation page\n\nSource ID: \`${s}\`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.\n\n${fence(sources[s],'tsx')}\n`); return `- [${path.posix.basename(s)}](${dest})`;});
  emit(`${dir}/references/examples.md`,`# Existing examples\n\n${exampleLinks.join('\n') || 'No dedicated page matches this package. Use the catalog-linked examples below and retrieve their full source via MCP or the repository.'}\n\nAll documentation sections importing this package (some demonstrate another package):\n\n${bullet(examples.filter(e=>e.packageIds.includes(p.id)).map(e=>`\`${e.id}\` — ${e.title}; source \`${e.sourceId}\` lines ${e.startLine}–${e.endLine}.`))}\n\nMCP: \`get_record({collection:"examples",id:"<example ID>"})\`; then \`read_source\` for full page context. A section fragment may reference imports, state, helper components, assets, docs CSS or shared page scaffolding.\n`);
  const designDocs=native?nativeDocs:webDocs;
  emit(`${dir}/references/design.md`,`# Shared design contracts\n\nRead only the contract relevant to your change. Each document is kept once, in the \`${native?NATIVE_OWNER:WEB_OWNER}\` skill, which the Virtari CLI installs next to this one:\n\n${designDocs.map(s=>`- [${path.posix.basename(s)}](${sharedLink(s)})`).join('\n')}\n`);
}
for (const s of sections) {
  const dir=path.posix.dirname(s.skill), name=path.posix.basename(dir);
  emit(s.skill,`---\nname: ${name}\ndescription: ${JSON.stringify(`Use when implementing or reviewing Virtari ${s.name}. ${s.description}`.slice(0,1024))}\n---\n\n# ${s.name}\n\n${s.description}\n\n${bullet(s.guidance)}\n\n## Required usage\n\nUse only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.\n\n## Pitfalls\n\n${bullet(s.pitfalls)}\n\nRead [source reference](references/source.md) for exact definitions. Query MCP \`list_records\` in \`tokens\` or \`utilities\` for filtered, paginated inventory; use \`get_record\` for this section ID \`${s.id}\`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.\n`);
  const paths=s.sourcePaths.flatMap(p=>fs.statSync(path.join(root,p)).isDirectory()?files(p):[p]).filter(p=>/\.(css|md|mjs|tsx?|json)$/.test(p));
  paths.forEach(source);
  sectionRequires.set(s.id,[...new Set(paths.map(sharedOwner).filter(Boolean))]);
  emit(`${dir}/references/source.md`,paths.map(p=>sharedOwner(p)?`## ${p}\n\nRead [${path.posix.basename(p)}](${sharedLink(p)}). It is kept once, in the \`${sharedOwner(p)}\` skill.`:`## ${p}\n\n${fence(sources[p],p.endsWith('.css')?'css':p.endsWith('.md')?'md':'tsx')}`).join('\n\n'));
  if(s.id==='css-utilities') {
    outputs.set(s.skill,outputs.get(s.skill)+`\nRead [exact base classes](references/classes.md) for the finite utility inventory and owning stylesheets.\n`);
    emit(`${dir}/references/classes.md`,`# Exact base classes\n\nImport the owning stylesheet: accessibility helpers use core; vds-u-* classes use utilities. Responsive versions apply only to vds-u-* classes.\n\n| Class | Category | Declarations |\n| --- | --- | --- |\n${utilities.filter(u=>!u.breakpoint).map(u=>`| \`${u.className}\` | ${u.category} | ${u.declarations.map(d=>'`'+d.property+': '+d.value+'`').join('; ')} |`).join('\n')}\n`);
  }
}
// Derived collections. Rule tables are read from every Markdown document that marks one.
const ruleDocuments = Object.keys(sources).filter(p => p.endsWith('.md') && (p.startsWith('docs/') || p.startsWith(`${NATIVE}/docs/`))).sort().map(p => [p, sources[p]]);
const ruleRecords = readRuleTables(ruleDocuments, CHECK_RULES);
unique(ruleRecords, 'rule');
for (const id of Object.keys(CHECK_RULES)) if (!ruleRecords.some(r => r.id === id)) throw new Error(`Checker rule ${id} is missing from the rule table in docs/design-rules.md`);
const optionalSource = p => exists(p) ? sources[source(p)] : null;
const modes = buildModes(authoredModes, tokens, file => optionalSource(`${NATIVE}/packages/${file}`));
const motion = buildMotion(authoredMotion, tokens, optionalSource(`${NATIVE}/packages/native-tokens/src/generated.ts`));
const iconExports = Object.keys(sources).find(p => /^ai\/dependencies\/tabler-icons-react-exports\.json$/.test(p));
const icons = buildIcons(iconExports ? JSON.parse(sources[iconExports]) : null);
const charts = buildCharts(packages, tokens);
const tokenNames = new Set(tokens.map(t => t.name)), utilityNames = new Set(utilities.map(u => u.id));
const byPlatform = platform => packages.filter(p => p.platform === platform);
const table = (head, rows) => `| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.map(r => `| ${r.map(c => String(c).replaceAll('|', '\\|')).join(' | ')} |`).join('\n')}`;
const ruleTable = area => { const rows = ruleRecords.filter(r => r.area === area); return rows.length ? table(['ID', 'Fails on', 'Do instead', 'Checked by'], rows.map(r => [r.id, r.failsOn, r.doInstead, r.checkedBy])) : 'No rule table for this area is in the repository yet.'; };
// Blocks an authored skill can place with {{name}}, so lists never go stale by hand.
const publicNames = new Set(packages.flatMap(p => p.publicSymbols.map(s => s.name)));
const componentChoices = readComponentChoices('docs/component-rules.md', optionalSource('docs/component-rules.md') ?? '', publicNames);
const NOT_A_COMPONENT = /(Props|Variant|Size|Color|Type|Value|Options|Mode|Position|Align|Layout|Shape|Tone|Kind|Strategy|Status|Orientation|Context|Detail|Format|Entry|Appearance|Animation|Effect|Speed|Side|Background|Gap|Gutter|Padding|Width|Justify|Cols|Span|Weight|Leading|Wrap|Element|Code|Ref|Instance|Input|Slice|Series|Curve|Forecast|Spring|Config)$/;
// Every package of one platform by category, so "which components exist" is never typed by hand.
const componentMap = platform => {
  const list = byPlatform(platform).concat(platform === 'react' ? byPlatform('web') : []);
  if (!list.length) return 'No package of this platform is in this snapshot.';
  const main = p => p.publicSymbols.map(s => s.name).filter(name => /^[A-Z][a-z]/.test(name) && (!NOT_A_COMPONENT.test(name) || /Input$/.test(name))).slice(0, 8);
  return [...new Set(list.map(p => p.category))].sort().map(category => `## ${category}\n\n${table(['Skill', 'Main exports', 'Use for'], list.filter(p => p.category === category).map(p => [`\`virtari-${p.id}\``, main(p).map(name => `\`${name}\``).join(', ') || 'no component', p.description]))}`).join('\n\n');
};
const blocks = {
  'component-choices': componentChoices.join('\n\n') || 'The component choice table is in docs/component-rules.md.',
  'component-map:react': componentMap('react'),
  'component-map:react-native': componentMap('react-native'),
  'rules:all': ruleTable('all'),
  'react-packages': byPlatform('react').map(p => `- \`virtari-${p.id}\`: ${p.description}`).join('\n'),
  'native-packages': byPlatform('react-native').map(p => `- \`virtari-${p.id}\`: ${p.description}`).join('\n') || 'No Virtari Native package is in this snapshot.',
  'chart-packages': packages.filter(p => /chart/.test(p.id)).map(p => `- \`virtari-${p.id}\` (${p.platform}): ${p.description}`).join('\n') || 'No chart package is in this snapshot. Do not draw charts by hand; the chart color roles below are all that exists so far.',
  'chart-colors': charts.filter(c => c.kind === 'color' && /chart-\d+$/.test(c.name)).map(c => `\`${c.name}\``).join(', '),
  'rules:react': ruleTable('react'),
  'rules:react-native': ruleTable('react-native'),
  'rules:design-file': ruleTable('design-file'),
  'surface-modes': table(['Mode', 'Separates by', 'Use for', 'Never'], modes.map(m => [`\`${m.id}\``, m.separatesBy, m.useFor, m.never])),
  'springs': table(['Spring', 'Use for', 'Web', 'React Native'], motion.filter(m => m.kind === 'spring').map(m => [m.name.slice('--vds-spring-'.length), m.use, `\`${m.name}\` with \`${m.pairWith}\``, m.reactNative ? `\`${m.reactNative}\`` : 'not available'])),
};
const skillMeta = new Map();
for (const p of packages) skillMeta.set(`virtari-${p.id}`, { area: p.platform === 'react-native' ? 'react-native' : 'react', kind: 'package', packageId: p.id, requires: [p.platform === 'react-native' ? NATIVE_OWNER : WEB_OWNER] });
for (const s of sections) skillMeta.set(`virtari-foundation-${s.id}`, { area: s.area ?? 'react', kind: 'foundation', sectionId: s.id, ...(sectionRequires.get(s.id).length ? { requires: sectionRequires.get(s.id) } : {}) });
for (const skill of authoredSkills) {
  if (!/^virtari-[a-z0-9-]+$/.test(skill.id) || skillMeta.has(skill.id)) throw new Error(`Invalid or duplicate authored skill ${skill.id}`);
  if (!['design-file', 'react', 'react-native', 'all'].includes(skill.area)) throw new Error(`Authored skill ${skill.id} needs an area`);
  if ((skill.requires ?? []).some(p => !exists(p))) continue;
  const base = `ai/authoring/skills/${skill.id}`, referenceIds = [];
  if (!exists(`${base}/SKILL.md`)) throw new Error(`Missing ${base}/SKILL.md`);
  for (const file of files(base)) {
    const content = read(file).replace(/\{\{([a-z:-]+)\}\}/g, (match, key) => { if (!(key in blocks)) throw new Error(`${file} uses unknown block ${match}`); return blocks[key]; });
    if (file.endsWith('.md')) assertRealNames(file, content, tokenNames, utilityNames);
    const target = `ai/skills/${skill.id}/${file.slice(base.length + 1)}`;
    emit(target, content);
    if (!target.endsWith('/SKILL.md')) { sources[target] = content; referenceIds.push(target); }
  }
  // A skill can carry a repository document as a reference, so an installed bundle holds the full rules.
  for (const { from, as } of skill.include ?? []) {
    if (!exists(from)) continue;
    const target = `ai/skills/${skill.id}/${as}`;
    // Links to sibling documents would not resolve inside a skill, so they become the document's repository path.
    const text = read(from).replace(/\[([^\]]+)\]\(\.\/([^)#]+)(#[^)]*)?\)/g, (match, label, file) => `${label} (\`${path.posix.join(path.posix.dirname(from), file)}\`)`);
    emit(target, text);
    sources[target] = text;
    referenceIds.push(target);
  }
  skillMeta.set(skill.id, { area: skill.area, kind: 'workflow', referenceIds });
}
const has = id => skillMeta.has(id);
const areaRows = [
  ['React or plain web code', 'this skill, from "Discover before implementation" on', '`virtari check` with no findings'],
  ...(has('virtari-design-file') ? [['The Virtari design file (the canvas)', '`virtari-design-file`', '`design.audit` with no high finding, and no overlap']] : []),
  ...(has('virtari-react-native') ? [['React Native or Expo code', '`virtari-react-native`', 'typecheck, tests and the native rules']] : []),
];
const workflowLines = [
  has('virtari-react-new-project') && '- `virtari-react-new-project`: start a new application on Virtari, from `virtari init` to the first checked screen.',
  has('virtari-react-migration') && '- `virtari-react-migration`: move a project from an earlier Virtari version, or from the `@virtari-packages/*` packages, to the current one.',
  has('virtari-react-screens') && '- `virtari-react-screens`: build a whole screen (application shell, form, dashboard, table, settings, sign-in) from layout primitives without overlap.',
  has('virtari-react-review') && '- `virtari-react-review`: review or repair existing interface against the rules.',
  has('virtari-component-decisions') && '- `virtari-component-decisions`: read before choosing, creating, wrapping or editing any component. It holds the choice table, the ladder from use to create, the edit rules and the class rules.',
  has('virtari-design-to-code') && '- `virtari-design-to-code`: turn a frame of the design file into React or React Native code.',
].filter(Boolean);
const routerDir='ai/skills/virtari-design-system';
skillMeta.set('virtari-design-system', { area: 'all', kind: 'router' });
emit(`${routerDir}/SKILL.md`,`---\nname: virtari-design-system\ndescription: Use when starting, implementing, or reviewing any UI in a Virtari project, in React, in React Native or in the Virtari design file; routes to the right area, then discovers existing components before composing or creating UI with Virtari tokens and utilities.\n---\n\n# Work with Virtari\n\n## Pick the area first\n\nInterface gets made in ${areaRows.length === 1 ? 'one place' : `${areaRows.length} places`}. Each has its own rules and its own check, and work is not done until that check passes.\n\n${table(['You are working in', 'Start with', 'Done when'], areaRows)}\n\nComponent names, variant names and values, token roles and the surface modes are the same everywhere, so a decision made in one area carries to the others. Never mix areas: no CSS variables in React Native, no hand-typed values on the canvas.\n${workflowLines.length ? `\nTask skills for React:\n\n${workflowLines.join('\n')}\n` : ''}\n## Discover before implementation\n\n1. Read \`virtari.json\`. Treat its \`target\` as the authoritative application source. Import \`<target>/styles/index.css\` once at the application entry (core and tokens), and \`<target>/styles/utilities/index.css\` there too when \`vds-u-*\` classes are used. Import components from \`<target>/components/<item>\`.\n2. Search that target for an existing component and inspect its public exports. Also search the registry with \`virtari list\`; with MCP, call \`list_records\` for packages, examples, tokens, and utilities, then \`get_record\` for candidates.\n3. If the registry contains the component but the target does not, run \`virtari add <item>\`. Import the installed editable source. Do not reproduce an available component with raw markup or application-local CSS.\n4. Read \`virtari-foundation-design-rules/references/source.md\` once per task. It holds the lookup tables for spacing, size, shape, color, elevation and motion, and the layout rules that prevent overlapping components. Look values up; never estimate them.\n5. Read the focused package skill from [the discovery index](references/index.md). Use \`read_source\` only when types, behavior, or complete example context are needed.\n\n## Compose when no component exists\n\nStart with semantic HTML and installed Virtari primitives. Prefer Main, Section, Container, Stack, Cluster, Row, Col, Grid, Header, Nav, and existing controls before adding a reusable abstraction. Use exact \`vds-u-*\` utilities from the utility inventory; there is no arbitrary-value or Tailwind parser.\n\nCreate a reusable component only when the composition needs a stable API. Follow the local package structure: \`Component.tsx\`, \`Component.tokens.css\`, \`Component.css\`, and \`index.ts\`. Use a \`vds-<component>\` namespace, native semantics, accessible names, keyboard behavior, visible focus, RTL-safe logical properties, and consumer event-handler composition.\n\nA component token file consumes existing semantic \`--vds-*\` variables. Do not declare new custom properties by default, copy raw colors, spacing, radius, shadow, typography, or motion values, or invent utility classes. When no existing token expresses a reusable need, update the authoritative Virtari token source as a design-system change before using it in application code.\n\n## Icons beside text\n\nNever give an icon beside text a \`size\`. The component that holds the text sets it: \`<Button leftSection={<IconPlus />}>\`, \`<InputField leftSection={<IconSearch />}>\`, \`<Heading leftSection={<IconUsers />}>\`, \`<Text leftSection={<IconCheck />}>\`. One icon size per text size, everywhere: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32, 30 takes 36. If the icon looks too small, the control or the text is too small. Only an icon that stands alone has a size.\n\n## Verify\n\nRun \`virtari check\` after every UI change and fix every finding before reporting the work as done. It fails on raw colors and lengths, invented tokens and utilities, Tailwind classes, raw form elements, out-of-flow positioning, physical left/right properties, \`!important\`, removed focus outlines and unnamed controls. Do not add a \`virtari-allow\` exception to make it pass without asking the person.\n\nAdapt complete examples with their state and imports; documentation sections are not application shells. Check responsive layout, surfaces, nested radius, text/icon alignment, focus, keyboard, form serialization, disabled/error states, RTL, themes, reduced motion, and high contrast. Match the installed registry revision and documented limitations.\n`);
const workflowSkills = [...skillMeta].filter(([, meta]) => meta.kind === 'workflow');
const indexGroup = (title, list) => list.length ? `## ${title}\n\n${list.map(p=>`- \`virtari-${p.id}/SKILL.md\` — ${p.description}`).join('\n')}\n\n` : '';
emit(`${routerDir}/references/index.md`,`# Discovery index\n\nThese paths are relative to the installed skill bundle root. Load the focused skill that matches the task; do not load every package at once.\n\n${workflowSkills.length ? `## Task and area skills\n\n${workflowSkills.map(([id, meta]) => `- \`${id}/SKILL.md\` (${meta.area})`).join('\n')}\n\n` : ''}${indexGroup('React packages', byPlatform('react'))}${indexGroup('Web foundation packages', byPlatform('web'))}${indexGroup('React Native packages', byPlatform('react-native'))}## Foundations\n\n${sections.map(s=>`- \`${path.posix.relative('ai/skills',s.skill)}\` — ${s.description}`).join('\n')}\n`);
const sourceRecords = () => Object.keys(sources).sort().map(id=>({id,sha256:hash(sources[id]),bytes:Buffer.byteLength(sources[id]),kind:id.split('.').pop()}));
const skillRecords = [...outputs].filter(([p]) => /^ai\/skills\/[^/]+\/SKILL\.md$/.test(p)).map(([p, content]) => {
  const id = p.split('/')[2], front = content.match(/^---\nname: ([^\n]+)\ndescription: (.+)\n---\n/);
  if (!front || front[1] !== id || !skillMeta.has(id)) throw new Error(`Skill ${p} has invalid metadata`);
  const description = front[2].startsWith('"') ? JSON.parse(front[2]) : front[2];
  return { id, name: id, description, ...skillMeta.get(id), path: p, body: content.slice(front[0].length).trim() };
}).sort((a, b) => a.id.localeCompare(b.id, 'en'));
for (const record of skillRecords) for (const id of record.requires ?? []) if (!skillMeta.has(id)) throw new Error(`${record.id} links documents of ${id}, which is not generated`);
emit('ai/skills/index.json', recordJson(skillRecords.map(({ id, area, kind, description, packageId, requires }) => ({ name: id, area, kind, ...(packageId ? { packageId } : {}), ...(requires ? { requires } : {}), description }))));
const catalog = {schemaVersion:1,packages,sections,tokens,utilities,examples,sources:sourceRecords(),rules:ruleRecords,modes,motion,icons,charts,skills:skillRecords};
for (const [key, records] of Object.entries(catalog)) if(Array.isArray(records)) unique(records,key);
// The source text is not written: every source ID is a file of this repository, so the
// documentation build and the MCP build read it again with scripts/ai-sources.mjs.
for (const id of Object.keys(sources)) if (!outputs.has(id) && (!exists(id) || read(id) !== sources[id])) throw new Error(`Source ${id} is not a repository file`);
emit('ai/catalog.json',recordJson(catalog));
emit('apps/docs/src/data/generatedUtilities.json',recordJson({schemaVersion:1,breakpoints:BREAKPOINTS,utilities}));
emit('apps/docs/src/data/generatedTokens.json',recordJson({schemaVersion:1,tokens}));
emit('apps/docs/public/llms.txt',`# Virtari Design System\n\nRepository-generated reference for the current Virtari packages. Read individual skills and sources instead of loading the entire catalog.\n\n- [AI setup and index](/ai/index.md)\n- [Catalog](/ai/catalog.json)\n- [Source text by catalog ID](/ai/sources.json)\n- [Standards and compatibility](/ai/standards.md)\n\n## Packages\n\n${packages.map(p=>`- [${p.name}](/${p.skill}): ${p.description}`).join('\n')}\n`);
emit('apps/docs/public/ai/standards.md',read('docs/ai-standards.md'));
if(exists('ai/README.md')) emit('apps/docs/public/ai/index.md',read('ai/README.md'));
// ai/skills is the only copy in git. The documentation build serves it under /ai/skills
// and the CLI copies it into its package when it is packed.
const stale = [];
for (const [p,content] of outputs) {
  if (check) {if(!exists(p)||read(p)!==content) stale.push(p);}
  else {fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),content);}
}
// Manifest also detects orphaned generated skills after packages or sections are removed.
const manifestPath='ai/generated-files.json';
const previous=exists(manifestPath)?JSON.parse(read(manifestPath)):[];
for(const p of previous) if(!outputs.has(p)&&exists(p)) {
  if(check) stale.push(p);
  else if(p.startsWith('ai/skills/')||p.startsWith('apps/docs/public/ai/')||p.startsWith('packages/cli/skills/')||p==='ai/sources.json') fs.unlinkSync(path.join(root,p));
  else throw new Error(`Review obsolete generated file: ${p}`);
}
if(check) {if(!exists(manifestPath)||read(manifestPath)!==json([...outputs.keys()].sort())) stale.push(manifestPath);}
else fs.writeFileSync(path.join(root,manifestPath),json([...outputs.keys()].sort()));
if(stale.length) throw new Error(`Generated AI files are stale. Run pnpm ai:build.\n${stale.slice(0,20).join('\n')}`);
console.log(`AI catalog ${check?'verified':'generated'}: ${packages.length} packages, ${sections.length} sections, ${tokens.length} declarations, ${utilities.length} classes, ${examples.length} examples, ${catalog.sources.length} sources, ${ruleRecords.length} rules, ${modes.length} surface modes, ${motion.length} motion roles, ${icons.length} icons, ${charts.length} chart records, ${skillRecords.length} skills.`);
for (const warning of [...new Set(warnings)]) console.warn(`warning: ${warning}`);
