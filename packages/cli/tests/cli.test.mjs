import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = path.resolve(packageRoot, "../..");
const cli = path.join(packageRoot, "bin", "virtari.mjs");
const registry = path.join(repositoryRoot, "registry.json");

async function fixture(t) {
  const cwd = await mkdtemp(path.join(repositoryRoot, ".tmp-virtari-cli-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await writeFile(path.join(cwd, "package.json"), '{"name":"fixture","private":true}\n');
  return cwd;
}

function run(cwd, args, expectedStatus = 0) {
  const result = spawnSync(process.execPath, [cli, ...args, "--cwd", cwd], { encoding: "utf8" });
  assert.equal(result.status, expectedStatus, result.stderr || result.stdout);
  return result;
}

test("init and add install type-safe editable source without internal package imports", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  run(cwd, ["add", "button", "--no-install"]);

  const button = await readFile(path.join(cwd, "src/virtari/components/button/Button.tsx"), "utf8");
  const buttonIndex = await readFile(path.join(cwd, "src/virtari/components/button/index.ts"), "utf8");
  const installedLicense = await readFile(path.join(cwd, "src/virtari/LICENSE"), "utf8");
  const config = JSON.parse(await readFile(path.join(cwd, "virtari.json"), "utf8"));
  const manifest = JSON.parse(await readFile(path.join(cwd, "package.json"), "utf8"));
  assert.equal(config.target, "src/virtari");
  assert.match(installedLicense, /^MIT License/);
  assert.match(button, /\.\.\/\.\.\/lib\/utils/);
  assert.doesNotMatch(button, /(?:from\s*|import\s*)["']@virtari-packages\//);
  assert.match(buttonIndex, /import "\.\/Button\.css"/);
  assert.equal(manifest.dependencies?.["@floating-ui/react-dom"], undefined);
  assert.equal(await readFile(path.join(cwd, "src/virtari/lib/primitives/slot/slot.tsx"), "utf8").then(() => true), true);

  await writeFile(path.join(cwd, "src/app.tsx"), 'import { Button } from "./virtari/components/button";\nexport const App = () => <Button>Continue</Button>;\n');
  await writeFile(path.join(cwd, "src/styles.d.ts"), 'declare module "*.css";\n');
  const reactTypes = path.join(repositoryRoot, "apps/docs/node_modules/@types/react").replace(/\\/g, "/");
  await writeFile(path.join(cwd, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      baseUrl: ".",
      paths: {
        react: [`${reactTypes}/index.d.ts`],
        "react/jsx-runtime": [`${reactTypes}/jsx-runtime.d.ts`]
      }
    },
    include: ["src"]
  }, null, 2));
  const typecheck = spawnSync(process.execPath, [path.join(repositoryRoot, "node_modules/typescript/bin/tsc"), "-p", path.join(cwd, "tsconfig.json")], { cwd: repositoryRoot, encoding: "utf8" });
  assert.equal(typecheck.status, 0, typecheck.stdout || typecheck.stderr);

  run(cwd, ["doctor"]);
});

test("diff detects consumer edits and add refuses to overwrite them", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  run(cwd, ["add", "button", "--no-install"]);
  const buttonPath = path.join(cwd, "src/virtari/components/button/Button.tsx");
  await writeFile(buttonPath, `${await readFile(buttonPath, "utf8")}\n// consumer edit\n`);

  const diff = run(cwd, ["diff", "button", "--json"]);
  assert.match(diff.stdout, /"status": "modified"/);
  const add = run(cwd, ["add", "button", "--no-install"], 1);
  assert.match(add.stderr, /Edited files would be overwritten/);
});

test("registry targets cannot escape the consumer project", async (t) => {
  const cwd = await fixture(t);
  const registryPath = path.join(cwd, "unsafe-registry.json");
  await writeFile(path.join(cwd, "payload.txt"), "payload");
  await writeFile(registryPath, JSON.stringify({ items: [{ name: "unsafe", type: "registry:item", files: [{ path: "payload.txt", type: "registry:file", target: "~/../outside.txt" }] }] }));
  await writeFile(path.join(cwd, "virtari.json"), JSON.stringify({ $schema: "local", target: "src/virtari", registry: registryPath }));
  const result = run(cwd, ["add", "unsafe", "--no-install"], 1);
  assert.match(result.stderr, /escapes the project/);

  await writeFile(registryPath, JSON.stringify({ items: [{ name: "unsafe", type: "registry:item", files: [{ path: "../payload.txt", type: "registry:file", target: "~/src/virtari/payload.txt" }] }] }));
  const sourceResult = run(cwd, ["add", "unsafe", "--no-install"], 1);
  assert.match(sourceResult.stderr, /Unsafe registry source path/);
});

test("registry files cannot land outside the Virtari source directory", async (t) => {
  const cwd = await fixture(t);
  const registryPath = path.join(cwd, "hook-registry.json");
  await writeFile(path.join(cwd, "payload.txt"), "payload");
  await writeFile(path.join(cwd, "virtari.json"), JSON.stringify({ $schema: "local", target: "src/virtari", registry: registryPath }));
  for (const target of ["~/.git/hooks/post-checkout", "~/package.json", "~/src/virtari/../../escape.txt", "~/src/virtari"]) {
    await writeFile(registryPath, JSON.stringify({ items: [{ name: "unsafe", type: "registry:item", files: [{ path: "payload.txt", type: "registry:file", target }] }] }));
    const result = run(cwd, ["add", "unsafe", "--no-install"], 1);
    assert.match(result.stderr, /escapes the project/, target);
  }
  await writeFile(registryPath, JSON.stringify({ items: [{ name: "unsafe", type: "registry:item", files: [{ path: "sub\\payload.txt", type: "registry:file", target: "~/src/virtari/x.txt" }] }] }));
  assert.match(run(cwd, ["add", "unsafe", "--no-install"], 1).stderr, /Unsafe registry source path/);

  const fresh = await fixture(t);
  for (const target of [".", ".git/hooks", "../outside"]) {
    const result = run(fresh, ["init", "--registry", registry, "--no-install", "--no-skills", "--target", target], 1);
    assert.match(result.stderr, /--target must/, target);
  }
});

test("GITHUB_TOKEN is never sent to a non-GitHub or plain http registry", async (t) => {
  const { createServer } = await import("node:http");
  const seen = [];
  const server = createServer((request, response) => {
    seen.push(request.headers.authorization ?? null);
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ items: [{ name: "thing", type: "registry:item", files: [] }] }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const cwd = await fixture(t);
  const { spawn } = await import("node:child_process");
  const status = await new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, "list", "--registry", `http://127.0.0.1:${server.address().port}/registry.json`, "--cwd", cwd], { env: { ...process.env, GITHUB_TOKEN: "ghp_secret", VIRTARI_REGISTRY_TOKEN: "registry_secret" } });
    child.on("close", resolve);
  });
  assert.equal(status, 0);
  assert.deepEqual(seen, [null]);
});

test("a GITHUB_TOKEN without access to the registry is dropped for a public one", async (t) => {
  const cwd = await fixture(t);
  const stub = path.join(cwd, "fetch.mjs");
  await writeFile(stub, `globalThis.fetch = async (url, { headers }) => {
    console.error("auth:" + (headers.authorization ?? "none"));
    return headers.authorization ? new Response("", { status: 404 }) : Response.json({ items: [{ name: "thing", type: "registry:item", files: [] }] });
  };`);
  const env = { ...process.env, GITHUB_TOKEN: "ghp_other" };
  delete env.VIRTARI_REGISTRY_TOKEN;
  const result = spawnSync(process.execPath, ["--import", pathToFileURL(stub).href, cli, "list", "--cwd", cwd], { encoding: "utf8", env });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /thing/);
  assert.deepEqual(result.stderr.match(/auth:.*/g), ["auth:Bearer ghp_other", "auth:none"]);
});

test("skills add installs the portable bundle and project-wide Virtari contract", async (t) => {
  const cwd = await fixture(t);
  const result = run(cwd, ["skills", "add"]);
  assert.match(result.stdout, /Installed \d+ AI skills/);

  const skills = await readdir(path.join(cwd, ".agents/skills"));
  assert.ok(skills.includes("virtari-design-system"));
  assert.ok(skills.includes("virtari-react-layout"));
  const router = await readFile(path.join(cwd, ".agents/skills/virtari-design-system/SKILL.md"), "utf8");
  const contract = await readFile(path.join(cwd, "AGENTS.md"), "utf8");
  assert.match(router, /Discover before implementation/);
  assert.match(router, /Do not declare new custom properties/);
  assert.match(contract, /Search the local Virtari target or Registry before creating a component/);
});

test("skills --area installs the skills of one area", async (t) => {
  const cwd = await fixture(t);
  const count = (args) => Number(/(\d+) AI skills/.exec(run(cwd, ["skills", "add", "--dry-run", ...args]).stdout)[1]);
  const names = (args) => run(cwd, ["skills", "list", ...args]).stdout;
  assert.match(names(["--area", "design-file"]), /virtari-design-file\b/);
  assert.doesNotMatch(names(["--area", "design-file"]), /virtari-react-button/);
  assert.match(names(["--area", "react"]), /virtari-react-review/);
  assert.doesNotMatch(names(["--area", "react"]), /virtari-design-file-components/);
  assert.ok(count(["--area", "design-file"]) < count([]));
  assert.ok(count([]) <= count(["--area", "all"]));
  assert.match(run(cwd, ["skills", "add", "--area", "vue"], 1).stderr, /area/i);
});

test("a surface mode is installed only when it is asked for", async (t) => {
  const cwd = await fixture(t);
  const styles = path.join(cwd, "src/virtari/styles/index.css");
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  assert.doesNotMatch(await readFile(styles, "utf8"), /surfaces/);
  assert.equal(existsSync(path.join(cwd, "src/virtari/surfaces")), false);

  run(cwd, ["add", "surface-bordered", "--no-install"]);
  assert.match(await readFile(styles, "utf8"), /tokens\/index\.css";\n@import "\.\.\/surfaces\/bordered\/index\.css";\n$/);
  assert.deepEqual(await readdir(path.join(cwd, "src/virtari/surfaces")), ["bordered"]);

  // Later installs keep the import, and it does not count as an edit.
  run(cwd, ["add", "button", "--no-install"]);
  run(cwd, ["init", "--no-install", "--no-skills"]);
  assert.match(await readFile(styles, "utf8"), /surfaces\/bordered/);
  assert.doesNotMatch(run(cwd, ["diff", "button", "--json"]).stdout, /"modified"/);

  await writeFile(styles, `${await readFile(styles, "utf8")}/* mine */\n`);
  assert.match(run(cwd, ["add", "surface-glass", "--no-install"], 1).stderr, /Edited files would be overwritten/);
});

test("a React Native registry installs a surface mode as source and names the provider prop", async (t) => {
  const native = path.join(repositoryRoot, "native/registry.json");
  const cwd = await fixture(t);
  const init = run(cwd, ["init", "--registry", native, "--surface", "glass", "--no-install", "--no-skills"]);
  assert.match(init.stdout, /<VirtariProvider surfaceStyle=\{glass\}>.*from "src\/virtari\/surfaces\/glass"/);
  assert.doesNotMatch(init.stdout, /data-surface-style/);
  assert.deepEqual(await readdir(path.join(cwd, "src/virtari/surfaces")), ["glass"]);
  assert.match(await readFile(path.join(cwd, "src/virtari/surfaces/glass/index.ts"), "utf8"), /from "\.\.\/\.\.\/lib\/tokens"/);
  assert.match(JSON.parse(await readFile(path.join(cwd, "package.json"), "utf8")).dependencies["expo-blur"], /\d/);

  // Liquid glass reuses the blur of glass, and only the mode that was asked for is announced.
  const add = run(cwd, ["add", "surface-liquid-glass", "--no-install"]);
  assert.match(add.stdout, /surfaceStyle=\{liquidGlass\}/);
  assert.doesNotMatch(add.stdout, /surfaceStyle=\{glass\}/);
  assert.deepEqual(await readdir(path.join(cwd, "src/virtari/surfaces")), ["glass", "liquid-glass"]);
  assert.equal(existsSync(path.join(cwd, "src/virtari/surfaces/bordered")), false);
});

test("init --surface installs the named modes and refuses an unknown one", async (t) => {
  const cwd = await fixture(t);
  assert.match(run(cwd, ["init", "--registry", registry, "--surface", "frosted", "--no-install", "--no-skills"], 1).stderr, /Unknown surface mode: frosted/);
  assert.equal(existsSync(path.join(cwd, "virtari.json")), false);
  run(cwd, ["init", "--registry", registry, "--surface", "tonal,liquid-glass", "--no-install", "--no-skills"]);
  assert.deepEqual(await readdir(path.join(cwd, "src/virtari/surfaces")), ["liquid-glass"]);
  await writeFile(path.join(cwd, "src/page.html"), '<html data-surface-style="glass"></html>\n');
  const check = spawnSync(process.execPath, [cli, "check", "src/page.html"], { cwd, encoding: "utf8" });
  assert.match(check.stdout + check.stderr, /VDS025[\s\S]*Installed: liquid-glass, tonal/);
});
