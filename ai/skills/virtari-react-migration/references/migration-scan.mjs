#!/usr/bin/env node
// Reads a project and prints what a move to the current Virtari affects. It writes nothing.
// Usage: node migration-scan.mjs [project directory] [--json]
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const root = path.resolve(args.find((value) => !value.startsWith("--")) ?? ".");
const slash = (value) => value.split(path.sep).join("/");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const readJson = (relative) => (existsSync(path.join(root, relative)) ? JSON.parse(read(relative)) : null);

if (!existsSync(path.join(root, "package.json"))) {
  console.error(`No package.json in ${root}.`);
  process.exit(2);
}

const config = readJson("virtari.json");
const manifest = readJson("package.json");
const target = slash(path.normalize(config?.target ?? "src/virtari")).replace(/\/$/, "");
const skills = slash(path.normalize(config?.skills?.directory ?? ".agents/skills")).replace(/\/$/, "");
const tracking = readJson(".virtari/installed.json");
const dependencies = { ...manifest.dependencies, ...manifest.devDependencies };
const packages = Object.keys(dependencies).filter((name) => /^@virtari(-packages)?\//.test(name)).sort();

// virtari-all would install the new collections too, so it is not repeated.
const items = Object.keys(tracking?.items ?? {}).filter((name) => name !== "virtari-all").sort();
const hash = (content) => createHash("sha256").update(content).digest("hex");
const edited = [];
const lineEndings = [];
const missing = [];
const seen = new Set();
for (const item of Object.values(tracking?.items ?? {})) {
  for (const file of item.files ?? []) {
    if (seen.has(file.path)) continue;
    seen.add(file.path);
    if (!existsSync(path.join(root, file.path))) missing.push(file.path);
    else {
      const content = read(file.path);
      if (hash(content) === file.hash) continue;
      (hash(content.replace(/\r\n/g, "\n")) === file.hash ? lineEndings : edited).push(file.path);
    }
  }
}

const IGNORED = new Set(["node_modules", "dist", "build", "out", "coverage"]);
const files = [];
(function walk(directory) {
  for (const entry of readdirSync(path.join(root, directory), { withFileTypes: true })) {
    const relative = slash(path.join(directory, entry.name));
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && !IGNORED.has(entry.name) && relative !== target && relative !== skills) walk(relative);
    } else if (/\.(?:[cm]?[jt]sx?|css|scss|html|mdx|vue|svelte|astro)$/.test(entry.name)) files.push(relative);
  }
})("");

const REMOVED_KEYFRAMES = /\b(?:vds-(?:bottom-nav-pill-open|check-bounce-in|dialog-(?:bounce|fade|scale|slide|zoom)-(?:in|out)[a-z-]*|indeterminate-slide-in|nav-enter|radio-dot-spring|time-picker-in|toast-(?:enter|exit|icon|swipe-out)-[a-z-]+|tooltip-(?:in|out)[a-z-]*)|ni-step-(?:up|down)-press)\b/g;
const RULES = [
  ["old-font", "Virtari no longer loads Inter and never loaded JetBrains Mono; use --vds-font-sans and --vds-font-mono, or load the font", /\bfont(?:-family|Family)?\s*:[^;}\n]*?["'](?:Inter|JetBrains Mono)["']/g],
  ["package-import", "imports a Virtari package; see from-packages.md", /["']@virtari(?:-packages)?\/[^"']+["']/g],
  ["removed-keyframe", "uses a keyframe that no longer exists", REMOVED_KEYFRAMES],
  ["removed-variable", "sets a private variable that no longer exists", /--(?:tabs-indicator-transition-(?:duration|ease)|tooltip-x-inline|vds-drawer-open-ease)\b/g],
  ["radix-name", "uses a name from before the Virtari primitives", /(?:data-|--)radix-[a-z-]+/g],
  ["chart-color", "check that this chart color carries no meaning; 2 to 8 changed", /--vds-color-chart-[2-8]\b/g],
  ["accent-step", "accent step 9 and 10 are bright lime now; use a role", /--vds-color-accent-(?:9|10)\b(?!\s*:)/g],
  ["accent-override", "a brand with its own accent also sets --vds-color-on-accent", /--vds-color-accent-9\s*:/g],
  ["layer-order", "popover and dropdown share layer 1500 now", /--vds-z-(?:popover|dropdown)\b/g],
  ["liquid-glass-import", "liquid glass helpers moved to surfaces/liquid-glass/effect", /import[^;]*\b(?:enableLiquidGlass|useLiquidGlass)\b[^;]*utils["']/g],
];
const ACCENT_FILL = /background(?:-color|Color)?["']?\s*:[^;,}]*--vds-color-accent(?!-(?:[1-8]|1[12]|subtle|muted)\b)[a-z0-9-]*/;
const INK = /(?:^|[;{,\s"'])color["']?\s*:\s*([^;,}]+(?:\([^)]*\))?)/;
const findings = [];
const modes = new Map();
const lineAt = (text, index) => text.slice(0, index).split("\n").length;
for (const file of files) {
  const text = read(file);
  const add = (id, note, index, match) => findings.push({ id, file, line: lineAt(text, index), match: match.trim().replace(/\s+/g, " ").slice(0, 90), note });
  for (const [id, note, pattern] of RULES) {
    if (id === "accent-override" && /--vds-color-on-accent\s*:/.test(text)) continue;
    for (const match of text.matchAll(pattern)) add(id, note, match.index, match[0]);
  }
  for (const match of text.matchAll(/\{[^{}]*\}/g)) {
    if (!ACCENT_FILL.test(match[0])) continue;
    const ink = match[0].match(INK)?.[1];
    if (ink && !ink.includes("on-accent")) add("accent-ink", "text on a solid accent needs --vds-color-on-accent, which is dark now", match.index + match[0].search(INK), `color: ${ink}`);
  }
  if (/\.(?:css|scss)$/.test(file)) for (const match of text.matchAll(/\.vds-(?!u-)[a-z][\w-]*/g)) add("reach-in", "selects inside a component; its markup may have changed", match.index, match[0]);
  for (const match of text.matchAll(/(?:data-surface-style|surfaceStyle)\b[^\n]{0,80}/g)) {
    for (const [, mode] of match[0].matchAll(/["'`](tonal|bordered|elevated|glass|liquid-glass)["'`]/g)) if (!modes.has(mode)) modes.set(mode, `${file}:${lineAt(text, match.index)}`);
  }
}

const source = Boolean(config);
const packaged = packages.length > 0 || findings.some((finding) => finding.id === "package-import");
const surfaces = [...modes.keys()].filter((mode) => mode !== "tonal").sort();
const uninstalled = source ? surfaces.filter((mode) => !existsSync(path.join(root, target, "surfaces", mode))) : surfaces;
const itemFor = (name) => {
  const bare = name.split("/")[1];
  if (bare === "tokens" || bare === "core") return "virtari-base";
  return bare.startsWith("react-") ? bare.slice(6) : /^surface-/.test(bare) ? bare : `virtari-${bare}`;
};
const report = {
  install: source && packaged ? "both" : source ? "source" : packaged ? "package" : "none",
  registry: config?.registry ?? null,
  release: config?.registry?.match(/cli-v([\d.]+\d)/)?.[1] ?? null,
  target: source ? target : null,
  recorded: Boolean(tracking),
  items,
  packages: packages.map((name) => ({ name, range: dependencies[name], item: itemFor(name) })),
  edited, lineEndings, missing,
  surfaces: [...modes].map(([mode, where]) => ({ mode, where, installed: mode === "tonal" || !uninstalled.includes(mode) })),
  findings,
};

if (json) console.log(JSON.stringify(report, null, 2));
else {
  const list = (title, values) => values.length && console.log(`\n${title} (${values.length})\n${values.map((value) => `  ${value}`).join("\n")}`);
  console.log(`Install: ${report.install}${source ? `, in ${target}` : ""}`);
  if (source) console.log(`Registry: ${report.registry ?? "the default of the CLI that runs"}${report.release ? ` (release ${report.release})` : ""}`);
  if (source && !tracking) console.log("There is no .virtari/installed.json, so edited files cannot be told from old ones. Use virtari diff against the old release.");
  list("Packages, with the item that replaces each", report.packages.map(({ name, range, item }) => `${name} ${range}  ->  ${item}`));
  list("Edited files: save these edits first", edited);
  list("Files where only the line endings differ", lineEndings);
  list("Recorded files that are gone", missing);
  list("Surface modes in use", report.surfaces.map(({ mode, where, installed }) => `${mode}  ${where}${installed ? "" : "  NOT INSTALLED"}`));
  for (const id of new Set(findings.map((finding) => finding.id))) {
    const group = findings.filter((finding) => finding.id === id);
    list(`${id}: ${group[0].note}`, group.map(({ file, line, match }) => `${file}:${line}  ${match}`));
  }
  if (!findings.length) console.log("\nNo application line needs attention.");
  const names = source ? items : [...new Set(report.packages.map(({ item }) => item))];
  if (names.length) console.log(`\nItems for "virtari add":\n${names.join(" ")}`);
  if (uninstalled.length) console.log(`\nModes for "virtari init": --surface ${uninstalled.join(",")}`);
}
