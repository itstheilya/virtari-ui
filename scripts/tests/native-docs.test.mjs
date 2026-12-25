import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { createNativeDocs } from '../native-docs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const native = createNativeDocs(root);
const docs = new Map(native.ids.map(id => [id, native.get(id)]));
const platform = read('apps/docs/src/site/platform.ts');
const nativeOnly = [...platform.match(/NATIVE_ONLY[^=]*= new Set\(\[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map(match => match[1]);
const instead = new Map([...platform.match(/NATIVE_INSTEAD[^=]*= \{([^}]*)\}/)[1].matchAll(/"([^"]+)": "([^"]+)"/g)].map(match => [match[1], match[2]]));
const navigation = read('apps/docs/src/components/navigation.tsx');
const componentPages = ['formControls', 'display', 'overlays', 'navigation', 'layout', 'data']
  .flatMap(group => [...navigation.match(new RegExp(`groupKey: "groups\\.${group}",\\s*items: \\[([^\\]]*)\\]`))[1].matchAll(/"([^"]+)"/g)].map(match => match[1]));

test('every component page has React Native code or names what to use instead', () => {
  assert.ok(componentPages.length > 60);
  for (const page of [...componentPages, ...nativeOnly, 'layout', 'composition', 'icons']) {
    const doc = docs.get(page);
    if (!doc) { assert.ok(docs.has(instead.get(page)), `${page} has no native package and no entry in NATIVE_INSTEAD`); continue; }
    assert.ok(doc.examples.length, `${page} has no example`);
    assert.ok(doc.components.some(component => component.props.length || component.inherits.length) || doc.functions.length, `${page} has no props`);
    assert.ok(doc.item, `${page} has no registry item`);
  }
  for (const page of nativeOnly) assert.ok(!fs.existsSync(path.join(root, `packages/react-${page}`)), `${page} is also a React component`);
});

test('every example is complete: it parses, declares what it uses and imports installed source', () => {
  const files = new Map();
  for (const doc of docs.values()) doc.examples.forEach((example, index) => files.set(`/${doc.id}-${index}.tsx`, example.code));
  const host = ts.createCompilerHost({});
  const readSource = host.getSourceFile.bind(host);
  host.getSourceFile = (name, version) => files.has(name) ? ts.createSourceFile(name, files.get(name), version, true) : readSource(name, version);
  host.writeFile = () => {};
  const program = ts.createProgram([...files.keys()], { noResolve: true, noEmit: true, jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext, lib: ['lib.esnext.d.ts', 'lib.dom.d.ts'], types: [] }, host);
  for (const [name, code] of files) {
    const file = program.getSourceFile(name);
    const missing = [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file).filter(({ code: id }) => [2304, 2552, 2451, 2300].includes(id))];
    assert.deepEqual(missing.map(entry => ts.flattenDiagnosticMessageText(entry.messageText, '\n')), [], name);
    const imports = file.statements.filter(ts.isImportDeclaration).map(entry => entry.moduleSpecifier.text);
    assert.deepEqual(imports.filter(source => source.startsWith('.') || source.startsWith('@virtari-packages/')), [], name);
    assert.doesNotMatch(code, /AppThemeContext|\bDemo(Row)?\b/, name);
    assert.match(code, /^export function \w+/m, name);
  }
});

test('props carry their values, defaults and words from the source', () => {
  const button = docs.get('button').components.find(component => component.name === 'Button');
  const prop = name => button.props.find(entry => entry.name === name);
  assert.equal(prop('variant').type, '"solid" | "outline" | "ghost" | "soft" | "link"');
  assert.match(prop('color').type, /"danger"/);
  assert.equal(prop('loading').default, 'false');
  assert.ok(prop('color').description);
  assert.deepEqual(button.inherits, ['Pressable']);
});
