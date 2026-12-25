import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

/**
 * What the documentation site shows for a React Native component. Nothing here is written by
 * hand: examples come from the pages of the example app, props from the package source, advice
 * from native/ai/authoring and import paths from the registry the CLI installs from.
 */

const PACKAGE = '@virtari-packages/native-';
const PAGES = 'native/apps/example/src/pages';
/** The example app keeps its theme in a context of its own. A reader has a state for it. */
const APP_THEME = /const \{ dark, setDark \} = useContext\(AppThemeContext\);/g;
const OWN_THEME = '// The theme state of your app, the one it gives to VirtariProvider.\nconst [dark, setDark] = useState(false);';

const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const pascal = text => text.replace(/[^A-Za-z0-9]+(.)?/g, (_, next) => (next ?? '').toUpperCase()).replace(/^./, first => first.toUpperCase());
const sentence = name => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replaceAll('_', ' ').toLowerCase().replace(/^./, first => first.toUpperCase());

function dedent(text) {
  const [first, ...rest] = text.split('\n');
  const depth = Math.min(...rest.filter(line => line.trim()).map(line => line.match(/^ */)[0].length));
  return [first, ...rest.map(line => line.slice(Number.isFinite(depth) ? depth : 0))].join('\n');
}
const indent = (text, by) => text.split('\n').map(line => line.trim() ? by + line : line).join('\n');

export function createNativeDocs(root) {
  const native = path.join(root, 'native');
  const parsed = new Map();
  const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const exists = file => fs.existsSync(path.join(root, file));
  function parse(file) {
    if (!parsed.has(file)) parsed.set(file, ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
    return parsed.get(file);
  }
  const relative = (from, to) => {
    const stem = path.posix.join(path.posix.dirname(from), to);
    return ['.ts', '.tsx', '/index.ts', '/index.tsx'].map(end => stem + end).find(exists);
  };

  const registry = new Map(JSON.parse(read('native/registry.json')).items.map(item => [item.name, item]));
  /** The registry item that installs a package. Foundation items carry the prefix. */
  const itemOf = name => registry.get(name) ?? registry.get(`virtari-${name}`);
  /** Where the source of a package lands in an app, as the default Expo template writes it: `@` is `src`. */
  function installedPath(name) {
    const target = itemOf(name)?.files?.find(file => /\/index\.tsx?$/.test(file.target))?.target;
    if (!target) throw new Error(`native/registry.json does not say where ${PACKAGE}${name} is installed`);
    return target.replace(/^~\/src\//, '@/').replace(/\/index\.tsx?$/, '');
  }

  /* ---- Examples ---- */

  /** Every name a piece of code uses, without property and attribute names. */
  function namesIn(code) {
    const names = new Set();
    const visit = node => {
      if (ts.isIdentifier(node)) {
        const { parent } = node;
        const label = (ts.isPropertyAccessExpression(parent) && parent.name === node) || (ts.isJsxAttribute(parent) && parent.name === node)
          || (ts.isPropertyAssignment(parent) && parent.name === node) || (ts.isBindingElement(parent) && parent.propertyName === node)
          || (ts.isPropertySignature(parent) && parent.name === node) || (ts.isQualifiedName(parent) && parent.right === node);
        if (!label) names.add(node.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile('example.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
    return names;
  }

  const boundNames = name => ts.isIdentifier(name) ? [name.text] : name.elements.flatMap(element => ts.isBindingElement(element) ? boundNames(element.name) : []);
  function declared(statement) {
    if (ts.isVariableStatement(statement)) return statement.declarationList.declarations.flatMap(declaration => boundNames(declaration.name));
    return statement.name?.text ? [statement.name.text] : [];
  }
  /** The code of a statement with its comments, as it stands in a file of its own. */
  function codeOf(statement) {
    const text = statement.getSourceFile().text;
    const comments = ts.getLeadingCommentRanges(text, statement.pos)?.filter(range => text.slice(range.end, statement.getStart()).trim() === '' || text[range.pos + 2] === '*') ?? [];
    return text.slice(comments[0]?.pos ?? statement.getStart(), statement.end).replace(/^((?:\/\*[\s\S]*?\*\/|\/\/[^\n]*|\s)*)export (?:default )?/, '$1');
  }

  /** What a file declares and imports, by name. */
  const scopes = new Map();
  function scopeOf(file) {
    if (scopes.has(file)) return scopes.get(file);
    const scope = { declarations: new Map(), imports: new Map() };
    for (const statement of parse(file).statements) {
      if (!ts.isImportDeclaration(statement)) { for (const name of declared(statement)) scope.declarations.set(name, statement); continue; }
      const from = statement.moduleSpecifier.text, clause = statement.importClause;
      if (clause?.name) scope.imports.set(clause.name.text, { from, kind: 'default' });
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) scope.imports.set(bindings.name.text, { from, kind: 'all' });
      else for (const element of bindings?.elements ?? []) scope.imports.set(element.name.text, { from, kind: 'named', text: element.getText(), type: clause.isTypeOnly || element.isTypeOnly });
    }
    scopes.set(file, scope);
    return scope;
  }

  /** A file that runs by itself: only the imports, constants and helpers that `body` needs. */
  function complete({ file, component, body, locals }) {
    const top = new Map(), kept = new Set(), imports = new Map();
    const clean = code => code.replace(APP_THEME, OWN_THEME).replace(/\bDemoRow\b/g, 'Cluster');
    /* An example that is one helper component is shown as that component. */
    const alone = body.match(/^<([A-Z]\w*) \/>$/)?.[1];
    const lone = alone && scopeOf(file).declarations.has(alone) ? alone : null;

    function use(code, from) {
      const scope = scopeOf(from);
      for (const name of namesIn(code)) {
        if (top.has(name)) continue;
        const statement = scope.declarations.get(name);
        if (statement) { add(statement, from); continue; }
        const source = scope.imports.get(name);
        if (!source) continue;
        if (!source.from.startsWith('.')) { imports.set(name, source); continue; }
        const other = relative(from, source.from);
        if (source.kind !== 'all') { const target = other && scopeOf(other).declarations.get(name); if (target) add(target, other); continue; }
        for (const [, member] of code.matchAll(new RegExp(`\\b${name}\\.(\\w+)`, 'g'))) if (!top.has(member)) add(scopeOf(other).declarations.get(member), other);
      }
    }
    const flat = (code, from) => [...scopeOf(from).imports].filter(([, source]) => source.kind === 'all' && source.from.startsWith('.'))
      .reduce((text, [name]) => text.replace(new RegExp(`\\b${name}\\.(?=\\w)`, 'g'), ''), code);
    function add(statement, from) {
      const code = clean(codeOf(statement));
      const record = { statement, from, code: flat(code, from) };
      for (const name of declared(statement)) top.set(name, record);
      use(code, from);
    }

    const own = locals.flatMap(statement => {
      const list = ts.isVariableStatement(statement) ? statement.declarationList.declarations : [];
      if (list.length < 2) return [{ names: declared(statement), code: clean(dedent(codeOf(statement))) }];
      /* Several constants in one statement are taken one by one, so an example gets only its own. */
      const word = statement.declarationList.getText().match(/^\w+/)[0];
      return list.map(declaration => ({ names: boundNames(declaration.name), code: clean(dedent(`${word} ${declaration.getText()};`)) }));
    });
    const names = new Set(own.flatMap(local => local.names));
    const jsx = clean(body);
    let used = namesIn(jsx);
    for (let before = -1; before !== kept.size;) {
      before = kept.size;
      for (const local of own) {
        if (kept.has(local)) continue;
        const inside = namesIn(local.code);
        /* An effect has no name. It belongs to the example when it works on something the example has. */
        if (!(local.names.length ? local.names.some(name => used.has(name)) : [...inside].some(name => names.has(name) && used.has(name)))) continue;
        kept.add(local);
        used = new Set([...used, ...inside]);
      }
    }
    const state = own.filter(local => kept.has(local)).map(local => local.code);
    use([jsx, ...state].join(';\n'), file);
    if (/<Stack\b/.test(jsx) && !top.has('Stack')) imports.set('Stack', { from: `${PACKAGE}layout`, kind: 'named', text: 'Stack' });
    const whole = [...new Set(top.values())].map(record => record.code).concat(state, jsx).join('\n');
    if (/<Cluster\b/.test(whole)) imports.set('Cluster', { from: `${PACKAGE}layout`, kind: 'named', text: 'Cluster' });
    if (/\buseState\b/.test(whole)) imports.set('useState', { from: 'react', kind: 'named', text: 'useState' });
    const spoken = namesIn(whole);

    const modules = new Map();
    for (const [name, source] of imports) if (spoken.has(name)) modules.set(source.from, [...(modules.get(source.from) ?? []), { name, ...source }]);
    const head = [...modules].sort(([a], [b]) => (a === 'react' ? -1 : b === 'react' ? 1 : a.startsWith(PACKAGE) - b.startsWith(PACKAGE) || a.localeCompare(b, 'en'))).map(([from, list]) => {
      const place = from.startsWith(PACKAGE) ? installedPath(from.slice(PACKAGE.length)) : from;
      const named = list.filter(entry => entry.kind === 'named').map(entry => entry.type && !entry.text.startsWith('type ') ? `type ${entry.text}` : entry.text).sort((a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''), 'en'));
      const main = list.find(entry => entry.kind === 'default')?.name, all = list.find(entry => entry.kind === 'all')?.name;
      const line = [main, named.length && `{ ${named.join(', ')} }`].filter(Boolean).join(', ');
      const space = all && `import * as ${all} from "${place}";`;
      if (!line) return space;
      const rest = line.length > 100 ? `import {\n  ${named.join(',\n  ')},\n} from "${place}";` : `import ${line} from "${place}";`;
      return space ? `${space}\n${rest}` : rest;
    });
    const records = [...new Set(top.values())].sort((a, b) => a.from === b.from ? a.statement.pos - b.statement.pos : a.from === file ? 1 : -1);
    const main = lone ? [] : [`export function ${component}() {\n${state.map(code => `${indent(code, '  ')}\n`).join('')}  return (\n${indent(flat(jsx, file), '    ')}\n  );\n}`];
    const helpers = records.map(record => lone && declared(record.statement).includes(lone) ? record.code.replace(/^((?:\/\*[\s\S]*?\*\/|\/\/[^\n]*|\s)*)/, '$1export ') : record.code);
    /* Constants that follow each other stay together, as they were written. */
    const blocks = helpers.reduce((text, code, index) => text + (index ? (code.includes('\n') || helpers[index - 1].includes('\n') ? '\n\n' : '\n') : '') + code, '');
    return [head.join('\n'), blocks, ...main].filter(Boolean).join('\n\n');
  }

  const attribute = (opening, name) => opening.attributes.properties.find(property => ts.isJsxAttribute(property) && property.name.getText() === name)?.initializer;
  const plain = initializer => initializer && ts.isStringLiteral(initializer) ? initializer.text : null;
  const isPart = child => !ts.isJsxText(child) || child.text.trim() !== '';

  function insideOf(demo, key) {
    const parts = demo.children.filter(isPart);
    const text = dedent(demo.getSourceFile().text.slice(parts[0].getStart(), parts.at(-1).end));
    if (parts.length === 1 && !key && !ts.isJsxExpression(parts[0]) && !ts.isJsxText(parts[0])) return text;
    return `<Stack${key ? ` key=${key.getText()}` : ''} gap="md">\n${indent(text, '  ')}\n</Stack>`;
  }

  /** The file an example page draws. Pages that wait for Skia load their content from beside them. */
  function pageFile(id) {
    const name = fs.readdirSync(path.join(root, PAGES)).find(file => file.endsWith('Page.tsx') && kebab(file.slice(0, -8)) === id);
    if (!name) return null;
    const file = `${PAGES}/${name}`, later = read(file).match(/import\("(\.\.\/\w+)"\)/)?.[1];
    return later ? relative(file, later) : file;
  }

  function examplesOf(id) {
    const file = pageFile(id);
    if (!file) return [];
    const examples = [];
    const show = (title, description, body, from) => {
      let owner = from;
      while (owner.parent && !ts.isSourceFile(owner.parent)) owner = owner.parent;
      const fn = ts.isFunctionDeclaration(owner) ? owner : null;
      const locals = fn?.body.statements.filter(statement => !ts.isReturnStatement(statement)) ?? [];
      examples.push({ title, description, code: complete({ file, component: `${pascal(title).replace(/^(?=\d)/, 'The')}Example`, body, locals }) });
    };
    const visit = node => {
      if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'Demo') {
        const title = attribute(node.openingElement, 'title'), description = plain(attribute(node.openingElement, 'description'));
        if (plain(title)) return show(plain(title), description, insideOf(node), node);
        /* One demo for each entry of a list is one example that draws the list. */
        let list = node;
        while (!ts.isJsxExpression(list) || list.parent === node.openingElement) list = list.parent;
        const body = insideOf(node, attribute(node.openingElement, 'key'));
        const text = list.getSourceFile().text;
        const before = text.slice(list.expression.getStart(), node.getStart()), after = text.slice(node.end, list.expression.end);
        const start = text.slice(text.lastIndexOf('\n', node.getStart()) + 1, node.getStart()).match(/^ */)[0].length - text.slice(text.lastIndexOf('\n', list.getStart()) + 1, list.getStart()).match(/^ */)[0].length;
        const drawn = `{${dedent(`${before}${body.split('\n').map((line, index) => index ? ' '.repeat(Math.max(0, start) + text.slice(text.lastIndexOf('\n', list.getStart()) + 1, list.getStart()).match(/^ */)[0].length) + line : line).join('\n')}${after}`)}}`;
        return show(sentence(before.match(/^\w+/)[0]), description, `<Stack gap="lg">\n${indent(drawn, '  ')}\n</Stack>`, node);
      }
      /* The charts list their demos as records with a title and a render function. */
      if (ts.isObjectLiteralExpression(node)) {
        const field = name => node.properties.find(property => ts.isPropertyAssignment(property) && property.name.getText() === name)?.initializer;
        const render = field('render');
        if (render && ts.isArrowFunction(render) && plain(field('title'))) {
          let body = render.body;
          while (ts.isParenthesizedExpression(body)) body = body.expression;
          return show(plain(field('title')), null, dedent(body.getText()), node);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(parse(file));
    return examples;
  }

  /* ---- Props ---- */

  const sourcesOf = name => fs.readdirSync(path.join(native, `packages/native-${name}/src`)).filter(file => /\.tsx?$/.test(file) && !/\.web\.tsx?$/.test(file)).map(file => `native/packages/native-${name}/src/${file}`);
  const commentOf = node => (node.jsDoc ?? []).map(doc => ts.getTextOfJSDocComment(doc.comment) ?? '').join(' ').replace(/\s+/g, ' ').trim();

  /** The files of a package and of the packages it passes on, as native-core does with the tokens. */
  const withForwarded = name => [...sourcesOf(name), ...[...read(`native/packages/native-${name}/src/index.ts`).matchAll(/from "@virtari-packages\/native-([\w-]+)"/g)].flatMap(([, other]) => sourcesOf(other))];

  function findDeclaration(name, file) {
    const pack = file.match(/native-([\w-]+)\/src/)[1];
    const scope = scopeOf(file), source = scope.imports.get(name);
    if (scope.declarations.has(name)) return { statement: scope.declarations.get(name), file };
    const places = source?.from.startsWith(PACKAGE) ? withForwarded(source.from.slice(PACKAGE.length)) : source && !source.from.startsWith('.') ? [] : sourcesOf(pack);
    for (const place of places) if (scopeOf(place).declarations.has(name)) return { statement: scopeOf(place).declarations.get(name), file: place };
    return null;
  }

  /** The literal values of a type, followed through its aliases, or null when it is not a list of values. */
  function valuesOf(type, file, depth = 0) {
    if (depth > 6) return null;
    if (ts.isParenthesizedTypeNode(type)) return valuesOf(type.type, file, depth);
    if (ts.isLiteralTypeNode(type)) return [type.getText()];
    if (ts.isUnionTypeNode(type)) {
      const lists = type.types.map(part => valuesOf(part, file, depth + 1));
      return lists.every(Boolean) ? [...new Set(lists.flat())] : null;
    }
    const objectOf = query => {
      const found = ts.isTypeQueryNode(query) && findDeclaration(query.exprName.getText(), file)?.statement;
      let value = found && ts.isVariableStatement(found) ? found.declarationList.declarations.find(declaration => declaration.name.getText() === query.exprName.getText())?.initializer : null;
      while (value && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value))) value = value.expression;
      return value;
    };
    if (ts.isTypeOperatorNode(type) && type.operator === ts.SyntaxKind.KeyOfKeyword) {
      const value = objectOf(type.type);
      if (!value || !ts.isObjectLiteralExpression(value) || value.properties.some(property => !ts.isPropertyAssignment(property))) return null;
      return value.properties.map(property => ts.isStringLiteral(property.name) || ts.isIdentifier(property.name) ? JSON.stringify(property.name.text) : property.name.getText());
    }
    if (ts.isIndexedAccessTypeNode(type) && type.indexType.kind === ts.SyntaxKind.NumberKeyword) {
      const query = ts.isParenthesizedTypeNode(type.objectType) ? type.objectType.type : type.objectType;
      const value = objectOf(query);
      return value && ts.isArrayLiteralExpression(value) && value.elements.every(ts.isStringLiteral) ? value.elements.map(element => element.getText()) : null;
    }
    if (ts.isTypeReferenceNode(type) && type.typeName.getText() === 'Exclude') {
      const [all, without] = type.typeArguments.map(part => valuesOf(part, file, depth + 1));
      return all && without ? all.filter(value => !without.includes(value)) : null;
    }
    if (ts.isTypeReferenceNode(type) && !type.typeArguments) {
      const found = findDeclaration(type.typeName.getText(), file);
      return found && ts.isTypeAliasDeclaration(found.statement) && !found.statement.typeParameters ? valuesOf(found.statement.type, found.file, depth + 1) : null;
    }
    return null;
  }
  const typeText = (type, file) => {
    if (!type) return 'any';
    if (ts.isUnionTypeNode(type)) return type.types.map(part => typeText(part, file)).join(' | ');
    const values = valuesOf(type, file);
    return values && values.length <= 16 ? values.join(' | ') : type.getText().replace(/\s+/g, ' ');
  };

  /** The names behind `Omit<ViewProps, "ref">` and its like. */
  const baseNames = type => {
    const name = (type.expression ?? type.typeName)?.getText();
    return ['Omit', 'Pick', 'Partial', 'Required', 'Readonly'].includes(name) ? baseNames(type.typeArguments[0]) : name ? [name] : [];
  };

  /** The members of a props type, and the types it takes the rest from. Types of the same package that belong to no component are read along. */
  function shapeOf(type, file, depth = 0) {
    const members = [], bases = [];
    const take = (part, place) => {
      const shape = shapeOf(part, place, depth + 1);
      members.push(...shape.members);
      bases.push(...shape.bases);
    };
    const reference = part => {
      const wrapped = /^(?:Omit|Pick|Partial|Required|Readonly)</.test(part.getText());
      for (const name of baseNames(part)) {
        const found = !wrapped && depth < 5 ? findDeclaration(name, file) : null;
        const owner = name.replace(/Props$/, '');
        if (found && found.file.split('/src/')[0] === file.split('/src/')[0] && !(name.endsWith('Props') && findDeclaration(owner, file))) take(found.statement, found.file);
        else bases.push(name);
      }
    };
    if (ts.isInterfaceDeclaration(type)) {
      members.push(...type.members.map(node => ({ node, file })));
      for (const clause of type.heritageClauses ?? []) clause.types.forEach(reference);
    } else if (ts.isTypeAliasDeclaration(type) || ts.isParenthesizedTypeNode(type)) take(type.type, file);
    else if (ts.isTypeLiteralNode(type)) members.push(...type.members.map(node => ({ node, file })));
    else if (ts.isIntersectionTypeNode(type) || ts.isUnionTypeNode(type)) type.types.forEach(part => take(part, file));
    else if (ts.isTypeReferenceNode(type)) reference(type);
    return { members, bases };
  }

  /** One row for each prop. A prop that differs between the forms of a component lists every type it can have. */
  function propsOf(type, file, defaults) {
    const { members, bases } = shapeOf(type, file), rows = new Map();
    for (const { node, file: place } of members) {
      const name = node.name?.getText();
      if (!name || node.type?.kind === ts.SyntaxKind.NeverKeyword) continue;
      const row = { name, type: ts.isPropertySignature(node) ? typeText(node.type, place) : node.getText().replace(/;$/, ''), required: !node.questionToken, default: defaults.get(name) ?? null, description: commentOf(node) };
      const known = rows.get(name);
      if (!known) rows.set(name, row);
      else {
        if (!known.type.split(' | ').includes(row.type) && known.type !== row.type) known.type += ` | ${row.type}`;
        known.required &&= row.required;
        known.description ||= row.description;
      }
    }
    return { props: [...rows.values()], inherits: [...new Set(bases.map(entry => entry.replace(/Props$/, '').replace(/^RN(?=[A-Z])/, 'React Native ')))] };
  }

  function defaultsOf(name, file) {
    const found = findDeclaration(name, file)?.statement;
    const pattern = found && ts.isFunctionDeclaration(found) ? found.parameters[0]?.name : null;
    if (!pattern || !ts.isObjectBindingPattern(pattern)) return new Map();
    return new Map(pattern.elements.filter(element => element.initializer).map(element => [(element.propertyName ?? element.name).getText(), element.initializer.getText()]));
  }

  function exportsOf(name) {
    const names = [];
    const visit = file => {
      for (const statement of parse(file).statements) {
        if (ts.isExportDeclaration(statement)) {
          const from = statement.moduleSpecifier?.text;
          if (statement.exportClause && ts.isNamedExports(statement.exportClause)) names.push(...statement.exportClause.elements.map(element => element.name.text));
          else if (from?.startsWith('.')) visit(relative(file, from));
        } else if (ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)) names.push(...declared(statement));
      }
    };
    visit(`native/packages/native-${name}/src/index.ts`);
    return [...new Set(names)];
  }

  /** The components and hooks a reader uses. Exports that only serve other packages are in neither the web package nor an example. */
  function apiOf(name, page) {
    const index = `native/packages/native-${name}/src/index.ts`, components = [], functions = [];
    const twin = `packages/react-${name}/src/index.ts`, shown = pageFile(page);
    const known = new Set([...(exists(twin) ? namesIn(read(twin)) : []), ...(shown ? namesIn(read(shown)) : [])]);
    for (const symbol of exportsOf(name)) {
      const found = known.has(symbol) ? findDeclaration(symbol, index) : null;
      if (!found) continue;
      const { statement, file } = found, isFunction = ts.isFunctionDeclaration(statement);
      if (/^[a-z]/.test(symbol)) {
        if (!isFunction || !statement.body) continue;
        const code = codeOf(statement);
        functions.push(dedent(`${code.slice(0, code.length - statement.body.getText().length).trimEnd()};`));
        continue;
      }
      if (!/^[A-Z][a-z]/.test(symbol) || !(isFunction || ts.isVariableStatement(statement))) continue;
      const typed = isFunction ? statement.parameters[0]?.type : null;
      const props = typed ? { statement: typed, file } : findDeclaration(`${symbol}Props`, file);
      /* A signature that names a type of this package is documented by that type. */
      const named = typed && ts.isTypeReferenceNode(typed) ? findDeclaration(typed.typeName.getText(), file) : null;
      const own = named?.file.split('/src/')[0] === file.split('/src/')[0] ? named : props;
      if (!own) { if (isFunction) components.push({ name: symbol, description: commentOf(statement), props: [], inherits: [] }); continue; }
      components.push({ name: symbol, description: commentOf(statement), ...propsOf(own.statement, own.file, defaultsOf(symbol, file)) });
    }
    return { components, functions };
  }

  /** Site pages that are not named after one package. */
  const SHARED = { heading: { from: 'text', only: ['Heading'] }, text: { from: 'text', only: ['Text'] }, composition: { from: 'layout', page: 'layout' } };
  const ids = fs.readdirSync(path.join(native, 'packages')).filter(name => name.startsWith('native-') && exists(`native/packages/${name}/src/index.ts`)).map(name => name.slice(7)).sort();

  return {
    /** Every page this can fill: one for each native package, and the shared ones. */
    ids: [...new Set([...ids, ...Object.keys(SHARED)])].sort(),
    get(id) {
      const { from = id, only, page = id } = SHARED[id] ?? {};
      if (!ids.includes(from)) throw new Error(`There is no native package for ${id}`);
      const authored = JSON.parse(read(`native/ai/authoring/native-${from}.json`)), api = apiOf(from, page);
      return {
        id, item: itemOf(from)?.name ?? null, importPath: installedPath(from), description: authored.description,
        guidance: authored.guidance, pitfalls: authored.pitfalls, related: (authored.related ?? []).map(name => name.replace(/^native-/, '')),
        examples: examplesOf(page), components: only ? api.components.filter(component => only.includes(component.name)) : api.components, functions: api.functions,
      };
    },
  };
}
