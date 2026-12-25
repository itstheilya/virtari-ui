import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const budgetPath = path.join(root, "scripts", "weight-budget.json");
const flags = new Set(process.argv.slice(2));
const asJson = flags.has("--json");
const check = flags.has("--check");
const updateBudget = flags.has("--update-budget");
const sourceOnly = flags.has("--source-only");
const detail = flags.has("--detail");
const known = new Set(["--json", "--check", "--update-budget", "--source-only", "--detail"]);
for (const flag of flags) {
  if (!known.has(flag)) {
    console.error(`Unknown option ${flag}. Use --json, --check, --update-budget, --source-only or --detail.`);
    process.exit(2);
  }
}

const bundleSet = ["virtari-base", "button", "input", "select", "dialog", "data-table", "date-picker", "phone-input", "editor", "charts"];
const sourceHeadroom = 1.03;
const bundleHeadroom = 1.05;
const minimumHeadroom = 1024;

const registry = JSON.parse(await readFile(path.join(root, "registry.json"), "utf8"));
const items = new Map(registry.items.map((item) => [item.name, item]));
const dependencyItem = (address) => address.split("#")[0].split("/").at(-1);

const ownBytes = new Map();
for (const item of registry.items) {
  let total = 0;
  for (const file of item.files ?? []) total += (await stat(path.join(root, file.path))).size;
  ownBytes.set(item.name, total);
}

function closure(name, seen = new Set()) {
  if (seen.has(name)) return seen;
  const item = items.get(name);
  if (!item) throw new Error(`Unknown registry item ${name}`);
  seen.add(name);
  for (const address of item.registryDependencies ?? []) closure(dependencyItem(address), seen);
  return seen;
}

function sourceRow(name) {
  const names = [...closure(name)];
  const npm = new Set();
  for (const each of names) for (const dependency of items.get(each).dependencies ?? []) npm.add(dependency);
  return {
    name,
    ownBytes: ownBytes.get(name),
    sourceBytes: names.reduce((sum, each) => sum + ownBytes.get(each), 0),
    items: names.length,
    npm: [...npm].sort(),
  };
}

function packageDirectory(name) {
  if (name.startsWith("primitive-")) return "primitives";
  if (name.startsWith("surface-")) return name;
  if (name.startsWith("virtari-")) return name.slice(8);
  return `react-${name}`;
}

function loadEsbuild() {
  const require = createRequire(path.join(root, "package.json"));
  try {
    return require("esbuild");
  } catch {
    return createRequire(require.resolve("tsup"))("esbuild");
  }
}

async function bundle(esbuild, name, workspace) {
  const app = path.join(workspace, name);
  const owner = new Map();
  for (const each of closure(name)) {
    for (const file of items.get(each).files ?? []) {
      const target = path.join(app, file.target.slice(2));
      await mkdir(path.dirname(target), { recursive: true });
      await cp(path.join(root, file.path), target);
      owner.set(target, each);
    }
  }
  const item = items.get(name);
  const lines = ['import "./src/virtari/styles/index.css";'];
  if (item.type === "registry:ui") lines.push(`export * from "./src/virtari/components/${name}";`);
  const entry = path.join(app, "entry.ts");
  await writeFile(entry, `${lines.join("\n")}\n`);
  const outdir = path.join(app, "out");
  const result = await esbuild.build({
    entryPoints: [entry],
    outdir,
    bundle: true,
    splitting: true,
    format: "esm",
    minify: true,
    metafile: true,
    target: "es2022",
    jsx: "automatic",
    logLevel: "silent",
    define: { "process.env.NODE_ENV": '"production"' },
    external: ["react", "react-dom", "react/*", "react-dom/*"],
    loader: { ".svg": "dataurl", ".woff2": "empty", ".woff": "empty", ".ttf": "empty" },
    plugins: [{
      name: "package-dependencies",
      setup(build) {
        build.onResolve({ filter: /^[^./]/ }, async (args) => {
          if (args.pluginData?.skip || /^(?:react|react-dom)(?:\/|$)/.test(args.path)) return null;
          const from = owner.get(args.importer);
          if (!from) return null;
          return build.resolve(args.path, {
            kind: args.kind,
            resolveDir: path.join(root, "packages", packageDirectory(from)),
            pluginData: { skip: true },
          });
        });
      },
    }],
  });
  const outputs = result.metafile.outputs;
  const entryKey = Object.keys(outputs).find((file) => outputs[file].entryPoint && file.endsWith(".js"));
  const initial = new Set();
  const visit = (file) => {
    if (initial.has(file)) return;
    initial.add(file);
    for (const imported of outputs[file].imports ?? []) {
      if (imported.kind === "import-statement" && outputs[imported.path]) visit(imported.path);
    }
    if (outputs[file].cssBundle) initial.add(outputs[file].cssBundle);
  };
  visit(entryKey);
  const sizes = { js: 0, jsGzip: 0, css: 0, cssGzip: 0, lazyJs: 0, lazyJsGzip: 0, lazyChunks: 0 };
  for (const file of Object.keys(outputs)) {
    const content = await readFile(path.resolve(process.cwd(), file));
    const gzip = gzipSync(content, { level: 9 }).length;
    if (file.endsWith(".css")) {
      sizes.css += content.length;
      sizes.cssGzip += gzip;
    } else if (initial.has(file)) {
      sizes.js += content.length;
      sizes.jsGzip += gzip;
    } else {
      sizes.lazyJs += content.length;
      sizes.lazyJsGzip += gzip;
      sizes.lazyChunks += 1;
    }
  }
  const contributors = new Map();
  for (const [file, output] of Object.entries(outputs)) {
    if (!file.endsWith(".js")) continue;
    const scope = initial.has(file) ? "initial" : "lazy";
    for (const [input, { bytesInOutput }] of Object.entries(output.inputs)) {
      const absolute = path.resolve(process.cwd(), input);
      const modules = absolute.split(`${path.sep}node_modules${path.sep}`);
      const label = modules.length > 1
        ? modules.at(-1).split(path.sep).slice(0, modules.at(-1).startsWith("@") ? 2 : 1).join("/")
        : owner.get(absolute) ? `(virtari) ${owner.get(absolute)}` : "(entry)";
      const id = `${scope} ${label}`;
      contributors.set(id, (contributors.get(id) ?? 0) + bytesInOutput);
    }
  }
  const top = [...contributors].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([from, bytes]) => ({ from, bytes }));
  return { name, ...sizes, ...(detail ? { top } : {}) };
}

const source = registry.items.map((item) => sourceRow(item.name)).sort((a, b) => b.sourceBytes - a.sourceBytes || a.name.localeCompare(b.name));
const bundles = [];
if (!sourceOnly) {
  const esbuild = loadEsbuild();
  const workspace = await mkdtemp(path.join(os.tmpdir(), "virtari-weight-"));
  try {
    for (const name of bundleSet) bundles.push(await bundle(esbuild, name, workspace));
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
}

const report = { source, bundles };

function ceilTo(value, headroom) {
  return Math.ceil(Math.max(value * headroom, value + minimumHeadroom) / 256) * 256;
}

if (updateBudget) {
  if (sourceOnly) throw new Error("--update-budget needs the bundles; remove --source-only.");
  const budget = {
    description: "Upper limits for scripts/measure-weight.mjs --check. Regenerate with --update-budget after an intended change, and say why in the change.",
    sourceBytes: Object.fromEntries(source.map((row) => [row.name, ceilTo(row.sourceBytes, sourceHeadroom)]).sort(([a], [b]) => a.localeCompare(b))),
    bundles: Object.fromEntries(bundles.map((row) => [row.name, {
      jsGzip: ceilTo(row.jsGzip, bundleHeadroom),
      cssGzip: ceilTo(row.cssGzip, bundleHeadroom),
    }])),
  };
  await writeFile(budgetPath, `${JSON.stringify(budget, null, 2)}\n`);
}

const failures = [];
if (check) {
  if (!existsSync(budgetPath)) throw new Error(`Missing ${path.relative(root, budgetPath)}; run with --update-budget.`);
  const budget = JSON.parse(await readFile(budgetPath, "utf8"));
  for (const row of source) {
    const limit = budget.sourceBytes?.[row.name];
    if (limit === undefined) failures.push(`${row.name}: no source budget; run --update-budget`);
    else if (row.sourceBytes > limit) failures.push(`${row.name}: copied source ${row.sourceBytes} B exceeds the budget of ${limit} B`);
  }
  for (const row of bundles) {
    const limit = budget.bundles?.[row.name];
    if (!limit) {
      failures.push(`${row.name}: no bundle budget; run --update-budget`);
      continue;
    }
    if (row.jsGzip > limit.jsGzip) failures.push(`${row.name}: initial JS ${row.jsGzip} B gzip exceeds the budget of ${limit.jsGzip} B`);
    if (row.cssGzip > limit.cssGzip) failures.push(`${row.name}: CSS ${row.cssGzip} B gzip exceeds the budget of ${limit.cssGzip} B`);
  }
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)}`;
if (asJson) {
  console.log(JSON.stringify(check ? { ...report, failures } : report, null, 2));
} else {
  console.log("Copied source per registry item, with its dependencies (KB)\n");
  console.log(`${"item".padEnd(30)}${"own".padStart(9)}${"total".padStart(9)}${"items".padStart(7)}  npm`);
  for (const row of source) {
    console.log(`${row.name.padEnd(30)}${kb(row.ownBytes).padStart(9)}${kb(row.sourceBytes).padStart(9)}${String(row.items).padStart(7)}  ${row.npm.map((each) => each.replace(/@[^@]+$/, "")).join(", ")}`);
  }
  if (bundles.length) {
    console.log("\nInstalled source bundled with esbuild, minified, react external (KB)\n");
    console.log(`${"item".padEnd(16)}${"js".padStart(9)}${"js gz".padStart(9)}${"css".padStart(9)}${"css gz".padStart(9)}${"lazy js".padStart(9)}${"lazy gz".padStart(9)}${"chunks".padStart(8)}`);
    for (const row of bundles) {
      console.log(`${row.name.padEnd(16)}${kb(row.js).padStart(9)}${kb(row.jsGzip).padStart(9)}${kb(row.css).padStart(9)}${kb(row.cssGzip).padStart(9)}${kb(row.lazyJs).padStart(9)}${kb(row.lazyJsGzip).padStart(9)}${String(row.lazyChunks).padStart(8)}`);
    }
  }
  if (detail) {
    for (const row of bundles) {
      console.log(`\n${row.name}: largest contributors to minified JS (KB)`);
      for (const each of row.top) console.log(`  ${kb(each.bytes).padStart(8)}  ${each.from}`);
    }
  }
  if (check) console.log(failures.length ? `\n${failures.join("\n")}` : "\nWeight is within budget.");
}
if (failures.length) process.exitCode = 1;
