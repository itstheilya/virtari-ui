import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const entry = fileURLToPath(new URL('../dist/server.mjs', import.meta.url));
const snapshot = JSON.parse(fs.readFileSync(new URL('../dist/data/catalog.json', import.meta.url), 'utf8'));
const sourceSnapshot = JSON.parse(fs.readFileSync(new URL('../dist/data/sources.json', import.meta.url), 'utf8'));
const hasNative = fs.existsSync(new URL('../dist/virtari-native-check.mjs', import.meta.url));
const payload = result => {
  assert.ok(!result.isError, JSON.stringify(result));
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  return result.structuredContent;
};

for (const era of ['legacy', 'modern']) test(`Official client STDIO: ${era}, outside repository cwd`, { timeout: 30000 }, async t => {
  const client = new Client({ name: 'virtari-transport-test', version: '1.0.0' }, { versionNegotiation: { mode: era === 'modern' ? { pin: '2026-07-28' } : 'legacy' } });
  const transport = new StdioClientTransport({ command: process.execPath, args: [entry], cwd: os.tmpdir(), stderr: 'pipe' });
  const diagnostics = [];
  transport.stderr?.on('data', data => diagnostics.push(data.toString()));
  t.after(async () => { await client.close(); assert.equal(diagnostics.join(''), '', 'No startup errors on stderr'); });
  await client.connect(transport);
  assert.equal(client.getProtocolEra(), era);
  assert.equal(client.getServerVersion().name, 'virtari-design-system');
  assert.equal(Boolean(client.getDiscoverResult()), era === 'modern');
  const tools = await client.listTools();
  assert.deepEqual(tools.tools.map(tool => tool.name).sort(), ['check_code', 'get_record', 'get_started', 'list_records', 'read_source']);
  for (const tool of tools.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.openWorldHint, false);
    assert.equal(tool.inputSchema.type, 'object');
    assert.ok(tool.outputSchema);
  }

  await t.test('all collections enumerate without duplicates or lost final page', async () => {
    for (const collection of ['packages', 'sections', 'tokens', 'utilities', 'examples', 'sources', 'rules', 'modes', 'motion', 'icons', 'charts', 'skills']) {
      const first = payload(await client.callTool({ name: 'list_records', arguments: { collection, limit: 7 } }));
      assert.equal(first.total, snapshot[collection].length);
      assert.equal(first.items.length, Math.min(7, first.total));
      assert.equal(first.nextOffset, first.total > 7 ? 7 : null);
      const last = payload(await client.callTool({ name: 'list_records', arguments: { collection, offset: Math.max(0, first.total - 3), limit: 7 } }));
      assert.equal(last.nextOffset, null);
      assert.deepEqual(last.items.map(item => item.id), snapshot[collection].slice(-3).map(item => item.id));
    }
    const ids = [];
    let offset = 0;
    do {
      const page = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'packages', offset, limit: 13 } }));
      ids.push(...page.items.map(item => item.id));
      offset = page.nextOffset;
    } while (offset !== null);
    assert.deepEqual(ids, snapshot.packages.map(pkg => pkg.id));
  });

  await t.test('search, category, package membership and exact record contract', async () => {
    const search = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'packages', query: 'react-input' } }));
    assert.ok(search.items.some(item => item.id === 'react-input'));
    const fields = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'packages', category: 'forms' } }));
    assert.ok(fields.items.every(item => item.category === 'forms'));
    const record = payload(await client.callTool({ name: 'get_record', arguments: { collection: 'packages', id: 'react-input' } }));
    assert.deepEqual(record.record, snapshot.packages.find(pkg => pkg.id === 'react-input'));
    const examples = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'examples', packageId: 'react-input' } }));
    assert.ok(examples.total > 0);
    assert.ok(examples.items.every(item => item.packageIds.includes('react-input')));
    const empty = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'packages', query: 'no-such-virtari-component-9876' } }));
    assert.equal(empty.total, 0);
    assert.equal(empty.nextOffset, null);
  });

  await t.test('chunks reconstruct exact Unicode source with explicit end metadata', async () => {
    const id = 'packages/react-input/src/index.ts';
    let text = '', offset = 0;
    do {
      const part = payload(await client.callTool({ name: 'read_source', arguments: { id, offset, length: 17 } }));
      assert.equal(part.offset, offset);
      assert.equal(part.length, part.text.length);
      text += part.text;
      offset = part.nextOffset;
    } while (offset !== null);
    assert.equal(text, sourceSnapshot[id]);
    const end = payload(await client.callTool({ name: 'read_source', arguments: { id, offset: text.length + 10 } }));
    assert.equal(end.text, '');
    assert.equal(end.nextOffset, null);
  });

  await t.test('reject malformed requests and arbitrary paths without crashing', async () => {
    for (const [name, args] of [
      ['list_records', { collection: 'packages', limit: 51 }],
      ['list_records', { collection: 'packages', offset: -1 }],
      ['list_records', { collection: 'packages', packageId: '../../private' }],
      ['list_records', { collection: '__proto__' }],
      ['list_records', { collection: 'packages', extra: true }],
      ['get_record', { collection: 'packages', id: 'constructor' }],
      ['get_record', { collection: 'sources', id: '../package.json' }],
      ['read_source', { id: 'C:/Windows/win.ini' }],
      ['read_source', { id: '__proto__' }],
      ['read_source', { id: 'https://example.com/private' }],
      ['read_source', { id: 'packages/react-input/src/index.ts', length: 32001 }],
      ['read_source', { id: 'packages/react-input/src/index.ts', offset: 0.5 }],
    ]) {
      const result = await client.callTool({ name, arguments: args });
      assert.equal(result.isError, true, JSON.stringify({ name, args, result }));
    }
    const ok = payload(await client.callTool({ name: 'get_record', arguments: { collection: 'packages', id: 'react-button' } }));
    assert.equal(ok.record.id, 'react-button');
  });

  await t.test('rules, surface modes, motion, icons and skills answer by exact name', async () => {
    const rules = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'rules', platform: 'react', limit: 50 } }));
    assert.equal(rules.total, snapshot.rules.filter(rule => ['react', 'all'].includes(rule.area)).length);
    assert.ok(rules.items.every(rule => ['react', 'all'].includes(rule.area) && rule.failsOn && rule.doInstead));
    assert.ok(rules.items.some(rule => rule.id === 'VCP001'));
    const design = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'rules', platform: 'design-file', limit: 50 } }));
    assert.ok(design.total > 0 && design.items.every(rule => /^(VDF|VCP)\d{3}$/.test(rule.id)) && design.items.some(rule => rule.id.startsWith('VDF')));
    const modes = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'modes' } }));
    assert.deepEqual(modes.items.map(mode => mode.id).sort(), ['bordered', 'crystal-glass', 'elevated', 'glass', 'liquid-glass', 'tonal']);
    // Crystal glass is liquid glass drawn by a hook of its own, so it has no attribute value.
    assert.ok(modes.items.every(mode => mode.react.includes(mode.id === 'crystal-glass' ? 'useCrystalGlass()' : `data-surface-style="${mode.id}"`) && mode.useFor && mode.never));
    const icons = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'icons', query: 'arrow left', limit: 5 } }));
    assert.equal(icons.items[0].id, 'IconArrowLeft');
    const spring = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'motion', query: 'spring' } }));
    assert.ok(spring.total > 0 && spring.items.every(role => role.use || role.kind === 'spring-duration'));
    const skill = payload(await client.callTool({ name: 'get_record', arguments: { collection: 'skills', id: 'virtari-design-file' } }));
    assert.equal(skill.record.area, 'design-file');
    const reference = skill.record.referenceIds.find(id => id.endsWith('references/rules.md'));
    assert.match(payload(await client.callTool({ name: 'read_source', arguments: { id: reference } })).text, /VDF001/);
    const reactPackages = payload(await client.callTool({ name: 'list_records', arguments: { collection: 'packages', platform: 'react', limit: 1 } }));
    assert.equal(reactPackages.total, snapshot.packages.filter(pkg => pkg.platform === 'react').length);
  });

  await t.test('get_started returns the method, the rules and the check for each area', async () => {
    for (const area of ['react', 'design-file']) {
      const start = payload(await client.callTool({ name: 'get_started', arguments: { area } }));
      assert.equal(start.available, true);
      assert.ok(start.instructions.length > 500);
      assert.deepEqual(start.rules.map(rule => rule.id), snapshot.rules.filter(rule => rule.area === area || rule.area === 'all').map(rule => rule.id));
      assert.match(start.componentDecisions, /virtari-component-decisions/);
      assert.equal(start.surfaceModes.length, snapshot.modes.length);
      assert.ok(start.skills.length > 0 && start.skills.every(record => record.id !== start.skillId));
    }
    const native = payload(await client.callTool({ name: 'get_started', arguments: { area: 'react-native' } }));
    assert.equal(native.available, hasNative);
    assert.equal(native.packages.length, snapshot.packages.filter(pkg => pkg.platform === 'react-native').length);
    assert.equal((await client.callTool({ name: 'get_started', arguments: { area: 'vue' } })).isError, true);
  });

  await t.test('check_code reports findings with their fix and passes clean code', async () => {
    const bad = payload(await client.callTool({ name: 'check_code', arguments: { files: [
      { path: 'src/Card.css', content: '.card { color: #ff0000; margin-left: -4px; padding: var(--vds-space-999); }\n' },
      { path: 'src/Card.tsx', content: 'export const Card = () => <div className="flex p-4 vds-u-nope"><button>Go</button></div>;\n' },
    ] } }));
    assert.equal(bad.ok, false);
    assert.equal(bad.files, 2);
    const found = new Set(bad.findings.map(entry => entry.rule));
    for (const rule of found) assert.ok(snapshot.rules.some(record => record.id === rule), rule);
    assert.ok(found.size >= 5, [...found].join(' '));
    assert.ok(bad.findings.every(entry => entry.fix && entry.line >= 1 && ['src/Card.css', 'src/Card.tsx'].includes(entry.file)));
    const good = payload(await client.callTool({ name: 'check_code', arguments: { files: [
      { path: 'src/Card.css', content: '.card { color: var(--vds-color-text); padding: var(--vds-space-4); border-radius: var(--vds-radius-card); }\n' },
    ] } }));
    assert.deepEqual([good.ok, good.findings.length], [true, 0]);
    assert.ok(good.inventory.tokens > 500 && good.inventory.utilities > 1000);
    for (const args of [{ files: [] }, { files: [{ path: 'a.css' }] }, { files: [{ path: 'a.css', content: '' }], platform: 'vue' }, { files: [{ path: 'a.css', content: '' }], cwd: '/' }]) {
      assert.equal((await client.callTool({ name: 'check_code', arguments: args })).isError, true);
    }
  });

  await t.test('check_code runs the React Native check when the snapshot holds it', async () => {
    const files = [{ path: '../../outside/Screen.tsx', content: 'import { View } from "react-native";\nexport const Screen = () => <View style={{ backgroundColor: "#ff0000", marginLeft: 13 }} />;\n' }];
    const outcome = await client.callTool({ name: 'check_code', arguments: { platform: 'react-native', files } });
    if (!hasNative) return assert.equal(outcome.isError, true);
    const bad = payload(outcome);
    assert.equal(bad.ok, false);
    assert.ok(bad.findings.some(entry => entry.rule === 'VDN001'));
    assert.ok(bad.findings.every(entry => entry.file === files[0].path && snapshot.rules.some(record => record.id === entry.rule)));
    const good = payload(await client.callTool({ name: 'check_code', arguments: { platform: 'react-native', files: [{ path: 'Screen.tsx', content: 'import { View } from "react-native";\nimport { useTheme } from "@virtari-packages/native-core";\nexport function Screen() {\n  const theme = useTheme();\n  return <View style={{ backgroundColor: theme.color.bg, padding: theme.spacing.insetSurface }} />;\n}\n' }] } }));
    assert.deepEqual([good.ok, good.findings], [true, []]);
    assert.ok(good.inventory.tokens > 100);
  });

  await t.test('platform filters every collection, or says why it cannot', async () => {
    const list = async (collection, platform) => payload(await client.callTool({ name: 'list_records', arguments: { collection, platform, limit: 50 } }));
    const full = async (collection, id) => payload(await client.callTool({ name: 'get_record', arguments: { collection, id } })).record;
    const reactPackages = new Set(snapshot.packages.filter(pkg => pkg.platform !== 'react-native').map(pkg => pkg.id));
    const examples = await list('examples', 'react');
    assert.ok(examples.total > 0 && examples.total < snapshot.examples.length);
    assert.ok(examples.items.every(item => item.sourceId.startsWith('apps/docs/') || item.packageIds.some(id => reactPackages.has(id))));
    assert.equal(examples.note, undefined);
    if (hasNative) {
      const native = await list('examples', 'react-native');
      assert.ok(native.total > 0 && native.items.every(item => item.sourceId.startsWith('native/')));
      assert.equal(examples.total + native.total, snapshot.examples.length);
      const sources = await list('sources', 'react-native');
      assert.ok(sources.items.every(item => !item.id.startsWith('packages/') && !item.id.startsWith('apps/')));
      assert.ok(sources.total < snapshot.sources.length);
    }
    for (const collection of ['tokens', 'utilities']) {
      const web = await list(collection, 'web');
      assert.ok(web.total > 0 && web.items.every(item => /^packages\/(?!react-)/.test(item.sourceId)), collection);
      assert.equal((await list(collection, 'react')).total, snapshot[collection].length);
      // The names exist only as CSS, and the answer says so instead of looking like an empty catalog.
      const none = await list(collection, 'react-native');
      assert.equal(none.total, 0);
      assert.match(none.note, new RegExp(`No ${collection} record belongs to react-native\\. They belong to: react, web\\.`));
    }
    const modes = await list('modes', 'react-native');
    assert.equal(modes.total, 6);
    assert.ok(modes.items.every(mode => mode.reactNative));
    const motion = await list('motion', 'react-native');
    assert.equal(motion.total, snapshot.motion.filter(role => role.reactNative).length);
    assert.equal((await list('motion', 'web')).total, snapshot.motion.length);
    const sections = await list('sections', 'web');
    assert.ok(sections.total > 0);
    for (const item of sections.items) assert.ok((await full('sections', item.id)).sourcePaths.every(source => !source.startsWith('native/')), item.id);
    const icons = await list('icons', 'react');
    assert.equal(icons.total, snapshot.icons.length);
    assert.match(icons.note, /No icons record names a platform, so the platform filter was not applied/);
    // Collections that carried the field before answer as before.
    assert.equal((await list('charts', 'react-native')).total, snapshot.charts.filter(chart => chart.platform === 'react-native').length);
    assert.equal((await list('skills', 'design-file')).note, undefined);
    assert.equal(payload(await client.callTool({ name: 'list_records', arguments: { collection: 'examples' } })).note, undefined);
  });

  await t.test('check_code never passes a file that does not parse', async () => {
    const check = async (platform, path, content) => (await client.callTool({ name: 'check_code', arguments: { platform, files: [{ path, content }] } }));
    const broken = 'export const A = () => <div><span></div>;\nconst = ;\n';
    for (const platform of hasNative ? ['react', 'react-native'] : ['react']) {
      const outcome = payload(await check(platform, 'src/Broken.tsx', broken));
      assert.equal(outcome.ok, false, platform);
      assert.deepEqual(outcome.findings, []);
      assert.ok(outcome.syntaxErrors.length >= 2 && outcome.syntaxErrors.every(error => error.file === 'src/Broken.tsx' && error.line >= 1 && error.column >= 1 && error.message));
      assert.deepEqual(outcome.syntaxErrors.map(error => error.line), [...outcome.syntaxErrors.map(error => error.line)].sort((a, b) => a - b));
      assert.match(outcome.notices.join(' '), /src\/Broken\.tsx does not parse/);
    }
    for (const [path, content, message] of [
      ['a.css', '.a { color: var(--vds-color-text);\n', /\{ is never closed/],
      ['b.css', '.b { color: var(--vds-color-text); } }\n', /\} closes no block/],
      ['c.css', '/* open\n.c { color: var(--vds-color-text); }\n', /comment is never closed/],
      ['d.scss', '.d { content: "open; }\n', /string is never closed/],
      ['e.ts', 'export const value: = 1;\n', /./],
    ]) {
      const outcome = payload(await check('react', path, content));
      assert.equal(outcome.ok, false, path);
      assert.match(outcome.syntaxErrors.map(error => error.message).join(' '), message, path);
    }
    // Code that parses is judged by the rules alone, in every file type the check reads.
    for (const [path, content] of [
      ['ok.tsx', 'import type { ReactNode } from "react";\nexport function Box<T extends ReactNode>({ children }: { children: T }) {\n  return <section aria-label="Box">{children}</section>;\n}\n'],
      ['ok.jsx', 'export const Box = ({ children }) => <section aria-label="Box">{children}</section>;\n'],
      ['ok.ts', 'export enum Side { Start, End }\nexport const side = <T,>(value: T) => value satisfies T;\n'],
      ['ok.css', '/* it\'s fine */\n@layer app { .a { content: "{"; &:hover { color: var(--vds-color-text); } } }\n'],
      ['ok.scss', '// it\'s { fine\n.a { .b { color: var(--vds-color-text); } }\n'],
      ['ok.html', '<main><p>Unclosed markup is not judged</main>\n'],
    ]) {
      const outcome = payload(await check('react', path, content));
      assert.deepEqual([outcome.ok, outcome.syntaxErrors, outcome.findings], [true, [], []], path);
    }
  });

  await t.test('resource discovery, encoded IDs, source chunks and prompt validation', async () => {
    const resources = await client.listResources();
    assert.ok(resources.resources.some(resource => resource.uri === 'virtari://catalog'));
    const summary = JSON.parse((await client.readResource({ uri: 'virtari://catalog' })).contents[0].text);
    assert.equal(summary.collections.packages, snapshot.packages.length);
    const templates = await client.listResourceTemplates();
    assert.equal(templates.resourceTemplates.length, 3);
    const skill = await client.readResource({ uri: 'virtari://skill/virtari-react-review' });
    assert.equal(skill.contents[0].text, snapshot.skills.find(record => record.id === 'virtari-react-review').body);
    await assert.rejects(client.readResource({ uri: 'virtari://skill/no-such-skill' }));
    const id = 'packages/react-input/src/index.ts';
    const resource = await client.readResource({ uri: `virtari://record/sources/${encodeURIComponent(id)}` });
    assert.equal(JSON.parse(resource.contents[0].text).record.id, id);
    const chunk = await client.readResource({ uri: `virtari://source/${encodeURIComponent(id)}/0/20` });
    assert.equal(JSON.parse(chunk.contents[0].text).text, sourceSnapshot[id].slice(0, 20));
    await assert.rejects(client.readResource({ uri: 'virtari://source/..%2Fprivate/0/20' }));
    await assert.rejects(client.readResource({ uri: `virtari://source/${encodeURIComponent(id)}/0/32001` }));
    const prompts = await client.listPrompts();
    assert.deepEqual(prompts.prompts.map(prompt => prompt.name).sort(), ['virtari_build', 'virtari_design_file', 'virtari_review']);
    const prompt = await client.getPrompt({ name: 'virtari_build', arguments: { task: 'Build a login form', packageId: 'react-input' } });
    assert.equal(prompt.messages[0].role, 'user');
    assert.match(prompt.messages[0].content.text, /react-input/);
    const design = await client.getPrompt({ name: 'virtari_design_file', arguments: { task: 'Add a Tag page' } });
    assert.match(design.messages[0].content.text, /get_started\(area="design-file"\)/);
    await assert.rejects(client.getPrompt({ name: 'virtari_review', arguments: {} }));
    await assert.rejects(client.getPrompt({ name: 'virtari_review', arguments: { task: 'Review', packageId: '../private' } }));
  });
});
