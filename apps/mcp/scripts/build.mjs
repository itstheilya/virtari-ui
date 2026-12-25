import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadKnowledge } from '../src/knowledge.mjs';
import { readSources } from '../../../scripts/ai-sources.mjs';

const root = new URL('../../../', import.meta.url);
const data = new URL('ai/', root);
const output = new URL('../dist/', import.meta.url);
fs.mkdirSync(new URL('data/', output), { recursive: true });
for (const file of ['server.mjs', 'knowledge.mjs', 'native.mjs', 'syntax.mjs']) fs.copyFileSync(new URL(`../src/${file}`, import.meta.url), new URL(file, output));
fs.copyFileSync(new URL('catalog.json', data), new URL('data/catalog.json', output));
// The source text is not committed twice: it is read from the repository files the catalog names.
const catalog = JSON.parse(fs.readFileSync(new URL('catalog.json', data), 'utf8'));
fs.writeFileSync(new URL('data/sources.json', output), JSON.stringify(readSources(fileURLToPath(root), catalog)));
loadKnowledge(new URL('data/', output));
// One checker for the CLI and the server: the CLI's file has no dependencies, so it is copied as is.
fs.copyFileSync(new URL('packages/cli/bin/check.mjs', root), new URL('check.mjs', output));
// The React Native checker joins the snapshot once the native workspace is in the repository.
const nativeChecker = new URL('native/scripts/virtari-native-check.mjs', root);
if (fs.existsSync(nativeChecker)) fs.copyFileSync(nativeChecker, new URL('virtari-native-check.mjs', output));
else fs.rmSync(new URL('virtari-native-check.mjs', output), { force: true });
fs.chmodSync(new URL('server.mjs', output), 0o755);
console.log('Built portable Virtari MCP entry and verified catalog/source snapshot.');
