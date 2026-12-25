import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import postcss from 'postcss';
import { RULES, checkSources, inventoryFromStyles } from '../../packages/cli/bin/check.mjs';
import { readSources, skillFiles } from '../ai-sources.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
const catalog=JSON.parse(read('ai/catalog.json'));
// The source text is read from the repository files the catalog names; it is not committed a second time.
const sources=readSources(root,catalog);
function files(dir) {return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]);}

test('every workspace design-system package has reviewed guidance and valid relations',()=>{
  const webIds=fs.readdirSync(path.join(root,'packages')).filter(p=>fs.existsSync(path.join(root,'packages',p,'package.json')));
  const nativeIds=fs.existsSync(path.join(root,'native/packages'))?fs.readdirSync(path.join(root,'native/packages')).filter(p=>fs.existsSync(path.join(root,'native/packages',p,'src'))):[];
  const packageIds=[...webIds,...nativeIds].sort();
  assert.deepEqual(catalog.packages.map(p=>p.id).sort(),packageIds);
  for(const p of catalog.packages) {
    assert.notEqual(p.category,'pending',p.id);
    assert.ok(p.guidance.length>=2,`${p.id}: missing real guidance`);
    assert.ok(p.pitfalls.length,`${p.id}: missing limitations`);
    assert.equal(p.platform,nativeIds.includes(p.id)?'react-native':p.id.startsWith('react-')||p.id==='primitives'?'react':'web',p.id);
    // A native package is consumed from source and may have no manifest of its own.
    if(p.platform!=='react-native') assert.deepEqual(p.exports,JSON.parse(read(`packages/${p.id}/package.json`)).exports);
    for(const id of p.related) assert.ok(packageIds.includes(id),`${p.id} -> ${id}`);
    for(const id of p.sourceIds) assert.ok(Object.hasOwn(sources,id),id);
    for(const id of p.exampleIds) assert.ok(catalog.examples.some(e=>e.id===id&&e.packageIds.includes(p.id)),id);
  }
});

test('every snapshot source matches its source and digest, with portable IDs',()=>{
  assert.equal(catalog.sources.length,Object.keys(sources).length);
  for(const s of catalog.sources) {
    assert.ok(!s.id.includes('\\')&&!path.posix.isAbsolute(s.id)&&!s.id.split('/').includes('..'),s.id);
    assert.equal(sources[s.id],read(s.id),s.id);
    assert.equal(s.sha256,crypto.createHash('sha256').update(sources[s.id]).digest('hex'),s.id);
    assert.equal(s.bytes,Buffer.byteLength(sources[s.id]),s.id);
  }
});

test('all authored CSS custom property declarations are inventoried with scope and provenance',()=>{
  const expected=[];
  for(const s of catalog.sources.filter(s=>s.id.endsWith('.css')&&s.id.startsWith('packages/'))) {
    postcss.parse(sources[s.id]).walkDecls(/^--/,d=>expected.push(`${s.id}:${d.source.start.line}:${d.source.start.column}`));
  }
  assert.deepEqual(catalog.tokens.map(t=>t.id).sort(),expected.sort());
  assert.ok(catalog.tokens.some(t=>t.name==='--vds-space-4'));
  assert.ok(catalog.tokens.some(t=>t.name.startsWith('--vds-radius-')));
  assert.ok(catalog.tokens.some(t=>t.conditions.length));
});

test('all docs pages and every Section example remain available with complete page context',()=>{
  for(const p of files('apps/docs/src/pages').filter(p=>p.endsWith('.tsx'))) {
    const content=read(p),ast=ts.createSourceFile(p,content,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
    const snippets=[];
    const walk=node=>{if(ts.isJsxElement(node)&&node.openingElement.tagName.getText()==='Section')snippets.push(node.getText());ts.forEachChild(node,walk);};
    walk(ast);
    const actual=catalog.examples.filter(e=>e.sourceId===p);
    assert.equal(actual.length,Math.max(1,snippets.length),p);
    assert.ok(Object.hasOwn(sources,p),p);
    if(snippets.length) assert.deepEqual(actual.map(e=>e.code),snippets,p);
    for(const e of actual) assert.ok(e.startLine>=1&&e.endLine>=e.startLine,p);
  }
});

test('skill metadata is discoverable, compact and all local Markdown links resolve',()=>{
  const skillFiles=files('ai/skills').filter(p=>p.endsWith('/SKILL.md'));
  const authoredSkills=catalog.skills.filter(s=>s.kind==='workflow');
  assert.equal(skillFiles.length,catalog.packages.length+catalog.sections.length+1+authoredSkills.length);
  assert.deepEqual(catalog.skills.map(s=>s.path).sort(),skillFiles.slice().sort());
  for(const p of skillFiles) {
    const content=read(p),match=content.match(/^---\nname: ([^\n]+)\ndescription: (.+)\n---\n/);
    assert.ok(match,`${p}: invalid metadata`);
    const [,name,description]=match;
    assert.match(name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(name.length<=64);
    assert.equal(name,path.posix.basename(path.posix.dirname(p)));
    const desc=JSON.parse(description.startsWith('"')?description:JSON.stringify(description));
    assert.ok(desc.length>20&&desc.length<=1024,p);
    assert.ok(content.split('\n').length<500,p);
    assert.ok(!content.includes('TODO'),p);
  }
  for(const p of files('ai/skills').filter(p=>p.endsWith('.md'))) {
    // Ignore source code examples: their links are data, not skill navigation.
    const plain=read(p).replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm,'');
    for(const m of plain.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const target=m[1]; if(/^(https?:|mailto:|#)/.test(target)) continue;
      const resolved=path.resolve(root,path.posix.dirname(p),target.split('#')[0]);
      assert.ok(resolved.startsWith(path.join(root,'ai','skills')+path.sep),`${p}: outside skill bundle ${target}`);
      assert.ok(fs.existsSync(resolved),`${p}: broken link ${target}`);
    }
  }
});

test('utility records are unique literal classes and cover responsive variants plus core helpers',()=>{
  const ids=catalog.utilities.map(u=>u.id);
  assert.equal(new Set(ids).size,ids.length);
  const base=catalog.utilities.filter(u=>!u.breakpoint&&u.className.startsWith('vds-u-'));
  for(const u of base) for(const bp of ['sm','md','lg','xl','2xl']) assert.ok(ids.includes(`${bp}:${u.id}`));
  for(const id of ['vds-sr-only','vds-visually-hidden','vds-not-sr-only']) assert.ok(ids.includes(id));
  assert.ok(!ids.includes('p-4'));
  assert.ok(ids.includes('vds-u-w-1/2')&&!ids.some(id=>id.includes('\\')),'class names are HTML literals, not escaped selectors');
  const minWidth=catalog.utilities.find(u=>u.id==='vds-u-min-w-0');
  assert.equal(minWidth.declarations.at(-1).value,'0');
});

test('subpath APIs, dependency re-exports and callable utility signatures are discoverable',()=>{
  const editor=catalog.packages.find(p=>p.id==='react-editor');
  assert.ok(editor.publicSymbols.some(s=>s.entrypoint==='@virtari-packages/react-editor/core'));
  const icons=catalog.packages.find(p=>p.id==='react-icons');
  const dependency=icons.externalReexports.find(e=>e.module==='@tabler/icons-react');
  assert.ok(dependency.version);
  assert.ok(JSON.parse(sources[dependency.symbolsSourceId]).symbols.some(s=>s.name==='IconSearch'));
  assert.match(read('ai/skills/virtari-utils/references/api.md'),/function useHotkey\(/);
  assert.match(read('ai/skills/virtari-utils/references/api.md'),/function ariaKeyShortcuts\(/);
});

test('static documentation and UI use the same catalog snapshot',()=>{
  assert.deepEqual(JSON.parse(read('apps/docs/src/data/generatedUtilities.json')).utilities,catalog.utilities);
  assert.deepEqual(JSON.parse(read('apps/docs/src/data/generatedTokens.json')).tokens,catalog.tokens);
});

test('every checked rule, surface mode and motion role is a catalog record tied to its source',()=>{
  const react=catalog.rules.filter(r=>r.area==='react');
  assert.deepEqual(react.map(r=>r.id).sort(),Object.keys(RULES).sort());
  for(const r of react) {assert.equal(r.name,RULES[r.id].name);assert.equal(r.fix,RULES[r.id].fix);assert.equal(r.checkedBy,'virtari check');}
  for(const r of catalog.rules) {
    assert.ok(['react','react-native','design-file','all'].includes(r.area),r.id);
    assert.ok(r.failsOn.length>5&&r.doInstead.length>5,r.id);
    assert.ok(Object.hasOwn(sources,r.sourceId),r.id);
  }
  const component=catalog.rules.filter(r=>r.area==='all');
  assert.ok(component.length>=10&&component.every(r=>/^VCP\d{3}$/.test(r.id)&&r.sourceId==='docs/component-rules.md'&&!r.automatic));
  const design=catalog.rules.filter(r=>r.area==='design-file');
  assert.ok(design.length>=10);
  assert.ok(design.some(r=>r.checkedBy.startsWith('design.audit'))&&design.some(r=>!r.automatic));
  const styles=fs.readdirSync(new URL('../../packages/',import.meta.url)).filter(d=>d.startsWith('surface-')).map(d=>d.slice(8));
  assert.deepEqual(catalog.modes.map(m=>m.id).sort(),['tonal',...styles].sort());
  assert.equal(catalog.modes.length,6);
  assert.match(catalog.modes.find(m=>m.id==="crystal-glass").react,/data-surface-style="liquid-glass".*useCrystalGlass\(\)/);
  for(const m of catalog.modes) {assert.ok(m.separatesBy&&m.useFor&&m.never&&m.guidance.length&&m.pitfalls.length,m.id);assert.ok(m.tokenNames.length,m.id);}
  const tokenNames=new Set(catalog.tokens.map(t=>t.name));
  for(const m of catalog.motion) {
    assert.ok(tokenNames.has(m.name),m.id);
    if(m.kind==='spring') {assert.ok(tokenNames.has(m.pairWith),`${m.id}: a spring needs its own duration`);assert.ok(m.use,m.id);}
    if(m.kind==='duration') assert.equal(m.reducedMotionValue,'0ms',m.id);
  }
  const springs=new Set([...read('packages/tokens/src/motion.css').matchAll(/(--vds-spring-[a-z]+):/g)].map(m=>m[1]));
  assert.deepEqual(catalog.motion.filter(m=>m.kind==='spring').map(m=>m.name).sort(),[...springs].sort());
  assert.ok(springs.size>=7);
});

test('icons and charts are searchable records derived from source',()=>{
  const exported=JSON.parse(sources['ai/dependencies/tabler-icons-react-exports.json']).symbols.filter(s=>s.kind==='export'&&/^Icon[A-Z0-9]/.test(s.name));
  assert.equal(catalog.icons.length,exported.length);
  const search=catalog.icons.find(i=>i.id==='IconSearch');
  assert.deepEqual(search,{id:'IconSearch',name:'IconSearch',style:'outline',keywords:['search']});
  assert.deepEqual(catalog.icons.find(i=>i.id==='IconArrowLeft').keywords,['arrow','left']);
  assert.ok(catalog.icons.some(i=>i.style==='filled'));
  const colors=catalog.charts.filter(c=>c.kind==='color');
  for(let n=1;n<=8;n++) assert.ok(colors.some(c=>c.name===`--vds-color-chart-${n}`),`chart ${n}`);
  for(const c of catalog.charts.filter(c=>c.kind==='component')) assert.ok(catalog.packages.some(p=>p.id===c.packageId),c.id);
});

test('authored skills cover the three areas and their recipes pass the design-rule check',()=>{
  const index=JSON.parse(read('ai/skills/index.json'));
  assert.deepEqual(index.map(s=>s.name),catalog.skills.map(s=>s.id));
  for(const area of ['react','design-file']) assert.ok(catalog.skills.some(s=>s.area===area&&s.kind==='workflow'),area);
  const native=catalog.packages.some(p=>p.platform==='react-native');
  assert.equal(catalog.skills.some(s=>s.id==='virtari-react-native'),native,'the native area skill exists exactly when native packages do');
  if(native) for(const p of catalog.packages.filter(p=>p.platform==='react-native')) assert.equal(catalog.skills.find(s=>s.packageId===p.id).area,'react-native');
  const router=catalog.skills.find(s=>s.id==='virtari-design-system');
  assert.match(router.body,/virtari-design-file/);
  for(const s of catalog.skills) {
    assert.ok(s.body.length>200,s.id);
    assert.ok(!/\{\{[a-z:-]+\}\}/.test(s.body),`${s.id}: unfilled block`);
    for(const id of s.referenceIds??[]) assert.equal(sources[id],read(id),id);
  }
  // Recipes are real files: they must pass the same check a consumer project runs,
  // and import only names the packages export.
  const inventory=inventoryFromStyles(catalog.sources.filter(x=>x.kind==='css'&&x.id.startsWith('packages/')).map(x=>sources[x.id]));
  for(const u of catalog.utilities) {inventory.classes.add(u.className);if(u.className.includes('vds-u-')) inventory.utilities.add(u.className);}
  const recipes=files('ai/authoring/skills').filter(p=>/\.(tsx|css)$/.test(p));
  assert.ok(recipes.length>=4);
  const result=checkSources({files:recipes.map(p=>({path:p,text:read(p)})),inventory,sourceOwned:true,allow:false});
  assert.deepEqual(result.findings,[]);
  for(const p of recipes.filter(p=>p.endsWith('.tsx'))) for(const m of read(p).matchAll(/import\s*\{([^}]+)\}\s*from\s*"\.\.\/virtari\/components\/([a-z-]+)"/g)) {
    const pkg=catalog.packages.find(x=>x.id===`react-${m[2]}`);
    assert.ok(pkg,`${p}: no package for ${m[2]}`);
    const names=new Set([...pkg.publicSymbols.map(x=>x.name),...pkg.externalReexports.flatMap(e=>JSON.parse(sources[e.symbolsSourceId]).symbols.map(x=>x.name))]);
    for(const name of m[1].split(',').map(x=>x.trim().replace(/^type\s+/,'')).filter(Boolean)) assert.ok(names.has(name),`${p}: ${name} is not exported by ${pkg.id}`);
  }
});

test('generated knowledge is committed once, and a shared document has one copy per area',()=>{
  const generated=JSON.parse(read('ai/generated-files.json'));
  // The CLI package and the documentation site take their skills from ai/skills when they are built.
  for(const p of generated) assert.ok(!p.startsWith('packages/cli/skills/')&&!p.startsWith('apps/docs/public/ai/skills/')&&!/sources\.json$/.test(p)&&p!=='apps/docs/public/ai/catalog.json',p);
  assert.deepEqual(skillFiles(root).map(([name])=>`ai/skills/${name}`).sort(),generated.filter(p=>p.startsWith('ai/skills/')).sort());
  const seen=new Map();
  for(const [name,file] of skillFiles(root)) {
    const text=fs.readFileSync(file,'utf8');
    if(text.length<2000) continue;
    const digest=crypto.createHash('sha256').update(text).digest('hex');
    assert.ok(!seen.has(digest),`${name} repeats ${seen.get(digest)}`);
    seen.set(digest,name);
  }
  const index=JSON.parse(read('ai/skills/index.json'));
  const names=new Set(index.map(s=>s.name));
  for(const doc of ['design-language.md','color-system.md','surface-styles.md','radius-audit.md','component-quality.md','nested-surfaces.md','source-registry.md']) {
    assert.equal(read(`ai/skills/virtari-design-system/references/${doc}`),read(`docs/${doc}`),doc);
    assert.deepEqual(skillFiles(root).filter(([name])=>name.endsWith(`/${doc}`)).map(([name])=>name),[`virtari-design-system/references/${doc}`]);
  }
  for(const s of index) {
    // A skill that links into another skill names it, so the CLI installs the two together.
    const linked=new Set();
    for(const [name,file] of skillFiles(root).filter(([name])=>name.startsWith(`${s.name}/`)&&name.endsWith('.md'))) {
      const plain=fs.readFileSync(file,'utf8').replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm,'');
      for(const m of plain.matchAll(/\]\(((?:\.\.\/)+)(virtari-[a-z0-9-]+)\//g)) {
        assert.equal(path.posix.normalize(`${path.posix.dirname(name)}/${m[1]}`),'./',`${name}: a link to another skill must go through the bundle root`);
        linked.add(m[2]);
      }
    }
    linked.delete(s.name);
    assert.deepEqual([...linked].sort(),(s.requires??[]).slice().sort(),s.name);
    for(const id of s.requires??[]) assert.ok(names.has(id),`${s.name} requires ${id}`);
    if(s.kind==='package') {
      assert.ok(catalog.packages.some(p=>p.id===s.packageId),s.name);
      assert.match(read(`ai/skills/${s.name}/SKILL.md`),/\n## Always\n\n- /,`${s.name}: the rules that always apply are in SKILL.md`);
    }
  }
});

test('the migration scan reports what an upgrade affects and writes nothing',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'virtari-scan-'));
  const write=(name,text)=>{fs.mkdirSync(path.dirname(path.join(dir,name)),{recursive:true});fs.writeFileSync(path.join(dir,name),text);};
  const sha=text=>crypto.createHash('sha256').update(text).digest('hex');
  try {
    write('package.json','{"dependencies":{"@virtari-packages/react-select":"^1.1.0"}}');
    write('virtari.json',JSON.stringify({target:'src/virtari',registry:'https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v0.1.9/registry.json'}));
    write('src/virtari/a.css','a {}\r\n');
    write('src/virtari/b.css','b { color: red }\n');
    write('src/virtari/c.css','c {}\n');
    write('.virtari/installed.json',JSON.stringify({items:{button:{files:['a','b','c'].map(n=>({path:`src/virtari/${n}.css`,hash:sha(`${n} {}\n`)}))},'virtari-all':{files:[]}}}));
    write('index.html','<html data-surface-style="bordered">');
    write('src/app.css','.sale { background: var(--vds-color-accent-solid); color: var(--vds-color-white); }\n.ok { background: var(--vds-color-accent-solid); color: var(--vds-color-on-accent); }\n.x { animation: vds-dialog-fade-in 1s; }\n.y { font-family: "Inter", sans-serif; }\n');
    const before=fs.readdirSync(dir,{recursive:true}).sort();
    const run=spawnSync(process.execPath,[path.join(root,'ai/skills/virtari-react-migration/references/migration-scan.mjs'),dir,'--json'],{encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);
    const report=JSON.parse(run.stdout);
    assert.equal(report.install,'both');
    assert.equal(report.release,'0.1.9');
    assert.deepEqual(report.items,['button']);
    assert.deepEqual(report.edited,['src/virtari/b.css']);
    assert.deepEqual(report.lineEndings,['src/virtari/a.css']);
    assert.deepEqual(report.packages.map(p=>p.item),['select']);
    assert.deepEqual(report.surfaces.map(s=>[s.mode,s.installed]),[['bordered',false]]);
    assert.deepEqual(report.findings.map(f=>[f.id,f.line]).sort(),[['accent-ink',1],['old-font',4],['removed-keyframe',3]]);
    assert.deepEqual(fs.readdirSync(dir,{recursive:true}).sort(),before);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
