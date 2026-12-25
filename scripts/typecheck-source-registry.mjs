// Typechecks every registry source file the way an application compiles it
// after `virtari add`: laid out at its install target, with the compiler
// options of the default Vite React TypeScript project. That project has no
// Node types and reports unused names, so source that only passes inside this
// repository fails here.
//
//   node scripts/typecheck-source-registry.mjs [--registry <dir with registry.json>]
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile, copyFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const flag = process.argv.indexOf("--registry");
const registryRoot = flag > -1 ? path.resolve(process.argv[flag + 1]) : root;
const registry = JSON.parse(await readFile(path.join(registryRoot, "registry.json"), "utf8"));
const require = createRequire(path.join(root, "package.json"));
const started = Date.now();

const project = await mkdtemp(path.join(os.tmpdir(), "virtari-registry-typecheck-"));
let status = 1;
try {
  let count = 0;
  for (const item of registry.items ?? []) {
    for (const file of item.files ?? []) {
      const target = path.join(project, file.target.replace(/^~\//, ""));
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(path.join(registryRoot, file.path), target);
      if (/\.tsx?$/.test(target)) count += 1;
    }
  }

  // The application's node_modules: every package the workspace packages
  // depend on, linked from where pnpm installed it. The documentation app
  // comes last and adds Vite, whose client types the template names.
  const modules = path.join(project, "node_modules");
  const owners = (await readdir(path.join(root, "packages"))).sort().map((name) => path.join(root, "packages", name));
  owners.push(path.join(root, "apps", "docs"));
  const linked = new Set();
  for (const owner of owners) {
    const installed = path.join(owner, "node_modules");
    if (!existsSync(installed)) continue;
    for (const entry of await readdir(installed)) {
      if (entry.startsWith(".") || entry === "@virtari-packages") continue;
      const names = entry.startsWith("@") ? (await readdir(path.join(installed, entry))).map((name) => `${entry}/${name}`) : [entry];
      for (const name of names) {
        if (linked.has(name)) continue;
        linked.add(name);
        await mkdir(path.dirname(path.join(modules, name)), { recursive: true });
        await symlink(path.join(installed, name), path.join(modules, name), "junction");
      }
    }
  }
  if (!linked.has("vite")) throw new Error("vite is not installed in apps/docs, so the vite/client types of the template cannot be loaded");

  // tsconfig.app.json of `npm create vite -- --template react-ts`, with
  // `strict` added because most applications turn it on.
  await writeFile(path.join(project, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "es2023",
      lib: ["ES2023", "DOM", "DOM.Iterable"],
      module: "esnext",
      types: ["vite/client"],
      skipLibCheck: true,
      strict: true,
      moduleResolution: "bundler",
      allowImportingTsExtensions: true,
      verbatimModuleSyntax: true,
      moduleDetection: "force",
      noEmit: true,
      jsx: "react-jsx",
      noUnusedLocals: true,
      noUnusedParameters: true,
      erasableSyntaxOnly: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ["src"],
  }, null, 2));

  const result = spawnSync(process.execPath, [require.resolve("typescript/bin/tsc"), "-p", project, "--pretty", "false"], { cwd: project, encoding: "utf8" });
  status = result.status ?? 1;
  const output = `${result.stdout}${result.stderr}`.trim();
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (status === 0) {
    console.log(`Typechecked ${count} registry source files as an installed Vite application (${seconds}s).`);
  } else {
    const lines = output.split("\n");
    const errors = lines.filter((line) => /: error TS\d+/.test(line)).length;
    console.error(lines.slice(0, 80).join("\n"));
    if (lines.length > 80) console.error(`...and ${lines.length - 80} more lines`);
    console.error(`\n${errors} TypeScript errors in installed registry source (${seconds}s). Paths are install targets: src/virtari/components/<item> is packages/react-<item>/src.`);
  }
} finally {
  await rm(project, { recursive: true, force: true });
}
process.exitCode = status;
