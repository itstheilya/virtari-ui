#!/usr/bin/env node
/*
 * Generates each package's package.json, README.md and license files. Inputs are
 * packages/<name>/src, ai/authoring/*.json and the example app. The skills are
 * generated with the web's, by scripts/build-ai-catalog.mjs at the repository root.
 *
 *   node scripts/build-packages.mjs            write
 *   node scripts/build-packages.mjs --check    fail when anything is stale
 *   --strict                                   also fail on missing or wrong guidance
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  FOUNDATION, SCOPE, compare, discoverPackages, exportsOf, kindOf, moduleNodes, native, packageOf, parse, pascal, read, readJson, repository, shortName, ts, walk,
} from "./lib/packages.mjs";

const REPOSITORY = "https://github.com/itstheilya/virtari-ui";
const checkOnly = process.argv.includes("--check"), strict = process.argv.includes("--strict");
const warnings = [], output = new Map();
const warn = (message) => { if (!warnings.includes(message)) warnings.push(message); };
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const list = (items) => items.map((item) => `- ${item}`).join("\n");
const fence = (code, language = "tsx") => `\`\`\`${language}\n${code.trim()}\n\`\`\``;
const sentence = (text) => text.trim().replace(/\.?$/, ".");

/* ── Inputs ──────────────────────────────────────────────────────────────── */

const packages = discoverPackages();
const ids = new Set(packages.map((entry) => entry.id));
const example = readJson(path.join(native, "apps/example/package.json")).dependencies;
const authoringRoot = path.join(native, "ai/authoring");
const sections = readJson(path.join(authoringRoot, "foundations.json")).sections;

const authoring = new Map();
for (const file of walk(authoringRoot)) {
  if (!file.endsWith(".json") || file === "foundations.json") continue;
  let entry;
  try { entry = readJson(path.join(authoringRoot, file)); } catch (error) { warn(`ai/authoring/${file} is not valid JSON: ${error.message}`); continue; }
  const bad = ["id", "category", "description"].filter((key) => typeof entry[key] !== "string" || !entry[key].trim()).concat(["guidance", "pitfalls", "related"].filter((key) => !Array.isArray(entry[key])));
  if (bad.length) { warn(`ai/authoring/${file} needs ${bad.join(", ")}`); if (!entry.id) continue; }
  if (!ids.has(entry.id)) warn(`ai/authoring/${file} describes ${entry.id}, which is not in packages/`);
  authoring.set(entry.id, { guidance: [], pitfalls: [], related: [], description: "", category: "other", ...entry });
}
const missing = packages.filter((entry) => !authoring.has(entry.id)).map((entry) => entry.id);
if (missing.length) warn(`no guidance yet (ai/authoring/<id>.json) for: ${missing.join(", ")}`);

const PEERS = { react: ">=19.0.0", "react-native": ">=0.88.0" };
function peerRange(name, id) {
  if (PEERS[name]) return PEERS[name];
  const range = example[name];
  if (!range) { warn(`${id} imports ${name}, which apps/example/package.json does not list`); return "*"; }
  const [major, minor] = range.replace(/^[~^]/, "").split(".");
  if (name.startsWith("expo")) return `>=${major}.0.0`; // An Expo module follows the app's SDK.
  return major === "0" ? `>=0.${minor}.0` : `^${major}.${minor}.0`;
}

/* ── Packages ────────────────────────────────────────────────────────────── */

const pagesRoot = path.join(native, "apps/example/src/pages");
const pages = existsSync(pagesRoot) ? walk(pagesRoot).filter((file) => file.endsWith("Page.tsx")).map((file) => ({ file, imports: new Set(moduleNodes(path.join(pagesRoot, file)).map((node) => packageOf(node.text))) })) : [];

/** Each titled <Demo> on a page. */
function demosOf(file) {
  const source = parse(path.join(pagesRoot, file)), found = [];
  const visit = (node) => {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(source) === "Demo") {
      const title = node.openingElement.attributes.properties.find((entry) => ts.isJsxAttribute(entry) && entry.name.text === "title")?.initializer;
      if (title && ts.isStringLiteral(title)) {
        const line = (offset) => source.getLineAndCharacterOfPosition(offset).line + 1;
        const start = node.getStart(source), indent = source.getLineAndCharacterOfPosition(start).character;
        found.push({ title: title.text, startLine: line(start), endLine: line(node.end), code: node.getText(source).replace(new RegExp(`\\n {0,${indent}}`, "g"), "\n") });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function pagesFor(entry) {
  const own = pages.filter((page) => page.file === `${pascal(entry.short)}Page.tsx`);
  if (own.length) return own;
  if (FOUNDATION.has(entry.id)) return [];
  // No page of its own: the page closest in name that uses the package, such as FieldsetPage for native-label.
  return pages.filter((page) => page.imports.has(entry.name)).slice(0, 1);
}

function describePackage(entry) {
  const { out, stars } = exportsOf(path.join(entry.directory, "src/index.ts"));
  const symbols = [...out].map(([name, value]) => ({ name, kind: kindOf(value.node), ...value }));
  return { entry, symbols, stars, guide: authoring.get(entry.id) ?? { category: "other", description: `${entry.short} for Virtari Native`, guidance: [], pitfalls: [], related: [] }, pages: pagesFor(entry) };
}
const described = packages.map(describePackage);

function manifest({ entry, guide }) {
  const file = path.join(entry.directory, "package.json");
  const version = existsSync(file) ? readJson(file).version ?? "0.1.0" : "0.1.0";
  const notices = noticesFor(entry);
  return {
    name: entry.name,
    version,
    description: guide.description,
    license: "MIT",
    author: "Virtari",
    homepage: `${REPOSITORY}/tree/main/native/packages/${entry.id}#readme`,
    repository: { type: "git", url: `git+${REPOSITORY}.git`, directory: `native/packages/${entry.id}` },
    bugs: { url: `${REPOSITORY}/issues` },
    keywords: ["virtari", "design-system", "react-native", "expo", "ui", entry.short],
    type: "module",
    sideEffects: false,
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: { ".": "./src/index.ts", "./package.json": "./package.json" },
    files: ["src", ...(entry.nativeFiles.length ? ["android", "expo-module.config.json"] : []), "README.md", "LICENSE", ...(notices ? ["THIRD_PARTY_NOTICES.md"] : [])],
    publishConfig: { access: "restricted", registry: "https://npm.pkg.github.com" },
    ...(entry.internal.length ? { dependencies: Object.fromEntries(entry.internal.map((id) => [SCOPE + id, "workspace:*"])) } : {}),
    peerDependencies: Object.fromEntries(entry.external.map((name) => [name, peerRange(name, entry.id)])),
  };
}
const noticesFor = (entry) => [...entry.files.map((file) => `src/${file}`), ...entry.nativeFiles].some((file) => read(path.join(entry.directory, file)).includes("THIRD_PARTY_NOTICES.md"));

const components = ({ symbols }) => symbols.filter((symbol) => symbol.kind === "value" && /^[A-Z][a-z]/.test(symbol.name)).map((symbol) => symbol.name);
const leading = (info) => { const own = components(info), main = pascal(info.entry.short); return own.includes(main) ? main : own[0] ?? info.symbols.find((symbol) => symbol.kind !== "type")?.name; };

function readme(info) {
  const { entry, guide } = info;
  const demo = info.pages.length ? demosOf(info.pages[0].file)[0] : null;
  const peers = entry.external.filter((name) => !["react", "react-native"].includes(name));
  return `<!-- Generated by native/scripts/build-packages.mjs from ai/authoring/${entry.id}.json. Do not edit. -->
# ${entry.name}

${sentence(guide.description)}

Part of [Virtari Native](${REPOSITORY}/tree/main/native#readme), the React Native edition of Virtari. ${FOUNDATION.has(entry.id) || !existsSync(path.join(repository, "packages", `react-${entry.short}`)) ? "" : `Its web counterpart is \`@virtari-packages/react-${entry.short}\`.`}

## Install

Copy the source into an app that is [set up for Virtari Native](${REPOSITORY}/tree/main/native#install):

\`\`\`sh
npx virtari add ${itemName(entry.id)}
\`\`\`

${peers.length ? `It uses \`${peers.join("`, `")}\`. ` : ""}The package itself is not on a registry yet.

The app needs one \`VirtariProvider\` at its root. See the [Virtari Native README](${REPOSITORY}/tree/main/native#readme).

## Use

${fence(`import { ${leading(info)} } from "${entry.name}";`)}
${demo ? `\nFrom the example page (\`${demo.title}\`):\n\n${fence(demo.code.split("\n").slice(1, -1).map((line) => line.replace(/^ {2}/, "")).join("\n") || demo.code)}\n` : ""}${guide.guidance.length ? `\n## Good to know\n\n${list(guide.guidance)}\n` : ""}${guide.pitfalls.length ? `\n## Limits and mistakes to avoid\n\n${list(guide.pitfalls)}\n` : ""}
## Exports

${info.symbols.map((symbol) => `\`${symbol.name}\`${symbol.kind === "type" ? " (type)" : ""}`).join(", ")}${info.stars.length ? `${info.symbols.length ? ", and " : ""}everything from ${info.stars.map((name) => `\`${name}\``).join(", ")}` : ""}.

MIT licensed.
`.replace(/[ \t]+$/gm, "");
}
function itemName(id) { return FOUNDATION.has(id) ? `virtari-${shortName(id)}` : shortName(id); }

/* ── Build ───────────────────────────────────────────────────────────────── */

const license = read(path.join(repository, "LICENSE"));
output.set("LICENSE", license);
const notices = read(path.join(native, "THIRD_PARTY_NOTICES.md"));
for (const section of sections) for (const file of section.sourcePaths) if (!existsSync(path.join(native, file))) warn(`foundations.json: ${section.id} names ${file}, which does not exist`);
for (const info of described) {
  const { entry, guide } = info, root = `packages/${entry.id}`;
  for (const id of guide.related) if (!ids.has(id)) warn(`ai/authoring/${entry.id}.json: related package ${id} is not in packages/`);
  output.set(`${root}/package.json`, json(manifest(info)));
  output.set(`${root}/README.md`, readme(info));
  output.set(`${root}/LICENSE`, license);
  if (noticesFor(entry)) output.set(`${root}/THIRD_PARTY_NOTICES.md`, notices);
}

for (const warning of warnings) console.warn(`warning  ${warning}`);
if (checkOnly) {
  const problems = compare(output, []);
  if (problems.length) {
    console.error(`Virtari Native package files are not current. Run \`node scripts/build-packages.mjs\`.\n${problems.slice(0, 30).join("\n")}${problems.length > 30 ? `\n… ${problems.length - 30} more` : ""}`);
    process.exitCode = 1;
  } else console.log(`Virtari Native package files are current (${packages.length} packages).`);
} else {
  for (const [file, content] of output) { mkdirSync(path.dirname(path.join(native, file)), { recursive: true }); writeFileSync(path.join(native, file), content); }
  console.log(`Built ${output.size} files for ${packages.length} packages.`);
}
if (strict && warnings.length) process.exitCode = 1;
