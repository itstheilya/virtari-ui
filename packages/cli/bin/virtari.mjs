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
  virtari diff <item...> [--json]
  virtari doctor [--json]
  virtari check [path...] [--inventory <dir>] [--ignore <path>] [--no-allow] [--rules] [--json]
  virtari skills list [--area <area>] [--json]
  virtari skills add [skill...] [--area <area>] [--skills-dir .agents/skills] [--overwrite] [--dry-run]
  virtari skills sync [skill...] [--area <area>] [--skills-dir .agents/skills] [--dry-run]

Surface modes are tonal (the default, always installed), bordered, elevated,
glass and liquid-glass. Each is installed on its own: name one with --surface,
or add it later with virtari add surface-<mode>.

Skills follow what the project uses. Init and skills add install the start,
task and foundation skills of the project's areas (React and the design file,
and React Native when package.json depends on react-native or expo) and one
skill for each installed item. Add brings the skill of each item it installs.
Name a skill, or an area with --area (react, react-native, design-file or
all), to install exactly that. Skills sync refreshes the installed skills.

Init installs portable AI skills and a project contract by default. Every
installed component remains ordinary source code. Use --dry-run to preview
changes and diff before updating edited components. Check fails on values
and patterns that break the Virtari design rules; run it after every UI change.`);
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
- Never position application content with \`absolute\` or \`fixed\` (the \`vds-u-absolute\` and \`vds-u-fixed\` utilities included), a negative margin or a \`translate\` nudge, and never give a text container a fixed height. Lay siblings out with Stack, Cluster, Row or Grid and a gap. This is what prevents overlapping components.
- Never use \`left\`/\`right\` properties, \`!important\` or \`outline: none\`. Every control has an accessible name.
- Never add a \`virtari-allow\` exception to make the check pass. Ask the person first.

After every UI change run \`npx virtari check\` and fix every finding before reporting the work as done. Then look at the result at 375, 768 and 1280px, in light and dark, and in RTL: nothing may overlap, clip or scroll sideways. If you cannot render the page, say so and list what was not looked at.

Import components from the local target in \`virtari.json\` (for example \`${example}\`), never from \`@virtari-packages/*\`. Import \`<target>/styles/index.css\` once at the application entry, and \`<target>/styles/utilities/index.css\` as well when \`vds-u-*\` classes are used.
${AGENT_CONTRACT_END}`;
}

async function writeAgentContract(cwd, skillsDirectory, dryRun, target) {
  const destination = path.join(cwd, AGENT_CONTRACT_PATH);
  const block = agentContract(skillsDirectory, target);
  if (!existsSync(destination)) {
    if (!dryRun) await atomicWrite(destination, `${block}\n`);
    return true;
  }
  const current = await readFile(destination, "utf8");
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

// conflict says what happens to an installed skill file that differs from this
// release: "fail" stops before anything is written, "overwrite" replaces it and
// "keep" leaves it alone.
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
  for (const name of requested) {
    const sourceRoot = path.join(SKILLS_ROOT, name);
    const bundled = await listFilesRecursive(sourceRoot);
    for (const relative of bundled) {
      const source = path.join(sourceRoot, relative);
      const destination = path.join(targetRoot, name, relative);
      const content = await readFile(source, "utf8");
      if (!existsSync(destination)) changed.push([destination, content]);
      else if (await readFile(destination, "utf8") === content) unchanged.push(destination);
      else if (conflict === "overwrite") changed.push([destination, content]);
      else conflicts.push(path.relative(cwd, destination));
    }
    // Earlier releases copied every shared document into each skill. A copy that
    // this release keeps in the owning skill instead is removed on a refresh.
    if (prune) for (const owner of index.get(name)?.requires ?? []) {
      const ownerReferences = path.join(SKILLS_ROOT, owner, "references");
      if (!existsSync(ownerReferences)) continue;
      for (const entry of await readdir(ownerReferences, { withFileTypes: true })) {
        const relative = path.join("references", entry.name);
        if (entry.isFile() && !bundled.includes(relative) && existsSync(path.join(targetRoot, name, relative))) superseded.push(path.join(targetRoot, name, relative));
      }
    }
  }
  if (conflicts.length && conflict === "fail") fail(`Edited skill files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\nRun "virtari skills sync" to refresh installed skills, or pass --overwrite after reviewing local changes.`);
  if (!dryRun) {
    for (const [destination, content] of changed) await atomicWrite(destination, content);
    for (const file of superseded) await rm(file, { force: true });
  }
  if (contract) {
    await writeAgentContract(cwd, relativeRoot, dryRun, config?.target);
    await writeClaudePointer(cwd, dryRun);
  }
  return { skills: requested, written: changed.length, unchanged: unchanged.length, kept: conflicts.length, removed: superseded.length, directory: relativeRoot };
}

function reportSkills(result, dryRun, purpose = "") {
  console.log(`${dryRun ? "Would install" : "Installed"} ${result.skills.length} AI skills${purpose} in ${result.directory} (${result.written} files, ${result.unchanged} unchanged).`);
  if (result.kept) console.log(`${result.kept} skill files differ from this release and were left as they are. Run "virtari skills sync" to refresh them.`);
  if (result.removed) console.log(`${dryRun ? "Would remove" : "Removed"} ${result.removed} copies of shared documents that the owning skill now holds once.`);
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

const SURFACE_MODES = ["tonal", "bordered", "elevated", "glass", "liquid-glass"];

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

async function installPlan({ cwd, registryData, config, plan, overwrite, dryRun, install }) {
  const conflicts = [];
  const changed = [];
  const unchanged = [];
  for (const [destination, file] of plan.files) {
    if (!existsSync(destination)) {
      changed.push([destination, file]);
      continue;
    }
    const current = await readFile(destination, "utf8");
    if (current === file.content) unchanged.push(destination);
    else if (overwrite || file.managed) changed.push([destination, file]);
    else conflicts.push(path.relative(cwd, destination));
  }
  if (conflicts.length) fail(`Edited files would be overwritten:\n${conflicts.map((file) => `  ${file}`).join("\n")}\nRun \"virtari diff\" first, then pass --overwrite only if intended.`);

  if (!dryRun) {
    for (const [destination, file] of changed) await atomicWrite(destination, file.content);
  }
  const addedDependencies = await mergeDependencies(cwd, plan.dependencies, dryRun);
  if (!dryRun) {
    const tracking = await readTracking(cwd);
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
    if (native) console.log(`Turn on ${mode} with <VirtariProvider surfaceStyle={${exported}}>, after import { ${exported} } from "${(config?.target ?? SOURCE_PREFIX).replace(/\/$/, "")}/surfaces/${mode}".`);
    else console.log(`Turn on ${mode} with data-surface-style="${mode}" on the <html> element.`);
  }
}

async function commandInit(options) {
  const surfaces = surfaceItems(options.surface);
  checkSkillArea(options.area);
  if (!existsSync(path.join(options.cwd, "package.json"))) fail(`No package.json found in ${options.cwd}.`);
  const configPath = path.join(options.cwd, CONFIG_NAME);
  let config = await readConfig(options.cwd, false);
  if (!config) {
    const declaredTarget = options.target ?? SOURCE_PREFIX;
    const resolvedTarget = safeProjectDirectory(options.cwd, declaredTarget, "--target");
    if (resolvedTarget === options.cwd || declaredTarget.includes("\\") || declaredTarget.split("/").some((part) => part === ".git" || part === "node_modules")) fail("--target must be a dedicated source directory inside the project.");
    config = {
      $schema: `https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v${CLI_MANIFEST.version}/virtari.schema.json`,
      target: options.target ?? SOURCE_PREFIX,
      registry: options.registry ?? DEFAULT_REGISTRY,
      install: true,
      skills: {
        directory: options.skillsDir ?? DEFAULT_SKILLS_DIRECTORY,
        install: options.skills,
      },
    };
    if (!options.dryRun) await atomicWrite(configPath, `${JSON.stringify(config, null, 2)}\n`);
  } else {
    const nextSkills = {
      directory: options.skillsDir ?? config.skills?.directory ?? DEFAULT_SKILLS_DIRECTORY,
      install: config.skills?.install ?? options.skills,
    };
    if (options.skillsDir) nextSkills.directory = options.skillsDir;
    if (!config.skills || config.skills.directory !== nextSkills.directory || config.skills.install !== nextSkills.install) {
      config.skills = nextSkills;
      if (!options.dryRun) await atomicWrite(configPath, `${JSON.stringify(config, null, 2)}\n`);
    }
  }
  const registryData = await readJson(options.registry ?? config.registry ?? DEFAULT_REGISTRY, options.cwd);
  validateRegistry(registryData.value);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: ["virtari-base", ...surfaces] });
  const result = await installPlan({ cwd: options.cwd, registryData, config, plan, overwrite: options.overwrite, dryRun: options.dryRun, install: options.install && config.install !== false });
  console.log(`Initialized Virtari in ${path.relative(process.cwd(), options.cwd) || "."} (${result.written} files).`);
  if (!options.dryRun) printSurfaceHelp(surfaces, registryData.value, config);
  if (options.skills && config.skills?.install !== false) await installItemSkills({ cwd: options.cwd, config, registryData, items: result.items, base: true, options });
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
    conflict: action === "sync" || options.overwrite ? "overwrite" : "fail",
    dryRun: options.dryRun,
    prune: action === "sync",
  });
  reportSkills(result, options.dryRun);
}

async function commandDiff(names, options) {
  if (!names.length) fail("Diff requires at least one item name.");
  const { config, registryData } = await loadContext(options);
  const plan = await createPlan({ cwd: options.cwd, registryData, config, itemNames: names });
  const result = [];
  for (const [destination, file] of plan.files) {
    const relative = path.relative(options.cwd, destination).replace(/\\/g, "/");
    if (!existsSync(destination)) result.push({ path: relative, status: "missing", item: file.item });
    else if (await readFile(destination, "utf8") !== file.content) result.push({ path: relative, status: "modified", item: file.item });
  }
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else if (!result.length) console.log("Installed source matches the registry.");
  else for (const entry of result) console.log(`${entry.status.padEnd(9)} ${entry.path}`);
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
