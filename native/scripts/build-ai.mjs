#!/usr/bin/env node
/*
 * Generates everything an AI tool or a package reader needs from the source:
 * ai/catalog.json, ai/skills/, and each package's README.md, package.json and
 * license files. Inputs are packages/<name>/src, ai/authoring/*.json,
 * docs/design-rules.md and the example app.
 *
 *   node scripts/build-ai.mjs            write
 *   node scripts/build-ai.mjs --check    fail when anything is stale
 *   --strict                             also fail on missing or wrong guidance
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { RULES, readInventory } from "./virtari-native-check.mjs";
import {
  FOUNDATION, SCOPE, byName, compare, defaultsOf, describe, discoverPackages, exportsOf, kindOf, mentioned, moduleNodes, native, packageOf, parse, pascal,
  posix, read, readJson, repository, resolveName, shortName, ts, walk,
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
const rootManifest = readJson(path.join(native, "package.json"));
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
  const index = path.join(entry.directory, "src/index.ts");
  const { out, stars } = exportsOf(index);
  const symbols = [...out].map(([name, value]) => ({ name, kind: kindOf(value.node), ...value }));
  const known = new Set(symbols.map((symbol) => symbol.node).filter(Boolean));
  const helpers = [], borrowed = new Map();
  const named = new Set(symbols.filter((symbol) => symbol.node?.name?.text === symbol.name).map((symbol) => symbol.node));
  // A type exported only under another name is still described once under its own.
  for (const { node, file, kind } of symbols) if (kind === "type" && node && !named.has(node)) { named.add(node); helpers.push({ name: node.name.text, node, file }); }
  const queue = [...symbols];
  for (let position = 0; position < queue.length; position += 1) {
    const item = queue[position];
    for (const name of mentioned(item)) {
      const found = resolveName(item.file, name);
      if (found?.from) borrowed.set(name, found.from);
      else if (found?.node && !known.has(found.node)) { known.add(found.node); helpers.push({ name, ...found }); queue.push(found); }
    }
  }
  return { entry, symbols, helpers, borrowed, stars, guide: authoring.get(entry.id) ?? { category: "other", description: `${entry.short} for Virtari Native`, guidance: [], pitfalls: [], related: [] }, pages: pagesFor(entry) };
}
const described = packages.map(describePackage);

function publicType(from, name) {
  const entry = packages.find((candidate) => candidate.name === from);
  if (!entry) return null;
  const { out, stars } = exportsOf(path.join(entry.directory, "src/index.ts"));
  return out.get(name) ?? stars.map((star) => publicType(star, name)).find(Boolean) ?? null;
}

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
    files: ["src", "README.md", "LICENSE", ...(notices ? ["THIRD_PARTY_NOTICES.md"] : [])],
    publishConfig: { access: "restricted", registry: "https://npm.pkg.github.com" },
    ...(entry.internal.length ? { dependencies: Object.fromEntries(entry.internal.map((id) => [SCOPE + id, "workspace:*"])) } : {}),
    peerDependencies: Object.fromEntries(entry.external.map((name) => [name, peerRange(name, entry.id)])),
  };
}
const noticesFor = (entry) => entry.files.some((file) => read(path.join(entry.directory, "src", file)).includes("THIRD_PARTY_NOTICES.md"));

const components = ({ symbols }) => symbols.filter((symbol) => symbol.kind === "value" && /^[A-Z][a-z]/.test(symbol.name)).map((symbol) => symbol.name);
const leading = (info) => { const own = components(info), main = pascal(info.entry.short); return own.includes(main) ? main : own[0] ?? info.symbols.find((symbol) => symbol.kind !== "type")?.name; };

function readme(info) {
  const { entry, guide } = info;
  const demo = info.pages.length ? demosOf(info.pages[0].file)[0] : null;
  const peers = entry.external.filter((name) => !["react", "react-native"].includes(name));
  return `<!-- Generated by native/scripts/build-ai.mjs from ai/authoring/${entry.id}.json. Do not edit. -->
# ${entry.name}

${sentence(guide.description)}

Part of [Virtari Native](${REPOSITORY}/tree/main/native#readme), the React Native edition of Virtari. ${FOUNDATION.has(entry.id) || !existsSync(path.join(repository, "packages", `react-${entry.short}`)) ? "" : `Its web counterpart is \`@virtari-packages/react-${entry.short}\`.`}

## Install

Copy the source into an app that is [set up for Virtari Native](${REPOSITORY}/tree/main/native#install):

\`\`\`sh
npx virtari add ${itemName(entry.id)}
\`\`\`

Or, with access to the package registry:

\`\`\`sh
npm install ${entry.name}${peers.length ? `\nnpx expo install ${peers.join(" ")}` : ""}
\`\`\`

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

/* ── Skills ──────────────────────────────────────────────────────────────── */

const skill = (id) => `virtari-native-${shortName(id)}`;
const foundationSkill = (id) => `virtari-native-foundation-${id}`;
const front = (name, description) => `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n`;

function api(info) {
  const { entry } = info;
  const location = ({ file }) => posix(path.relative(native, file));
  const block = (item) => `Source: \`native/${location(item)}\`\n\n${fence(describe(item, item.name))}`;
  const values = info.symbols.filter((symbol) => symbol.kind !== "type"), types = info.symbols.filter((symbol) => symbol.kind === "type");
  const defaults = values.map((symbol) => [symbol.name, defaultsOf(symbol)]).filter(([, entries]) => entries.length);
  const borrowed = [...info.borrowed].filter(([, from]) => from.startsWith(SCOPE)).sort((a, b) => byName(a[0], b[0]));
  // Short unions such as ControlSize are spelled out, so nobody has to open another skill for them.
  const spelled = ([type, from]) => { const found = publicType(from, type); const text = found?.node && ts.isTypeAliasDeclaration(found.node) ? found.node.type.getText().replace(/\s+/g, " ") : ""; return text && text.length <= 160 ? ` = \`${text}\`` : ""; };
  return `# ${entry.name} API

Generated from the TypeScript source, version ${manifest(info).version}. Everything is exported from \`${entry.name}\`; there are no subpaths. In a project that owns its Virtari source, import from \`<target>/${targetDirectory(entry.id)}\` instead.

${info.stars.length ? `Also re-exports everything from ${info.stars.map((name) => `\`${name}\``).join(", ")}.\n\n` : ""}## Components, hooks and values

${values.length ? values.map(block).join("\n\n") : "None."}
${defaults.length ? `\n## Defaults\n\n| Export | Defaults |\n| --- | --- |\n${defaults.map(([name, entries]) => `| \`${name}\` | ${entries.map(([prop, value]) => `\`${prop} = ${value.replace(/\|/g, "\\|").replace(/\s+/g, " ")}\``).join(", ")} |`).join("\n")}\n\nA default of a surrounding group or field can take its place.\n` : ""}
## Types

${types.length ? types.map(block).join("\n\n") : "None."}
${info.helpers.length ? `\n## Types used above that are not exported\n\n${info.helpers.map((item) => block(item).replace(/\nexport (?=interface|type|enum)/g, "\n")).join("\n\n")}\n` : ""}${borrowed.length ? `\n## Types from other Virtari packages\n\n${list(borrowed.map(([name, from]) => `\`${name}\`${spelled([name, from])} from \`${from}\`; see \`${skill(from.slice(SCOPE.length))}\``))}\n` : ""}`;
}
function targetDirectory(id) { return FOUNDATION.has(id) ? `lib/${shortName(id)}` : `components/${shortName(id)}`; }

const demoHelper = existsSync(path.join(native, "apps/example/src/Demo.tsx")) ? read(path.join(native, "apps/example/src/Demo.tsx")) : "";
function examples(info) {
  if (!info.pages.length) return `# Examples\n\n${info.entry.id} has no page of its own. See how the component packages in \`native/packages\` use it, and \`native/apps/example/src/App.tsx\` for the provider.\n`;
  return `# Examples for ${info.entry.name}

The page below is the real one from \`native/apps/example\`. \`Demo\` and \`DemoRow\` only title and lay out the samples; a screen uses Section, Stack and Cluster instead. Demo text and data are samples, not defaults.

${info.pages.map((page) => `## ${page.file}\n\n${fence(read(path.join(pagesRoot, page.file)))}`).join("\n\n")}

## The Demo helper

${fence(demoHelper)}
`;
}

function packageSkill(info) {
  const { entry, guide } = info, name = skill(entry.id);
  const related = guide.related.filter((id) => ids.has(id));
  return `${front(name, `Use when building, reviewing or fixing a React Native screen that uses ${entry.name}. ${sentence(guide.description)}`)}
# ${entry.name}

Use the existing package and its props. Verify names against [the API](references/api.md); do not invent props, sizes or theme names. In a project with \`virtari.json\`, import from its local target (\`<target>/${targetDirectory(entry.id)}\`), not from the package name.

## Workflow

1. Read [the API](references/api.md) for exact exports, types and defaults. If the component is in the registry but not in the local target, run \`npx virtari add ${itemName(entry.id)}\`.
2. Follow the guidance below, and start from [the examples](references/examples.md).
3. Look values up in \`${foundationSkill("design-rules")}\` before writing a style. Never estimate one.
4. Run the check (\`node scripts/virtari-native-check.mjs\`) and look at the screen on a small phone, in light and dark, right-to-left, and with large text.
${guide.guidance.length ? `\n## Guidance\n\n${list(guide.guidance)}\n` : ""}${guide.pitfalls.length ? `\n## Limits and mistakes to avoid\n\n${list(guide.pitfalls)}\n` : ""}${guide.related.length ? `\nRelated skills: ${(related.length ? related : guide.related).map((id) => `\`${skill(id)}\``).join(", ")}.\n` : ""}`;
}

const inventory = readInventory(ts, path.join(native, "packages/native-tokens/src"));
const schemes = Object.keys(inventory.data.colors);
const cell = (value) => (value === undefined ? "" : typeof value === "string" ? `\`${value}\`` : Array.isArray(value) ? `\`${value.join(", ")}\`` : typeof value === "object" ? `\`${JSON.stringify(value).replace(/[{}"]/g, "").replace(/,/g, ", ")}\`` : String(value));
const keyed = (group, name) => `\`${group}${/^[A-Za-z_]\w*$/.test(name) ? `.${name}` : /^[\d.]+$/.test(name) ? `[${name}]` : `["${name}"]`}\``;
/** name → value by column, for each part of the theme. */
function tokenTable(group) {
  const { data } = inventory;
  const columns = (names, pick) => ({ names, rows: Object.keys(pick(names[0])).map((name) => [name, ...names.map((column) => pick(column)[name])]) });
  switch (group) {
    case "color": return columns(schemes, (scheme) => data.colors[scheme]);
    case "radius": return columns(Object.keys(data.radii), (mode) => data.radii[mode]);
    case "size": return columns(["touch", "compact"], (density) => (density === "touch" ? data.touchSizes : data.pointerSizes));
    case "spring": return { names: ["law"], rows: Object.entries(data.springLaws) };
    default: {
      const source = { space: data.space, spacing: data.spacing, shadow: data.shadows, elevation: data.elevation, layer: data.layers, layout: data.layout, breakpoint: data.breakpoints, focusRing: data.focusRing, opacity: data.opacity, stateOpacity: data.stateOpacity, fontSize: data.fontSizes, fontWeight: data.fontWeights, leading: data.leading, tracking: data.tracking, duration: data.durations, easing: data.easings }[group];
      if (!source) throw new Error(`foundations.json names an unknown token group: ${group}`);
      return { names: ["value"], rows: Object.entries(source) };
    }
  }
}
function tokenMarkdown(group) {
  const { names, rows } = tokenTable(group);
  const label = (name) => (group === "spring" ? `\`"${name}"\`` : keyed(`theme.${group}`, name));
  return `## ${group === "spring" ? "Springs, for `springTo(value, name)`" : `theme.${group}`}\n\n| Name | ${names.join(" | ")} |\n| --- |${names.map(() => " --- |").join("")}\n${rows.sort((a, b) => (typeof a[1] === "number" && typeof b[1] === "number" ? a[1] - b[1] : 0)).map(([name, ...values]) => `| ${label(name)} | ${values.map(cell).join(" | ")} |`).join("\n")}`;
}

function sectionFiles(section) {
  const name = foundationSkill(section.id), root = `ai/skills/${name}`;
  const document = section.document ? read(path.join(native, section.document)) : null;
  const reference = document ?? `# ${section.name}\n\nGenerated from \`native/packages/native-tokens/src\`. Values are points, milliseconds or ratios. Read them through the theme; never copy a number into a style.\n${(section.tokens ?? []).length ? `\n${section.tokens.map(tokenMarkdown).join("\n\n")}\n` : ""}\n## Source files\n\n${list(section.sourcePaths.map((file) => `\`native/${file}\``))}\n`;
  for (const file of section.sourcePaths) if (!existsSync(path.join(native, file))) warn(`foundations.json: ${section.id} names ${file}, which does not exist`);
  output.set(`${root}/references/source.md`, reference);
  output.set(`${root}/SKILL.md`, `${front(name, `Use when working on ${section.when} in a React Native app that uses Virtari Native. ${sentence(section.description)}`)}
# ${section.name}

${sentence(section.description)} ${document ? "The full rules are in" : "Every name and value is in"} [references/source.md](references/source.md); look them up there instead of estimating.
${section.guidance.length ? `\n## Guidance\n\n${list(section.guidance)}\n` : ""}${section.pitfalls.length ? `\n## Limits and mistakes to avoid\n\n${list(section.pitfalls)}\n` : ""}`);
}

/* ── Router ──────────────────────────────────────────────────────────────── */

function router() {
  const name = "virtari-native-design-system";
  const groups = new Map();
  for (const { entry, guide } of described) { if (!groups.has(guide.category)) groups.set(guide.category, []); groups.get(guide.category).push(`\`${skill(entry.id)}\`: ${sentence(guide.description)}`); }
  output.set(`ai/skills/${name}/SKILL.md`, `${front(name, "Use when starting, building or reviewing any screen in a React Native or Expo app that uses Virtari; finds the existing component before anything is composed or created.")}
# Work with Virtari Native

Virtari Native mirrors the web packages: \`@virtari-packages/react-tabs\` is \`@virtari-packages/native-tabs\`, with the same parts, props and defaults where they make sense on a phone. The differences are written in each component's skill. Do not assume a web prop exists; check.

## The loop

1. **Discover.** Read \`virtari.json\` if there is one: its \`target\` holds the installed source. Find the component in [the index](references/index.md) and read its skill. If it is in the registry but not installed, run \`npx virtari add <item>\`.
2. **Compose.** If no component fits, build from \`Section\`, \`Stack\`, \`Cluster\`, \`Row\`, \`Grid\` and existing components, with the recipes and lookup tables in \`${foundationSkill("design-rules")}\`. Never estimate a value.
3. **Check.** Run \`node scripts/virtari-native-check.mjs\`. Fix every finding. Do not report the work as done while it fails.
4. **Look.** Open the screen at 320 and 390 points wide, in light and dark, right-to-left, and with the largest text size. Nothing may overlap, clip or scroll sideways. If you cannot run the app, say so and list what was not looked at.

## Setup facts

- One \`VirtariProvider\` wraps the app. It brings the theme, gestures, safe areas and the layer overlays are drawn in. Read the theme with \`useTheme()\`.
- Styles are objects built from the theme: \`theme.color.textMuted\`, \`theme.spacing.stackGap\`, \`theme.size.md\`. There are no class names, CSS variables or utilities.
- \`onPress\`, not \`onClick\`. \`accessibilityLabel\`, not \`aria-label\`. \`marginStart\` and \`end\`, not left and right.
- Import each icon by itself: \`import IconCheck from "@tabler/icons-react-native/IconCheck"\`.

## Create a component only when nothing fits

Use the files of a Virtari component: \`Component.tsx\`, \`Component.tokens.ts\` for its theme choices, \`index.ts\`. Build on \`Pressable\`, \`Surface\`, \`FieldFrame\` and \`Overlay\`, give every control a role, a name and a state, and support controlled and uncontrolled use. A value no token expresses is a change to the token source, not a number in the app.
`);
  output.set(`ai/skills/${name}/references/index.md`, `# Virtari Native skills

## Foundations

${list(sections.map((section) => `\`${foundationSkill(section.id)}\`: ${sentence(section.description)}`))}

${[...groups].sort(([a], [b]) => byName(a, b)).map(([group, entries]) => `## ${group[0].toUpperCase()}${group.slice(1)}\n\n${list(entries)}`).join("\n\n")}
`);
}

/* ── Build ───────────────────────────────────────────────────────────────── */

const license = read(path.join(repository, "LICENSE"));
output.set("LICENSE", license);
const notices = read(path.join(native, "THIRD_PARTY_NOTICES.md"));
const sources = new Map();
const addSource = (file, kind) => {
  const text = read(path.join(native, file));
  sources.set(`native/${file}`, { id: `native/${file}`, sha256: createHash("sha256").update(text).digest("hex"), bytes: Buffer.byteLength(text), kind });
  return `native/${file}`;
};
const exampleRecords = [];
const packageRecords = described.map((info) => {
  const { entry, guide } = info, root = `packages/${entry.id}`, name = skill(entry.id);
  for (const id of guide.related) if (!ids.has(id)) warn(`ai/authoring/${entry.id}.json: related package ${id} is not in packages/`);
  output.set(`${root}/package.json`, json(manifest(info)));
  output.set(`${root}/README.md`, readme(info));
  output.set(`${root}/LICENSE`, license);
  if (noticesFor(entry)) output.set(`${root}/THIRD_PARTY_NOTICES.md`, notices);
  output.set(`ai/skills/${name}/SKILL.md`, packageSkill(info));
  output.set(`ai/skills/${name}/references/api.md`, api(info));
  output.set(`ai/skills/${name}/references/examples.md`, examples(info));
  const exampleIds = info.pages.flatMap((page) => demosOf(page.file).map((demo) => {
    const id = `${page.file.replace(/Page\.tsx$/, "")}/${demo.title}`;
    if (!exampleRecords.some((record) => record.id === id)) exampleRecords.push({
      id, title: demo.title, page: page.file, packageIds: [...page.imports].filter((from) => from.startsWith(SCOPE)).map((from) => from.slice(SCOPE.length)).sort(byName),
      sourceId: addSource(`apps/example/src/pages/${page.file}`, "example"), startLine: demo.startLine, endLine: demo.endLine, code: demo.code,
    });
    return id;
  }));
  return {
    id: entry.id, name: entry.name, version: manifest(info).version, category: guide.category, description: guide.description,
    exports: { ".": "./src/index.ts" },
    publicSymbols: info.symbols.map((symbol) => ({ name: symbol.name, kind: symbol.kind === "type" ? "type" : "export" })),
    ...(info.stars.length ? { reexports: info.stars } : {}),
    sourceIds: entry.files.map((file) => addSource(`${root}/src/${file}`, "package")), exampleIds,
    guidance: guide.guidance, pitfalls: guide.pitfalls, related: guide.related, registryItem: itemName(entry.id), skill: name,
  };
});
sections.forEach(sectionFiles);
router();

const groups = ["color", "surface", "space", "spacing", "size", "radius", "shadow", "elevation", "layer", "layout", "breakpoint", "focusRing", "opacity", "stateOpacity", "fontSize", "fontWeight", "leading", "tracking", "duration", "easing", "spring"];
const tokens = groups.flatMap((group) => {
  if (group === "surface") return inventory.groups.surface.map((name) => ({ id: `surface.${name}`, name: `theme.surface.${name}`, category: "surface", values: "set by surfaceStyle and scheme; see packages/native-tokens/src/surfaces.ts" }));
  const { names, rows } = tokenTable(group);
  return rows.map(([name, ...values]) => ({ id: `${group}.${name}`, name: group === "spring" ? name : keyed(`theme.${group}`, name).slice(1, -1), category: group, ...(names.length === 1 ? { value: values[0] } : { values: Object.fromEntries(names.map((column, index) => [column, values[index]])) }) }));
});
output.set("ai/catalog.json", json({
  schemaVersion: 1,
  platform: "react-native",
  version: rootManifest.version,
  packages: packageRecords,
  sections: sections.map((section) => ({ id: section.id, name: section.name, description: section.description, sourcePaths: section.sourcePaths.map((file) => `native/${file}`), guidance: section.guidance, pitfalls: section.pitfalls, skill: foundationSkill(section.id) })),
  rules: Object.entries(RULES).map(([id, rule]) => ({ id, ...rule })),
  tokens,
  examples: exampleRecords.sort((a, b) => byName(a.id, b.id)),
  sources: [...sources.values()].sort((a, b) => byName(a.id, b.id)),
}));

for (const warning of warnings) console.warn(`warning  ${warning}`);
const owned = ["ai/skills"];
if (checkOnly) {
  const problems = compare(output, owned);
  if (problems.length) {
    console.error(`Virtari Native AI files are not current. Run \`node scripts/build-ai.mjs\`.\n${problems.slice(0, 30).join("\n")}${problems.length > 30 ? `\n… ${problems.length - 30} more` : ""}`);
    process.exitCode = 1;
  } else console.log(`Virtari Native AI files are current (${output.size} files, ${packages.length} packages).`);
} else {
  for (const directory of owned) rmSync(path.join(native, directory), { recursive: true, force: true });
  for (const [file, content] of output) { mkdirSync(path.dirname(path.join(native, file)), { recursive: true }); writeFileSync(path.join(native, file), content); }
  console.log(`Built ${output.size} files for ${packages.length} packages.`);
}
if (strict && warnings.length) process.exitCode = 1;
