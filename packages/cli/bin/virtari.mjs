#!/usr/bin/env node

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CLI_MANIFEST = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const DEFAULT_REGISTRY = `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/registry.json`;
const DEFAULT_NATIVE_REGISTRY = `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/native/registry.json`;
const CONFIG_NAME = "virtari.json";
const TRACKING_PATH = ".virtari/installed.json";
const SOURCE_PREFIX = "src/virtari";
const DEFAULT_SKILLS_DIRECTORY = ".agents/skills";
// The published package carries the skills in skills/. A checkout of the repository
// keeps them once, in ai/skills, and the package gets its copy when it is packed.
const SKILLS_ROOT = (() => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const bundled = path.resolve(here, "../skills");
  const repository = path.resolve(here, "../../..");
  const checkout = existsSync(path.join(repository, "ai/authoring/skills.json")) && path.resolve(repository, "packages/cli/bin") === here;
  return !existsSync(bundled) && checkout ? path.join(repository, "ai/skills") : bundled;
})();
const AGENT_CONTRACT_PATH = "AGENTS.md";
const AGENT_CONTRACT_START = "<!-- virtari:ai:start -->";
const AGENT_CONTRACT_END = "<!-- virtari:ai:end -->";
// The React Native contract is a file of the native registry (item virtari-ai), with its own markers.
const NATIVE_CONTRACT_FILE = "ai/AGENTS.md";
const NATIVE_CHECKER_FILE = "ai/virtari-native-check.mjs";
const NATIVE_CONTRACT_START = "<!-- virtari-native:ai:start -->";
const NATIVE_CONTRACT_END = "<!-- virtari-native:ai:end -->";

function fail(message) {
  const error = new Error(message);
  error.isUserError = true;
  throw error;
}

function parseArguments(argv) {
  const positional = [];
  const options = {
    cwd: process.cwd(),
    registry: undefined,
    target: undefined,
    overwrite: false,
    dryRun: false,
    install: true,
    skills: true,
    skillsDir: undefined,
    area: undefined,
    surface: undefined,
    json: false,
    summary: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--cwd" || argument === "--registry" || argument === "--target" || argument === "--skills-dir" || argument === "--area" || argument === "--surface") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) fail(`${argument} requires a value.`);
      options[argument === "--skills-dir" ? "skillsDir" : argument.slice(2)] = value;
      index += 1;
    } else if (argument === "--overwrite") options.overwrite = true;
    else if (argument === "--dry-run") options.dryRun = true;
    else if (argument === "--no-install") options.install = false;
    else if (argument === "--no-skills") options.skills = false;
    else if (argument === "--json") options.json = true;
    else if (argument === "--summary") options.summary = true;
    else if (argument === "--help" || argument === "-h") options.help = true;
    else if (argument === "--version" || argument === "-v") options.version = true;
    else if (argument.startsWith("--")) fail(`Unknown option: ${argument}`);
    else positional.push(argument);
  }
  options.cwd = path.resolve(options.cwd);
  return { positional, options };
}

function printHelp() {
  console.log(`Virtari source CLI

Usage:
  virtari init [--surface <mode,...>] [--target src/virtari] [--registry <url-or-path>] [--skills-dir .agents/skills] [--no-skills] [--no-install]
  virtari add <item...> [--overwrite] [--dry-run] [--no-install]
  virtari list [--json]
  virtari diff <item...> [--summary] [--json]
  virtari doctor [--json]
  virtari check [path...] [--inventory <dir>] [--ignore <path>] [--no-allow] [--rules] [--json] [--platform web|react-native]
  virtari skills list [--area <area>] [--json]
  virtari skills add [skill...] [--area <area>] [--skills-dir .agents/skills] [--overwrite] [--dry-run]
  virtari skills sync [skill...] [--area <area>] [--skills-dir .agents/skills] [--overwrite] [--dry-run]

Surface modes are tonal (the default, always installed), bordered, elevated,
glass, liquid-glass and crystal-glass. Each is installed on its own: name one
with --surface, or add it later with virtari add surface-<mode>. In React,
crystal-glass brings liquid-glass with it, because it draws with the same glass.

Skills follow what the project uses. Init and skills add install the start,
task and foundation skills of the project's areas (React and the design file,
and React Native when package.json depends on react-native or expo) and one
skill for each installed item. Add brings the skill of each item it installs.
Name a skill, or an area with --area (react, react-native, design-file or
all), to install exactly that. Skills sync refreshes the installed skills.

Init installs portable AI skills and a project contract by default. Every
installed component remains ordinary source code. A file you have not edited
is updated quietly; a file you edited is never replaced without --overwrite,
for source and for skills alike. Diff prints the lines that differ (--summary
for one line per file), and --dry-run previews any command. Check fails on
values and patterns that break the Virtari design rules; run it after every
UI change.

In a project that depends on react-native or expo, init uses the Virtari
Native registry, writes the React Native contract and installs the native
rule checker, which virtari check then runs.`);
}

function isUrl(value) {
  return /^https?:\/\//i.test(value);
}

// A credential is only ever sent over https. GITHUB_TOKEN goes to GitHub hosts
// alone; VIRTARI_REGISTRY_TOKEN is the explicit opt-in for another registry host.
function requestHeaders(url) {
  const { protocol, hostname } = new URL(url);
  const github = /^(?:github\.com|api\.github\.com|(?:[a-z0-9-]+\.)*githubusercontent\.com)$/i.test(hostname);
  const token = protocol !== "https:" ? undefined : process.env.VIRTARI_REGISTRY_TOKEN ?? (github ? process.env.GITHUB_TOKEN : undefined);
  return {
    "user-agent": `virtari-cli/${CLI_MANIFEST.version}`,
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url) {
  let lastError;
  const headers = requestHeaders(url);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      let response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      // GitHub hides a public file from a token that has no access to its repository.
      if (headers.authorization && [401, 403, 404].includes(response.status)) {
        delete headers.authorization;
        response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      }
      if (response.ok || response.status < 500) return response;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  fail(`Could not load ${url}: ${lastError?.message ?? "network error"}`);
}

async function readJson(source, cwd) {
  if (isUrl(source)) {
    const response = await request(source);
    if (!response.ok) fail(`Could not load registry (${response.status}) from ${source}`);
    return { value: await response.json(), source, base: new URL(".", source).href };
  }
  const absolute = path.resolve(cwd, source);
  if (!existsSync(absolute)) fail(`Registry not found: ${absolute}`);
  return { value: JSON.parse(await readFile(absolute, "utf8")), source: absolute, base: path.dirname(absolute) };
}

async function readRegistryFile(base, filePath) {
  if (isUrl(base)) {
    const url = new URL(filePath, base).href;
    const response = await request(url);
    if (!response.ok) fail(`Could not load registry file (${response.status}) from ${url}`);
    return response.text();
  }
  return readFile(path.join(base, filePath), "utf8");
}

async function mapLimit(values, limit, mapper) {
  const result = new Array(values.length);
  let next = 0;
  async function worker() {
    while (next < values.length) {
      const index = next;
      next += 1;
      result[index] = await mapper(values[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, worker));
  return result;
}

function validateRegistry(registry) {
  if (!registry || !Array.isArray(registry.items)) fail("Registry must contain an items array.");
  const names = new Set();
  for (const item of registry.items) {
    if (!item?.name || typeof item.name !== "string") fail("Every registry item needs a name.");
    if (names.has(item.name)) fail(`Duplicate registry item: ${item.name}`);
    names.add(item.name);
    if (item.files && !Array.isArray(item.files)) fail(`Invalid files for ${item.name}.`);
    for (const file of item.files ?? []) {
      if (typeof file.path !== "string" || !file.path || path.posix.isAbsolute(file.path) || path.win32.isAbsolute(file.path) || file.path.includes("\\") || file.path.split("/").includes("..") || file.path.includes("://")) fail(`Unsafe registry source path in ${item.name}: ${file.path}`);
      if (file.target != null && (typeof file.target !== "string" || file.target.includes("\\"))) fail(`Unsafe registry target in ${item.name}: ${file.target}`);
    }
  }
}

async function readConfig(cwd, required = true) {
  const configPath = path.join(cwd, CONFIG_NAME);
  if (!existsSync(configPath)) {
    if (required) fail(`No ${CONFIG_NAME} found. Run \"virtari init\" first.`);
    return null;
  }
  const config = JSON.parse(await readFile(configPath, "utf8"));
  if (!config.target || path.isAbsolute(config.target)) fail(`${CONFIG_NAME} target must be a project-relative path.`);
  const target = path.resolve(cwd, config.target);
  if (target !== cwd && !target.startsWith(`${cwd}${path.sep}`)) fail(`${CONFIG_NAME} target must stay inside the project.`);
  if (config.skills != null) {
    if (typeof config.skills !== "object" || Array.isArray(config.skills)) fail(`${CONFIG_NAME} skills must be an object.`);
    if (config.skills.directory != null) safeProjectDirectory(cwd, config.skills.directory, `${CONFIG_NAME} skills.directory`);
    if (config.skills.install != null && typeof config.skills.install !== "boolean") fail(`${CONFIG_NAME} skills.install must be a boolean.`);
  }
  return config;
}

function registryDependencyName(address) {
  const clean = address.split("#")[0].replace(/\/$/, "");
  return clean.slice(clean.lastIndexOf("/") + 1).replace(/\.json$/, "");
}

function resolveItems(registry, requested) {
  const byName = new Map(registry.items.map((item) => [item.name, item]));
  const resolved = [];
  const visited = new Set();
  const visiting = new Set();
  function visit(name) {
    if (visited.has(name)) return;
    if (visiting.has(name)) fail(`Registry dependency cycle at ${name}.`);
    const item = byName.get(name);
    if (!item) fail(`Unknown Virtari item: ${name}`);
    visiting.add(name);
    for (const dependency of item.registryDependencies ?? []) visit(registryDependencyName(dependency));
    visiting.delete(name);
    visited.add(name);
    resolved.push(item);
  }
  requested.forEach(visit);
  return resolved;
}

function safeDestination(cwd, targetRoot, declaredTarget) {
  if (!declaredTarget?.startsWith("~/")) fail(`Registry file target must start with ~/: ${declaredTarget}`);
  // Registry files may only land inside the configured source directory, never
  // elsewhere in the project (for example .git/hooks or package.json).
  const relative = /^~\/src\/virtari\/(.+)$/.exec(declaredTarget)?.[1];
  const root = path.resolve(cwd, targetRoot);
  const destination = relative ? path.resolve(root, relative) : null;
  if (!destination || !destination.startsWith(`${root}${path.sep}`)) fail(`Registry target escapes the project's Virtari source directory: ${declaredTarget}`);
  return destination;
}

function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}

async function atomicWrite(destination, content) {
  await mkdir(path.dirname(destination), { recursive: true });
  const temporary = `${destination}.virtari-${process.pid}.tmp`;
  await writeFile(temporary, content, "utf8");
  await rename(temporary, destination);
}

function safeProjectDirectory(cwd, declared, label) {
  if (!declared || path.isAbsolute(declared)) fail(`${label} must be a project-relative path.`);
  const destination = path.resolve(cwd, declared);
  const root = path.resolve(cwd);
  if (destination !== root && !destination.startsWith(`${root}${path.sep}`)) fail(`${label} must stay inside the project.`);
  return destination;
}

async function listBundledSkills() {
  if (!existsSync(SKILLS_ROOT)) fail("The published package does not contain the Virtari skill bundle.");
  return (await readdir(SKILLS_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && /^virtari-[a-z0-9-]+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}

const SKILL_AREAS = ["react", "react-native", "design-file", "all"];

// index.json is generated with the bundle; a bundle without it has one area.
async function readSkillIndex() {
  const file = path.join(SKILLS_ROOT, "index.json");
  if (!existsSync(file)) return new Map();
  return new Map(JSON.parse(await readFile(file, "utf8")).map((entry) => [entry.name, entry]));
}

async function projectUsesReactNative(cwd) {
  const file = path.join(cwd, "package.json");
  if (!existsSync(file)) return false;
  try {
    const manifest = JSON.parse(await readFile(file, "utf8"));
    const dependencies = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };
    return "react-native" in dependencies || "expo" in dependencies;
  } catch {
    return false;
  }
}

function checkSkillArea(area) {
  if (area && !SKILL_AREAS.includes(area)) fail(`Unknown skill area: ${area}. Use ${SKILL_AREAS.join(", ")}.`);
}

async function projectAreas(area, cwd) {
  return area ? [area] : ["react", "design-file", ...(await projectUsesReactNative(cwd) ? ["react-native"] : [])];
}

// Every skill of the areas. A bundle without an index has one area.
async function skillsForArea(available, area, cwd, index) {
  checkSkillArea(area);
  if (area === "all") return available;
  const areas = await projectAreas(area, cwd);
  return available.filter((name) => {
    const entry = index.get(name);
    return !entry || entry.area === "all" || areas.includes(entry.area);
  });
}

function isNativeRegistry(registry) {
  return registry?.name === "virtari-native" || (registry?.items ?? []).some((item) => (item.registryDependencies ?? []).some((dependency) => dependency.startsWith("@virtari-native/")));
}

// A registry item is the source of one package, and each package has one skill.
// The names differ only by a prefix: button is react-button on the web and
// native-button in React Native, virtari-tokens is tokens, and every primitive
// submodule belongs to primitives and every util-* helper to utils. virtari-base stands for the CLI itself.
function itemPackageIds(name, native) {
  const bare = name.replace(/^virtari-/, "");
  if (native) return [`native-${bare}`];
  if (name === "virtari-base") return ["cli"];
  if (name.startsWith("primitive-")) return ["primitives"];
  if (name.startsWith("util-")) return ["utils"];
  return [`react-${name}`, bare];
}

function skillsForItems(itemNames, index, native) {
  const byPackage = new Map([...index.values()].filter((entry) => entry.packageId).map((entry) => [entry.packageId, entry.name]));
  const skills = new Set();
  for (const name of itemNames) {
    const packageId = itemPackageIds(name, native).find((id) => byPackage.has(id));
    if (packageId) skills.add(byPackage.get(packageId));
  }
  return [...skills].sort();
}

// A skill links documents that another skill owns, so that skill comes with it.
function withRequiredSkills(names, index, available) {
  const result = new Set();
  const visit = (name) => {
    if (result.has(name)) return;
    result.add(name);
    for (const required of index.get(name)?.requires ?? []) if (available.includes(required)) visit(required);
  };
  names.forEach(visit);
  return [...result].sort();
}

async function trackedItems(cwd) {
  try {
    return Object.keys((await readTracking(cwd)).items ?? {});
  } catch {
    return [];
  }
}

async function installedSkills(targetRoot, available) {
  if (!existsSync(targetRoot)) return [];
  return (await readdir(targetRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && available.includes(entry.name) && existsSync(path.join(targetRoot, entry.name, "SKILL.md")))
    .map((entry) => entry.name);
}

// What a project needs: the start, task and foundation skills of its areas, and
// the package skill of each item whose source is installed.
async function skillsForProject({ available, index, area, cwd, items, native }) {
  const areas = await projectAreas(area, cwd);
  const inAreas = (entry) => entry.area === "all" || areas.includes(entry.area);
  const base = available.filter((name) => {
    const entry = index.get(name);
    return !entry || (entry.kind !== "package" && inAreas(entry));
  });
  const useNative = native ?? await projectUsesReactNative(cwd);
  const forItems = skillsForItems([...new Set([...await trackedItems(cwd), ...items])], index, useNative).filter((name) => inAreas(index.get(name)));
  return [...new Set([...base, ...forItems])].sort();
}

async function listFilesRecursive(directory, prefix = "") {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await listFilesRecursive(path.join(directory, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

function agentContract(skillsDirectory, target = SOURCE_PREFIX) {
  const example = `import { Button } from "${path.posix.join(target.replace(/\\/g, "/"), "components/button")}"`;
  const skill = (name) => path.posix.join(skillsDirectory.replace(/\\/g, "/"), name, "SKILL.md");
  const router = skill("virtari-design-system");
  const rules = path.posix.join(skillsDirectory.replace(/\\/g, "/"), "virtari-foundation-design-rules/references/source.md");
  return `${AGENT_CONTRACT_START}
## Virtari UI contract

Before implementing or reviewing UI, read \`${router}\` and follow its discovery-first workflow. The lookup tables for spacing, size, shape, color, elevation and motion are in \`${rules}\`; look values up there instead of estimating them.
The rules below are for React and CSS. For work in the Virtari design file read \`${skill("virtari-design-file")}\` instead, and for React Native read \`${skill("virtari-react-native")}\` when that skill is installed.
Before choosing, creating, wrapping or editing a component read \`${skill("virtari-component-decisions")}\`: use, configure, compose, wrap, and only then create or edit. Never edit an installed component to change its look, never select its internal classes, and never declare a name that starts with \`vds-\`.
Search the local Virtari target or Registry before creating a component. Add an existing component with the Virtari CLI instead of cloning it with raw markup.
When no component exists, compose Virtari layout primitives and exact utilities. Reusable component CSS must consume existing Virtari semantic variables; do not invent foundation variables, spacing values, colors, radii, shadows, or motion constants in application code.

Hard rules. Each is enforced by \`npx virtari check\`:

- Never write a raw value: no hex, rgb or named colors, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use \`var(--vds-*)\` roles.
- Never guess a name. A \`--vds-*\` token or \`vds-u-*\` class must exist in the installed source. There are no Tailwind classes, arbitrary values or \`hover:\` variants.
- Never use numbered color steps such as \`--vds-color-primary-9\` or \`--vds-color-primary-500\`; use semantic roles, and pair a solid fill only with its \`--vds-color-on-*\` ink.
- Never write a raw \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`, \`<dialog>\`, \`<table>\` or \`<hr>\`, or a click handler on a \`<div>\`. Use the Virtari component.
- Never give an icon beside text a \`size\`: the component that holds the text sets it. Beside a heading or a line of text, use \`leftSection\` of \`Heading\` or \`Text\`.
- Never position application content with \`absolute\` or \`fixed\` (the \`vds-u-absolute\` and \`vds-u-fixed\` utilities included), a negative margin or a \`translate\` nudge, and never give a text container a fixed height. Lay siblings out with Stack, Cluster, Row or Grid and a gap. This is what prevents overlapping components.
- Never use \`left\`/\`right\` properties, \`!important\` or \`outline: none\`. Every control has an accessible name.
- Never add a \`virtari-allow\` exception to make the check pass. Ask the person first.

After every UI change run \`npx virtari check\` and fix every finding before reporting the work as done. Then look at the result at 375, 768 and 1280px, in light and dark, and in RTL: nothing may overlap, clip or scroll sideways. If you cannot render the page, say so and list what was not looked at.

Import components from the local target in \`virtari.json\` (for example \`${example}\`), never from \`@virtari-packages/*\`. Import \`<target>/styles/index.css\` once at the application entry, and \`<target>/styles/utilities/index.css\` as well when \`vds-u-*\` classes are used.
${AGENT_CONTRACT_END}`;
}

// A project is React Native when the native checker or contract is installed.
// Without them, and without a web stylesheet in the target, package.json decides.
async function projectIsNative(cwd, target = SOURCE_PREFIX) {
  const root = path.resolve(cwd, target);
  if (existsSync(path.join(root, NATIVE_CHECKER_FILE)) || existsSync(path.join(root, NATIVE_CONTRACT_FILE))) return true;
  if (existsSync(path.join(root, "styles/index.css"))) return false;
  return projectUsesReactNative(cwd);
}

// The React Native contract is the one the native registry ships, so its text is
// kept once. It names the default directories, which are replaced by the project's.
async function nativeAgentContract(cwd, skillsDirectory, target = SOURCE_PREFIX) {
  const skills = skillsDirectory.replace(/\\/g, "/").replace(/\/$/, "");
  const source = target.replace(/\\/g, "/").replace(/\/$/, "");
  const file = path.join(cwd, target, NATIVE_CONTRACT_FILE);
  const shipped = existsSync(file) ? await readFile(file, "utf8") : "";
  const start = shipped.indexOf(NATIVE_CONTRACT_START);
  const end = shipped.indexOf(NATIVE_CONTRACT_END);
  const body = start !== -1 && end > start
    ? shipped.slice(start + NATIVE_CONTRACT_START.length, end).trim().replaceAll(`${DEFAULT_SKILLS_DIRECTORY}/`, `${skills}/`).replaceAll(`${SOURCE_PREFIX}/`, `${source}/`)
    : `## Virtari Native UI contract

Before implementing or reviewing a screen, read \`${skills}/virtari-react-native/SKILL.md\` and follow its discovery-first workflow. The lookup tables for spacing, size, shape, color, surfaces, type and motion are in \`${skills}/virtari-foundation-native-design-rules/references/source.md\`; look values up there instead of estimating them.
Every value comes from \`useTheme()\`. There are no CSS variables, \`vds-u-*\` classes or web elements in React Native.
The rule checker and the full contract are not installed yet. Run \`npx virtari add virtari-ai\` from the Virtari Native registry, which adds both and refreshes this block. Until then \`npx virtari check\` has nothing to run.`;
  return `${AGENT_CONTRACT_START}\n${body}\n${AGENT_CONTRACT_END}`;
}

async function writeAgentContract(cwd, skillsDirectory, dryRun, target) {
  const destination = path.join(cwd, AGENT_CONTRACT_PATH);
  const native = await projectIsNative(cwd, target);
  const block = native ? await nativeAgentContract(cwd, skillsDirectory, target) : agentContract(skillsDirectory, target);
  if (!existsSync(destination)) {
    if (!dryRun) await atomicWrite(destination, `${block}\n`);
    return true;
  }
  let current = await readFile(destination, "utf8");
  // A block that was pasted from the native registry's file becomes the managed block.
  const pasted = native && !current.includes(AGENT_CONTRACT_START) ? current.indexOf(NATIVE_CONTRACT_START) : -1;
  const pastedEnd = pasted === -1 ? -1 : current.indexOf(NATIVE_CONTRACT_END, pasted);
  if (pastedEnd !== -1) {
    const next = `${current.slice(0, pasted)}${block}${current.slice(pastedEnd + NATIVE_CONTRACT_END.length)}`;
    if (!dryRun) await atomicWrite(destination, next);
    return true;
  }
  const start = current.indexOf(AGENT_CONTRACT_START);
  const end = current.indexOf(AGENT_CONTRACT_END);
  if ((start === -1) !== (end === -1) || (start !== -1 && end < start)) fail(`${AGENT_CONTRACT_PATH} contains an incomplete Virtari managed block.`);
  const next = start === -1
    ? `${current.trimEnd()}\n\n${block}\n`
    : `${current.slice(0, start)}${block}${current.slice(end + AGENT_CONTRACT_END.length)}`;
  if (next === current) return false;
  if (!dryRun) await atomicWrite(destination, next);
  return true;
}

// Claude Code reads CLAUDE.md rather than AGENTS.md, so point it at the contract.
async function writeClaudePointer(cwd, dryRun) {
  const destination = path.join(cwd, "CLAUDE.md");
  const pointer = `${AGENT_CONTRACT_START}\n@${AGENT_CONTRACT_PATH}\n${AGENT_CONTRACT_END}`;
  const current = existsSync(destination) ? await readFile(destination, "utf8") : "";
  if (current.includes(`@${AGENT_CONTRACT_PATH}`)) return false;
  if (!dryRun) await atomicWrite(destination, current ? `${current.trimEnd()}\n\n${pointer}\n` : `${pointer}\n`);
  return true;
}

// .virtari/installed.json holds the hash of every file as the CLI wrote it. A
// file whose hash still matches was not edited, so a newer version may replace it.
async function readTrackingOrEmpty(cwd) {
  try {
    const tracking = await readTracking(cwd);
    if (tracking && typeof tracking === "object" && !Array.isArray(tracking)) return { ...tracking, items: tracking.items ?? {} };
  } catch {}
  return { version: 1, items: {} };
}

function recordedSourceHashes(tracking) {
  const hashes = new Map();
  for (const item of Object.values(tracking.items ?? {})) for (const file of item?.files ?? []) if (file?.path && file.hash) hashes.set(file.path, file.hash);
  return hashes;
}

const projectPath = (cwd, absolute) => path.relative(cwd, absolute).replace(/\\/g, "/");

// conflict says what happens to an installed skill file that the person edited,
// or that no record covers: "fail" stops before anything is written, "overwrite"
// replaces it and "keep" leaves it alone. A file that is as the CLI wrote it is
// refreshed in every case.
async function installSkills({ cwd, config, names, skillsDirectory, conflict = "fail", dryRun, contract = true, prune = false }) {
  const available = await listBundledSkills();
  const unknown = names.filter((name) => !available.includes(name));
  if (unknown.length) fail(`Unknown Virtari skill: ${unknown.join(", ")}`);
  const index = await readSkillIndex();
  const requested = withRequiredSkills(names, index, available);
  const relativeRoot = skillsDirectory ?? config?.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY;
  const targetRoot = safeProjectDirectory(cwd, relativeRoot, "Skills directory");
  const changed = [];
  const unchanged = [];
  const conflicts = [];
  const superseded = [];
  const keptCopies = [];
  const tracking = await readTrackingOrEmpty(cwd);
  const recorded = tracking.skills && typeof tracking.skills === "object" ? tracking.skills : {};
  const untouched = (destination, current) => recorded[projectPath(cwd, destination)] === hash(current);
  for (const name of requested) {
    const sourceRoot = path.join(SKILLS_ROOT, name);
    const bundled = await listFilesRecursive(sourceRoot);
    for (const relative of bundled) {
      const source = path.join(sourceRoot, relative);
      const destination = path.join(targetRoot, name, relative);
      const content = await readFile(source, "utf8");
      const current = existsSync(destination) ? await readFile(destination, "utf8") : null;
      if (current === null) changed.push([destination, content]);
      else if (current === content) unchanged.push([destination, content]);
      else if (conflict === "overwrite" || untouched(destination, current)) changed.push([destination, content]);
      else conflicts.push(path.relative(cwd, destination));
    }
    // Earlier releases copied every shared document into each skill. A copy that
    // this release keeps in the owning skill instead is removed on a refresh.
    if (prune) for (const owner of index.get(name)?.requires ?? []) {
      const ownerReferences = path.join(SKILLS_ROOT, owner, "references");
      if (!existsSync(ownerReferences)) continue;
      for (const entry of await readdir(ownerReferences, { withFileTypes: true })) {
        const relative = path.join("references", entry.name);
        const copy = path.join(targetRoot, name, relative);
        if (!entry.isFile() || bundled.includes(relative) || !existsSync(copy)) continue;
        // Only a copy that says what the owning skill says, or that nobody edited, is removed.
        const current = await readFile(copy, "utf8");
        if (conflict === "overwrite" || untouched(copy, current) || current === await readFile(path.join(ownerReferences, entry.name), "utf8")) superseded.push(copy);
        else keptCopies.push(path.relative(cwd, copy));
      }
    }
  }
  if (conflicts.length && conflict === "fail") fail(`Edited skill files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\nThey were edited in this project, or installed before the CLI kept a record. "virtari skills sync" refreshes every other file and leaves these alone; pass --overwrite to replace them after reviewing local changes.`);
  if (!dryRun) {
    for (const [destination, content] of changed) await atomicWrite(destination, content);
    for (const file of superseded) await rm(file, { force: true });
    const next = { ...recorded };
    for (const [destination, content] of [...changed, ...unchanged]) next[projectPath(cwd, destination)] = hash(content);
    for (const file of superseded) delete next[projectPath(cwd, file)];
    if (JSON.stringify(next) !== JSON.stringify(tracking.skills ?? {})) await atomicWrite(path.join(cwd, TRACKING_PATH), `${JSON.stringify({ ...tracking, skills: next }, null, 2)}\n`);
  }
  if (contract) {
    await writeAgentContract(cwd, relativeRoot, dryRun, config?.target);
    await writeClaudePointer(cwd, dryRun);
  }
  return { skills: requested, written: changed.length, unchanged: unchanged.length, kept: conflicts.length, keptFiles: conflicts, keptCopies, removed: superseded.length, directory: relativeRoot };
}

function reportSkills(result, dryRun, purpose = "") {
  console.log(`${dryRun ? "Would install" : "Installed"} ${result.skills.length} AI skills${purpose} in ${result.directory} (${result.written} files, ${result.unchanged} unchanged).`);
  const list = (files) => files.map((file) => `  ${file}`).join("\n");
  if (result.kept) console.log(`${result.kept} skill files differ from this release and were left as they are, because they were edited here or installed before the CLI kept a record:\n${list(result.keptFiles)}\nRun "virtari skills sync --overwrite" to replace them.`);
  if (result.removed) console.log(`${dryRun ? "Would remove" : "Removed"} ${result.removed} copies of shared documents that the owning skill now holds once.`);
  if (result.keptCopies.length) console.log(`${result.keptCopies.length} older copies of shared documents differ from the owning skill's and were left as they are:\n${list(result.keptCopies)}\nRun "virtari skills sync --overwrite" to remove them.`);
}

// Skills that follow an install of source. An edited skill file stays as it is,
// and after add a failure is reported without failing the command.
async function installItemSkills({ cwd, config, registryData, items, base, options }) {
  try {
    const available = await listBundledSkills();
    const index = await readSkillIndex();
    const native = isNativeRegistry(registryData.value);
    const names = base
      ? await skillsForProject({ available, index, area: options.area, cwd, items, native })
      : skillsForItems(items, index, native);
    if (!names.length) return;
    const result = await installSkills({ cwd, config, names, skillsDirectory: options.skillsDir, conflict: options.overwrite ? "overwrite" : "keep", dryRun: options.dryRun, contract: base });
    if (base || result.written || result.kept) reportSkills(result, options.dryRun, base ? "" : " for these items");
  } catch (error) {
    if (base || !error.isUserError) throw error;
    console.error(`AI skills were not installed: ${error.message}`);
  }
}

function parseDependency(specifier) {
  const splitAt = specifier.startsWith("@") ? specifier.indexOf("@", 1) : specifier.lastIndexOf("@");
  if (splitAt <= 0) return [specifier, "latest"];
  return [specifier.slice(0, splitAt), specifier.slice(splitAt + 1) || "latest"];
}

function detectPackageManager(cwd) {
  if (existsSync(path.join(cwd, "pnpm-lock.yaml"))) return { command: "pnpm", args: ["install"] };
  if (existsSync(path.join(cwd, "yarn.lock"))) return { command: "yarn", args: ["install"] };
  if (existsSync(path.join(cwd, "bun.lock")) || existsSync(path.join(cwd, "bun.lockb"))) return { command: "bun", args: ["install"] };
  return { command: "npm", args: ["install"] };
}

async function mergeDependencies(cwd, dependencies, dryRun) {
  const packagePath = path.join(cwd, "package.json");
  if (!existsSync(packagePath)) fail(`No package.json found in ${cwd}.`);
  const source = await readFile(packagePath, "utf8");
  const manifest = JSON.parse(source);
  manifest.dependencies ??= {};
  const added = [];
  for (const specifier of dependencies) {
    const [name, range] = parseDependency(specifier);
    if (manifest.dependencies[name] || manifest.devDependencies?.[name] || manifest.peerDependencies?.[name]) continue;
    manifest.dependencies[name] = range;
    added.push(name);
  }
  if (added.length && !dryRun) {
    manifest.dependencies = Object.fromEntries(Object.entries(manifest.dependencies).sort(([a], [b]) => a.localeCompare(b)));
    await atomicWrite(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return added;
}

const SURFACE_MODES = ["tonal", "bordered", "elevated", "glass", "liquid-glass", "crystal-glass"];

function surfaceItems(value) {
  const modes = (value ?? "tonal").split(",").map((mode) => mode.trim()).filter(Boolean);
  const unknown = modes.filter((mode) => !SURFACE_MODES.includes(mode));
  if (unknown.length) fail(`Unknown surface mode: ${unknown.join(", ")}. Use ${SURFACE_MODES.join(", ")}.`);
  return modes.filter((mode) => mode !== "tonal").map((mode) => `surface-${mode}`);
}

const SURFACE_IMPORT = /^@import "\.\.\/surfaces\/([a-z-]+)\/index\.css";\r?\n?/gm;

// styles/index.css imports the modes a project has installed, which the registry
// cannot know. The imports already there stay, new modes go after them, and the
// rest of the file follows the usual rule for edited files.
async function withSurfaceImports(destination, content, items) {
  const current = existsSync(destination) ? await readFile(destination, "utf8") : "";
  const installed = [...current.matchAll(SURFACE_IMPORT)].map((match) => match[1]);
  const added = items.filter((item) => item.name.startsWith("surface-")).map((item) => item.name.slice(8));
  const modes = [...new Set([...installed, ...added])];
  return {
    content: `${content}${modes.map((mode) => `@import "../surfaces/${mode}/index.css";\n`).join("")}`,
    managed: current.replace(SURFACE_IMPORT, "") === content,
  };
}

async function createPlan({ cwd, registryData, config, itemNames }) {
  const items = resolveItems(registryData.value, itemNames);
  const files = new Map();
  const dependencies = new Set();
  const requests = [];
  for (const item of items) {
    for (const dependency of item.dependencies ?? []) dependencies.add(dependency);
    for (const file of item.files ?? []) {
      const destination = safeDestination(cwd, config.target, file.target);
      requests.push({ destination, file, item });
    }
  }
  const contents = await mapLimit(requests, 12, ({ file }) => readRegistryFile(registryData.base, file.path));
  for (let index = 0; index < requests.length; index += 1) {
      const { destination, file, item } = requests[index];
      const content = contents[index];
      const previous = files.get(destination);
      if (previous && previous.content !== content) fail(`Two registry files target ${path.relative(cwd, destination)}.`);
      const entry = item.name === "virtari-base" && file.target.endsWith("/styles/index.css") ? await withSurfaceImports(destination, content, items) : { content };
      files.set(destination, { ...entry, item: item.name, source: file.path });
  }
  return { items, files, dependencies: [...dependencies].sort() };
}

async function readTracking(cwd) {
  const tracking = path.join(cwd, TRACKING_PATH);
  if (!existsSync(tracking)) return { version: 1, items: {} };
  return JSON.parse(await readFile(tracking, "utf8"));
}

// How an installed file stands against the registry: "same", "outdated" (as the
// CLI wrote it, so the registry moved on), "edited" (changed in the project) or
// "unknown" (it differs and no record says who changed it).
function fileState(cwd, destination, current, file, recorded) {
  if (current === file.content) return "same";
  if (file.managed) return "outdated";
  const known = recorded.get(projectPath(cwd, destination));
  return !known ? "unknown" : known === hash(current) ? "outdated" : "edited";
}

async function installPlan({ cwd, registryData, config, plan, overwrite, dryRun, install, beforeWrite }) {
  const conflicts = [];
  const unrecorded = [];
  const changed = [];
  const unchanged = [];
  const recorded = recordedSourceHashes(await readTrackingOrEmpty(cwd));
  for (const [destination, file] of plan.files) {
    if (!existsSync(destination)) {
      changed.push([destination, file]);
      continue;
    }
    const state = fileState(cwd, destination, await readFile(destination, "utf8"), file, recorded);
    if (state === "same") unchanged.push(destination);
    else if (overwrite || state === "outdated") changed.push([destination, file]);
    else {
      conflicts.push(path.relative(cwd, destination));
      if (state === "unknown") unrecorded.push(destination);
    }
  }
  if (conflicts.length) fail(`Edited files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\n${unrecorded.length ? `${unrecorded.length === conflicts.length ? "These files have" : `${unrecorded.length} of these files have`} no install record, so an edit cannot be told from an older version.\n` : ""}Run \"virtari diff\" first, then pass --overwrite only if intended.`);

  if (beforeWrite && !dryRun) await beforeWrite();

  if (!dryRun) {
    for (const [destination, file] of changed) await atomicWrite(destination, file.content);
  }
  const addedDependencies = await mergeDependencies(cwd, plan.dependencies, dryRun);
  if (!dryRun) {
    const tracking = await readTrackingOrEmpty(cwd);
    tracking.registry = registryData.source;
    tracking.updatedAt = new Date().toISOString();
    for (const item of plan.items) {
      tracking.items[item.name] = {
        files: (item.files ?? []).map((file) => {
          const destination = safeDestination(cwd, config.target, file.target);
          const planned = plan.files.get(destination);
          return { path: path.relative(cwd, destination).replace(/\\/g, "/"), hash: hash(planned.content) };
        }),
      };
    }
    await atomicWrite(path.join(cwd, TRACKING_PATH), `${JSON.stringify(tracking, null, 2)}\n`);
  }
  if (install && addedDependencies.length && !dryRun) {
    const packageManager = detectPackageManager(cwd);
    const result = spawnSync(packageManager.command, packageManager.args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
    if (result.status !== 0) fail(`${packageManager.command} install failed. Source files remain installed; run the package manager manually.`);
  }
  return { items: plan.items.map((item) => item.name), written: changed.length, unchanged: unchanged.length, dependencies: addedDependencies };
}

// A web mode is a stylesheet behind an attribute. A React Native mode is an object the provider takes.
function printSurfaceHelp(items, registry, config) {
  const native = registry?.name === "virtari-native";
  for (const item of items) {
    const name = typeof item === "string" ? item : item.name;
    if (!name.startsWith("surface-")) continue;
    const mode = name.slice(8);
    const exported = mode.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    const source = `${(config?.target ?? SOURCE_PREFIX).replace(/\/$/, "")}/surfaces/${mode}`;
    if (native) console.log(`Turn on ${mode} with <VirtariProvider surfaceStyle={${exported}}>, after import { ${exported} } from "${source}".`);
    // Crystal glass is a way to draw liquid glass, so it is turned on by its hook and not by a value of its own.
    else if (mode === "crystal-glass") console.log(`Turn on ${mode} with data-surface-style="liquid-glass" on the <html> element and useCrystalGlass() from "${source}/effect", once, near the root of the app.`);
    else console.log(`Turn on ${mode} with data-surface-style="${mode}" on the <html> element.`);
  }
}

async function commandInit(options) {
  const surfaces = surfaceItems(options.surface);
  checkSkillArea(options.area);
  if (!existsSync(path.join(options.cwd, "package.json"))) fail(`No package.json found in ${options.cwd}.`);
  const configPath = path.join(options.cwd, CONFIG_NAME);
  const existing = await readConfig(options.cwd, false);
  // Every option is checked, and the registry is read, before the first write.
  if (options.skillsDir) safeProjectDirectory(options.cwd, options.skillsDir, "--skills-dir");
  let config;
  let detectedNative = false;
  const notes = [];
  if (!existing) {
    const declaredTarget = options.target ?? SOURCE_PREFIX;
    const resolvedTarget = safeProjectDirectory(options.cwd, declaredTarget, "--target");
    if (resolvedTarget === options.cwd || declaredTarget.includes("\\") || declaredTarget.split("/").some((part) => part === ".git" || part === "node_modules")) fail("--target must be a dedicated source directory inside the project.");
    detectedNative = !options.registry && await projectUsesReactNative(options.cwd);
    config = {
      $schema: `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/virtari.schema.json`,
      target: declaredTarget,
      registry: options.registry ?? (detectedNative ? DEFAULT_NATIVE_REGISTRY : DEFAULT_REGISTRY),
      install: true,
      skills: {
        directory: options.skillsDir ?? DEFAULT_SKILLS_DIRECTORY,
        install: options.skills,
      },
    };
    if (detectedNative) notes.push("This project depends on react-native or expo, so it uses the Virtari Native registry. Pass --registry to name another one.");
  } else {
    config = { ...existing };
    const sameTarget = (value) => path.resolve(options.cwd, value) === path.resolve(options.cwd, existing.target);
    if (options.target && !sameTarget(options.target)) fail(`${CONFIG_NAME} already sets target "${existing.target}", and init does not move installed source. Move the directory, change target in ${CONFIG_NAME}, then run init again without --target.`);
    config.skills = {
      directory: options.skillsDir ?? existing.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY,
      install: existing.skills?.install ?? options.skills,
    };
    if (options.registry && options.registry !== existing.registry) {
      config.registry = options.registry;
      notes.push(`${options.dryRun ? "Would change" : "Changed"} the registry in ${CONFIG_NAME} from ${existing.registry ?? "the default"} to ${options.registry}.`);
    }
  }
  let registryData;
  try {
    registryData = await readJson(config.registry ?? DEFAULT_REGISTRY, options.cwd);
  } catch (error) {
    if (detectedNative && error.isUserError) fail(`${error.message}\nThis project depends on react-native or expo, so init looked for the Virtari Native registry of this CLI version. Pass --registry <url-or-path> to name the registry to use, for example the development one: --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json`);
    throw error;
  }
  validateRegistry(registryData.value);
  const withSkills = options.skills && config.skills?.install !== false;
  // The React Native contract and its rule checker are one item of the native registry.
  const nativeTools = withSkills && isNativeRegistry(registryData.value) && registryData.value.items.some((item) => item.name === "virtari-ai") ? ["virtari-ai"] : [];
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: ["virtari-base", ...surfaces, ...nativeTools] });
  const configText = `${JSON.stringify(config, null, 2)}\n`;
  const writeConfig = !existing || JSON.stringify(config) !== JSON.stringify(existing);
  const result = await installPlan({
    cwd: options.cwd, registryData, config, plan, overwrite: options.overwrite, dryRun: options.dryRun, install: options.install && config.install !== false,
    beforeWrite: writeConfig ? () => atomicWrite(configPath, configText) : undefined,
  });
  for (const note of notes) console.log(note);
  console.log(`${options.dryRun ? "Would initialize" : "Initialized"} Virtari in ${path.relative(process.cwd(), options.cwd) || "."} (${result.written} files).`);
  if (!options.dryRun) printSurfaceHelp(surfaces, registryData.value, config);
  if (withSkills) await installItemSkills({ cwd: options.cwd, config, registryData, items: result.items, base: true, options });
}

// A project keeps the release it was installed from, so add and diff compare with
// that one. Without a word about it, an old project reads as up to date.
function olderRelease(source) {
  const [, release, native] = /\/cli-v(\d+\.\d+\.\d+)\/(native\/)?registry\.json$/.exec(source ?? "") ?? [];
  if (!release) return null;
  const parts = (version) => version.split("-")[0].split(".").map(Number);
  const [from, to] = [parts(release), parts(CLI_MANIFEST.version)];
  const index = from.findIndex((part, position) => part !== to[position]);
  return index >= 0 && from[index] < to[index] ? { release, native: Boolean(native) } : null;
}

// On stderr, so --json output stays parseable.
function printOlderRelease(source) {
  const older = olderRelease(source);
  if (!older) return;
  console.error(`\nThis project follows Virtari ${older.release}, and this CLI is ${CLI_MANIFEST.version}. ${CONFIG_NAME} pins the release, so newer source is not compared or installed.
To move: virtari init --registry ${older.native ? DEFAULT_NATIVE_REGISTRY : DEFAULT_REGISTRY}
Then run virtari add with every installed item.${older.native ? "" : " For the full steps: virtari skills add virtari-react-migration"}`);
}

async function loadContext(options) {
  const config = await readConfig(options.cwd);
  const registryData = await readJson(options.registry ?? config.registry ?? DEFAULT_REGISTRY, options.cwd);
  validateRegistry(registryData.value);
  return { config, registryData };
}

async function commandAdd(names, options) {
  if (!names.length) fail("Add requires at least one item name.");
  const { config, registryData } = await loadContext(options);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: names });
  const result = await installPlan({ cwd: options.cwd, registryData, config, plan, overwrite: options.overwrite, dryRun: options.dryRun, install: options.install && config.install !== false });
  const verb = options.dryRun ? "Would install" : "Installed";
  console.log(`${verb} ${result.items.join(", ")} (${result.written} files, ${result.unchanged} unchanged).`);
  if (!options.dryRun) printSurfaceHelp(result.items.filter((item) => names.some((name) => registryDependencyName(name) === item)), registryData.value, config);
  if (result.dependencies.length) console.log(`${options.dryRun ? "Would add" : "Added"} dependencies: ${result.dependencies.join(", ")}`);
  if (config.skills?.install === true) await installItemSkills({ cwd: options.cwd, config, registryData, items: result.items, base: false, options: { ...options, overwrite: false, area: undefined, skillsDir: undefined } });
  // The native contract arrives with this item, so a project that has the managed block gets it from there.
  if (result.items.includes("virtari-ai") && isNativeRegistry(registryData.value)) {
    const contract = path.join(options.cwd, AGENT_CONTRACT_PATH);
    if (config.skills?.install === true || (existsSync(contract) && (await readFile(contract, "utf8")).includes(AGENT_CONTRACT_START))) await writeAgentContract(options.cwd, config.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY, options.dryRun, config.target);
  }
  printOlderRelease(registryData.source);
}

async function commandList(options) {
  const config = await readConfig(options.cwd, false);
  const registryData = await readJson(options.registry ?? config?.registry ?? DEFAULT_REGISTRY, options.cwd);
  validateRegistry(registryData.value);
  const rows = registryData.value.items.map((item) => ({ name: item.name, type: item.type, description: item.description ?? "" }));
  if (options.json) console.log(JSON.stringify(rows, null, 2));
  else for (const row of rows) console.log(`${row.name.padEnd(24)} ${row.description}`);
}

async function commandSkills(action, names, options) {
  const available = await listBundledSkills();
  const index = await readSkillIndex();
  if (action === "list") {
    const rows = options.area ? await skillsForArea(available, options.area, options.cwd, index) : available;
    if (options.json) console.log(JSON.stringify(rows, null, 2));
    else for (const name of rows) console.log(index.has(name) ? `${name.padEnd(44)} ${index.get(name).area}` : name);
    return;
  }
  if (action !== "add" && action !== "sync") fail('Skills requires "list", "add", or "sync".');
  checkSkillArea(options.area);
  const config = await readConfig(options.cwd, false);
  const targetRoot = safeProjectDirectory(options.cwd, options.skillsDir ?? config?.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY, "Skills directory");
  const installed = action === "sync" && !names.length && !options.area ? await installedSkills(targetRoot, available) : [];
  // A named skill or area is installed as named. Otherwise sync refreshes what
  // is installed, and add covers what the project uses.
  const selected = names.length ? names
    : options.area ? await skillsForArea(available, options.area, options.cwd, index)
    : installed.length ? installed
    : await skillsForProject({ available, index, cwd: options.cwd, items: [] });
  const result = await installSkills({
    cwd: options.cwd,
    config,
    names: selected,
    skillsDirectory: options.skillsDir,
    conflict: options.overwrite ? "overwrite" : action === "sync" ? "keep" : "fail",
    dryRun: options.dryRun,
    prune: action === "sync",
  });
  reportSkills(result, options.dryRun);
}

// Line changes from the installed file to the registry's, as [sign, line] pairs.
function lineChanges(from, to) {
  let head = 0;
  while (head < from.length && head < to.length && from[head] === to[head]) head += 1;
  let tail = 0;
  while (tail < from.length - head && tail < to.length - head && from[from.length - 1 - tail] === to[to.length - 1 - tail]) tail += 1;
  const left = from.slice(head, from.length - tail);
  const right = to.slice(head, to.length - tail);
  const middle = [];
  // Longest common subsequence. Past this size the whole middle counts as replaced.
  if (left.length * right.length > 16_000_000) middle.push(...left.map((line) => ["-", line]), ...right.map((line) => ["+", line]));
  else {
    const width = right.length + 1;
    const table = new Uint32Array((left.length + 1) * width);
    for (let i = left.length - 1; i >= 0; i -= 1) for (let j = right.length - 1; j >= 0; j -= 1) table[i * width + j] = left[i] === right[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    let i = 0;
    let j = 0;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length && left[i] === right[j]) middle.push([" ", left[i++]]), j += 1;
      else if (j >= right.length || (i < left.length && table[(i + 1) * width + j] >= table[i * width + j + 1])) middle.push(["-", left[i++]]);
      else middle.push(["+", right[j++]]);
    }
  }
  return [...from.slice(0, head).map((line) => [" ", line]), ...middle, ...from.slice(from.length - tail).map((line) => [" ", line])];
}

// A unified diff with three lines of context, from the installed text to the registry's.
function unifiedDiff(current, next, fromLabel, toLabel) {
  const lines = (text) => (text.endsWith("\n") ? text.slice(0, -1) : text).split(/\r?\n/);
  const changes = lineChanges(lines(current), lines(next));
  const output = [`--- ${fromLabel}`, `+++ ${toLabel}`];
  let added = 0;
  let removed = 0;
  let index = 0;
  let fromLine = 1;
  let toLine = 1;
  const step = ([sign]) => {
    if (sign !== "+") fromLine += 1;
    if (sign !== "-") toLine += 1;
  };
  while (index < changes.length) {
    if (changes[index][0] === " ") {
      step(changes[index++]);
      continue;
    }
    const lead = Math.min(3, index);
    let end = index;
    for (let look = index; look < changes.length && look - end <= 6; look += 1) if (changes[look][0] !== " ") end = look;
    const stop = Math.min(changes.length, end + 4);
    const hunk = changes.slice(index - lead, stop);
    const count = (skip) => hunk.filter(([sign]) => sign !== skip).length;
    output.push(`@@ -${fromLine - lead},${count("+")} +${toLine - lead},${count("-")} @@`);
    for (const [sign, line] of hunk) output.push(`${sign}${line}`);
    for (let at = index; at < stop; at += 1) {
      if (changes[at][0] === "+") added += 1;
      else if (changes[at][0] === "-") removed += 1;
      step(changes[at]);
    }
    index = stop;
  }
  // Only the end of the file differs, or the line endings.
  if (!added && !removed) output.push(current.replace(/\r\n/g, "\n") === next.replace(/\r\n/g, "\n") ? "(only the line endings differ)" : "(only the newline at the end of the file differs)");
  return { patch: `${output.join("\n")}\n`, added, removed };
}

const DIFF_LOCAL = {
  edited: "edited in this project",
  outdated: "not edited here; the registry has a newer version",
  unknown: "no install record, so an edit cannot be told from an older version",
};

async function commandDiff(names, options) {
  if (!names.length) fail("Diff requires at least one item name.");
  const { config, registryData } = await loadContext(options);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: names });
  const recorded = recordedSourceHashes(await readTrackingOrEmpty(options.cwd));
  const result = [];
  for (const [destination, file] of plan.files) {
    const relative = path.relative(options.cwd, destination).replace(/\\/g, "/");
    if (!existsSync(destination)) {
      result.push({ path: relative, status: "missing", item: file.item });
      continue;
    }
    const current = await readFile(destination, "utf8");
    const state = fileState(options.cwd, destination, current, file, recorded);
    if (state === "same") continue;
    result.push({ path: relative, status: "modified", item: file.item, local: state, ...unifiedDiff(current, file.content, `${relative} (installed)`, `${file.source} (registry)`) });
  }
  const older = olderRelease(registryData.source);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else if (!result.length) console.log(older ? `Installed source matches Virtari ${older.release}, not the current release.` : "Installed source matches the registry.");
  else {
    const modified = result.filter((entry) => entry.status === "modified");
    for (const entry of result) console.log(entry.status === "missing" ? `missing   ${entry.path}  (add would create it)` : `modified  ${entry.path}  (+${entry.added} -${entry.removed}; ${DIFF_LOCAL[entry.local]})`);
    if (!options.summary && modified.length) {
      console.log("\nLines with - are in this project, lines with + are in the registry. \"virtari add --overwrite\" applies them.");
      for (const entry of modified) console.log(`\n${entry.patch.trimEnd()}`);
    }
  }
  printOlderRelease(registryData.source);
}

async function scanForInternalImports(directory) {
  if (!existsSync(directory)) return [];
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await scanForInternalImports(absolute));
    else if (entry.isFile() && /\.(?:tsx?|jsx?|css)$/.test(entry.name)) {
      const content = await readFile(absolute, "utf8");
      if (/(?:from\s*|import\s*|require\(\s*)["']@virtari-packages\/|@import\s+["']@virtari-packages\//.test(content)) found.push(absolute);
    }
  }
  return found;
}

async function commandDoctor(options) {
  const config = await readConfig(options.cwd);
  const target = path.resolve(options.cwd, config.target);
  const issues = [];
  if (!existsSync(target)) issues.push(`Missing source directory: ${config.target}`);
  const leakedImports = await scanForInternalImports(target);
  for (const file of leakedImports) issues.push(`Package import remains: ${path.relative(options.cwd, file)}`);
  if (!existsSync(path.join(options.cwd, TRACKING_PATH))) issues.push(`Missing ${TRACKING_PATH}; run virtari add again to restore update metadata.`);
  if (config.skills?.install !== false) {
    const skillsDirectory = config.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY;
    if (!existsSync(path.join(options.cwd, skillsDirectory, "virtari-design-system", "SKILL.md"))) issues.push(`Missing Virtari AI skills; run virtari skills add.`);
    const agentContractPath = path.join(options.cwd, AGENT_CONTRACT_PATH);
    if (!existsSync(agentContractPath) || !((await readFile(agentContractPath, "utf8")).includes(AGENT_CONTRACT_START))) issues.push(`Missing Virtari instructions in ${AGENT_CONTRACT_PATH}; run virtari skills add.`);
  }
  const result = { ok: issues.length === 0, target: config.target, issues };
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else if (result.ok) console.log(`Virtari source is healthy at ${config.target}.`);
  else for (const issue of issues) console.log(`issue  ${issue}`);
  printOlderRelease(config.registry);
  if (!result.ok) process.exitCode = 1;
}

async function main() {
  if (process.argv[2] === "check") {
    const { runCli } = await import("./check.mjs");
    return runCli(process.argv.slice(3));
  }
  const { positional, options } = parseArguments(process.argv.slice(2));
  if (options.version) {
    console.log(CLI_MANIFEST.version);
    return;
  }
  const [command, ...names] = positional;
  if (options.help || !command) return printHelp();
  if (command === "init") return commandInit(options);
  if (command === "add") return commandAdd(names, options);
  if (command === "list") return commandList(options);
  if (command === "diff") return commandDiff(names, options);
  if (command === "doctor") return commandDoctor(options);
  if (command === "skills") {
    const [action, ...skillNames] = names;
    return commandSkills(action, skillNames, options);
  }
  fail(`Unknown command: ${command}`);
}

main().catch((error) => {
  console.error(error.isUserError ? error.message : error.stack ?? error.message);
  process.exitCode = 1;
});
