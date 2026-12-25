#!/usr/bin/env node
/*
 * Measures what a Virtari Native app ships: a production Metro bundle of each
 * entry in apps/example/measure, minified, with the bytes of every module added
 * up by package. Metro does not remove unused exports, so this is what an import costs.
 *
 *   node scripts/measure-bundle.mjs                      every entry, ios
 *   node scripts/measure-bundle.mjs typical --platform android
 *   node scripts/measure-bundle.mjs --json out.json      also write the numbers
 *   --top 25                                             rows per entry
 *   node scripts/measure-bundle.mjs --each               what importing each package adds to the minimal app
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const native = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = path.join(native, "apps/example");
const args = process.argv.slice(2);
const option = (name, fallback) => { const at = args.indexOf(name); return at < 0 ? fallback : args.splice(at, 2)[1]; };
const platforms = option("--platform", "ios").split(",");
const jsonOut = option("--json", null), top = Number(option("--top", "25"));
const each = args.includes("--each") && args.splice(args.indexOf("--each"), 1).length > 0;
const all = readdirSync(path.join(app, "measure")).filter((file) => file.endsWith(".tsx") && !file.startsWith("each-")).map((file) => file.slice(0, -4)).sort();
const entries = args.length ? args : all;

/** The package a module belongs to: a Virtari package, an npm package, or the app. */
function owner(source) {
  const file = source.split(path.sep).join("/");
  const own = file.match(/\/packages\/(native-[^/]+)\//);
  if (own) return `@virtari-packages/${own[1]}`;
  const at = file.lastIndexOf("/node_modules/");
  if (at >= 0) { const parts = file.slice(at + 14).split("/"); return parts.slice(0, parts[0].startsWith("@") ? 2 : 1).join("/"); }
  return file.startsWith("__") ? "(metro runtime)" : "(app)";
}

function measure(entry, platform) {
  const out = mkdtempSync(path.join(tmpdir(), "virtari-bundle-"));
  const bundle = path.join(out, "bundle.js"), map = path.join(out, "bundle.map");
  execFileSync("npx", ["expo", "export:embed", "--entry-file", `measure/${entry}.tsx`, "--platform", platform, "--dev", "false", "--minify", "true", "--bundle-output", bundle, "--sourcemap-output", map], { cwd: app, stdio: ["ignore", "ignore", "inherit"] });
  const lines = readFileSync(bundle, "utf8").split("\n");
  const { sections } = JSON.parse(readFileSync(map, "utf8"));
  const packages = new Map(), modules = [];
  sections.forEach((section, index) => {
    const end = sections[index + 1]?.offset.line ?? lines.length;
    let bytes = 0;
    for (let line = section.offset.line; line < end; line++) bytes += Buffer.byteLength(lines[line] ?? "") + 1;
    const source = section.map.sources?.[0] ?? "__unknown__";
    const name = owner(source);
    packages.set(name, (packages.get(name) ?? 0) + bytes);
    modules.push({ file: path.relative(native, source), bytes });
  });
  return { entry, platform, bytes: Buffer.byteLength(lines.join("\n")), modules: sections.length, packages: Object.fromEntries([...packages].sort((a, b) => b[1] - a[1])), files: modules.sort((a, b) => b.bytes - a.bytes) };
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1).padStart(8)} kB`;

/* One package at a time, on top of the minimal app: everything its index pulls in, used or not. */
if (each) {
  const ids = readdirSync(path.join(native, "packages")).filter((id) => existsSync(path.join(native, "packages", id, "src/index.ts"))).filter((id) => !args.length || args.includes(id)).sort();
  const rows = [];
  for (const platform of platforms) {
    const floor = measure("minimal", platform);
    for (const id of ids) {
      const entry = `each-${id}`, file = path.join(app, "measure", `${entry}.tsx`);
      writeFileSync(file, `${readFileSync(path.join(app, "measure/minimal.tsx"), "utf8")}\nimport * as added from "@virtari-packages/${id}";\nglobalThis.__added = added;\n`);
      try {
        const result = measure(entry, platform);
        const extra = Object.entries(result.packages).map(([name, bytes]) => [name, bytes - (floor.packages[name] ?? 0)]).filter(([, bytes]) => bytes > 512).sort((a, b) => b[1] - a[1]);
        rows.push({ id, platform, added: result.bytes - floor.bytes, own: result.packages[`@virtari-packages/${id}`] ?? 0, from: Object.fromEntries(extra) });
      } catch { console.error(`${id} did not bundle on ${platform}`); }
      finally { rmSync(file, { force: true }); }
    }
  }
  rows.sort((a, b) => b.added - a.added);
  for (const row of rows) console.log(`${kb(row.added)}  ${row.id} (${row.platform}): own ${kb(row.own).trim()}; ${Object.entries(row.from).filter(([name]) => name !== `@virtari-packages/${row.id}`).slice(0, 6).map(([name, bytes]) => `${name.replace("@virtari-packages/", "")} ${(bytes / 1024).toFixed(0)}`).join(", ")}`);
  if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify(rows, null, 1)}\n`);
  process.exit(0);
}

const results = [];
for (const platform of platforms) for (const entry of entries) {
  const result = measure(entry, platform);
  results.push(result);
  const virtari = Object.entries(result.packages).filter(([name]) => name.startsWith("@virtari-packages/"));
  console.log(`\n${entry} (${platform}): ${kb(result.bytes).trim()} minified in ${result.modules} modules, Virtari ${kb(virtari.reduce((sum, [, bytes]) => sum + bytes, 0)).trim()}`);
  for (const [name, bytes] of Object.entries(result.packages).slice(0, top)) console.log(`${kb(bytes)}  ${name}`);
}
if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify(results, null, 1)}\n`);
