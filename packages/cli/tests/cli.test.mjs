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
  assert.ok(skills.includes("virtari-foundation-design-rules"));
  // Package skills follow installed items, and this project has none.
  assert.ok(!skills.includes("virtari-react-layout"));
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

const skillIndex = JSON.parse(await readFile(path.join(repositoryRoot, "ai/skills/index.json"), "utf8"));
const installedSkillNames = async (cwd, directory = ".agents/skills") => (await readdir(path.join(cwd, directory))).sort();

async function filesBelow(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory() ? filesBelow(path.join(directory, entry.name)) : [path.join(directory, entry.name)]))).flat();
}

test("init installs the skills a project needs, and every link in them resolves", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install"]);
  const names = await installedSkillNames(cwd);
  const expected = skillIndex.filter((skill) => skill.kind !== "package" && skill.area !== "react-native").map((skill) => skill.name);
  for (const name of expected) assert.ok(names.includes(name), name);
  // The base brings the tokens and the core, so their skills come with it. No component does.
  assert.deepEqual(names.filter((name) => !expected.includes(name)), ["virtari-cli", "virtari-core", "virtari-tokens"]);

  const files = await filesBelow(path.join(cwd, ".agents/skills"));
  let bytes = 0;
  for (const file of files) {
    const text = await readFile(file, "utf8");
    bytes += Buffer.byteLength(text);
    if (!file.endsWith(".md")) continue;
    for (const [, target] of text.replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, "").matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      assert.ok(existsSync(path.resolve(path.dirname(file), target.split("#")[0])), `${path.relative(cwd, file)}: ${target}`);
    }
  }
  assert.ok(bytes < 1_200_000, `a plain init installed ${bytes} bytes of skills`);
});

test("add installs the skills of its items and leaves an edited skill alone", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install"]);
  const router = path.join(cwd, ".agents/skills/virtari-design-system/SKILL.md");
  await writeFile(router, `${await readFile(router, "utf8")}\nMy note.\n`);

  const added = run(cwd, ["add", "button", "--no-install"]);
  assert.match(added.stdout, /AI skills for these items/);
  assert.match(added.stdout, /1 skill files differ from this release/);
  assert.match(await readFile(router, "utf8"), /My note\.\n$/);
  const names = await installedSkillNames(cwd);
  for (const name of ["virtari-react-button", "virtari-primitives", "virtari-utils"]) assert.ok(names.includes(name), name);
  assert.ok(!names.includes("virtari-react-dialog"));

  // Linked documents are found from the package skill, in the skill that owns them.
  const design = await readFile(path.join(cwd, ".agents/skills/virtari-react-button/references/design.md"), "utf8");
  const links = [...design.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
  assert.ok(links.length >= 5);
  for (const link of links) assert.ok(existsSync(path.resolve(cwd, ".agents/skills/virtari-react-button/references", link)), link);
  assert.deepEqual((await readdir(path.join(cwd, ".agents/skills/virtari-react-button/references"))).filter((name) => /color-system|design-language/.test(name)), []);

  // skills add with no name covers the same set, and a second add changes nothing.
  assert.match(run(cwd, ["skills", "add", "--dry-run"], 1).stderr, /virtari-design-system[\\/]SKILL\.md[\s\S]*skills sync/);
  assert.match(run(cwd, ["skills", "add", "--dry-run", "--overwrite"]).stdout, new RegExp(`Would install ${names.length} AI skills .*\\(1 files`));
  assert.doesNotMatch(run(cwd, ["add", "button", "--no-install"]).stdout, /AI skills for these items in .* \([1-9]/);
});

test("add installs no skill when the project turned skills off or predates them", async (t) => {
  const off = await fixture(t);
  run(off, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  assert.doesNotMatch(run(off, ["add", "button", "--no-install"]).stdout, /AI skills/);
  assert.equal(existsSync(path.join(off, ".agents")), false);

  const older = await fixture(t);
  await writeFile(path.join(older, "virtari.json"), JSON.stringify({ target: "src/virtari", registry, install: true }));
  run(older, ["add", "button", "--no-install"]);
  assert.equal(existsSync(path.join(older, ".agents")), false);
  assert.equal(existsSync(path.join(older, "AGENTS.md")), false);
});

test("a named skill brings the skill that owns its linked documents, and nothing else", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["skills", "add", "virtari-react-dialog"]);
  assert.deepEqual(await installedSkillNames(cwd), ["virtari-design-system", "virtari-react-dialog"]);
  for (const skill of skillIndex.filter((entry) => entry.kind === "package")) {
    assert.ok(skill.packageId, skill.name);
    assert.ok(skill.requires?.length, skill.name);
  }
});

test("skills sync refreshes what is installed and clears the copies of an older layout", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["skills", "add", "virtari-react-button", "virtari-foundation-colors"]);
  const before = await installedSkillNames(cwd);
  // An older CLI copied every shared document into each package skill.
  const skill = path.join(cwd, ".agents/skills/virtari-react-button");
  await writeFile(path.join(skill, "SKILL.md"), "older release\n");
  await writeFile(path.join(skill, "references/design.md"), "- [color-system.md](color-system.md)\n");
  await writeFile(path.join(skill, "references/color-system.md"), "an older copy\n");
  await writeFile(path.join(skill, "references/notes.md"), "mine\n");

  const synced = run(cwd, ["skills", "sync"]);
  assert.match(synced.stdout, /Removed 1 copies of shared documents/);
  assert.deepEqual(await installedSkillNames(cwd), before);
  assert.match(await readFile(path.join(skill, "SKILL.md"), "utf8"), /^---\nname: virtari-react-button\n/);
  assert.equal(existsSync(path.join(skill, "references/color-system.md")), false);
  assert.equal(await readFile(path.join(skill, "references/notes.md"), "utf8"), "mine\n");
  assert.ok(existsSync(path.join(cwd, ".agents/skills/virtari-design-system/references/color-system.md")));
});

test("every registry item maps to the skill of its package, on the web and in React Native", async (t) => {
  const packageSkills = (area) => skillIndex.filter((skill) => skill.kind === "package" && skill.area === area).map((skill) => skill.name);
  const web = await fixture(t);
  run(web, ["init", "--registry", registry, "--no-install"]);
  const webItems = JSON.parse(await readFile(registry, "utf8")).items.map((item) => item.name);
  run(web, ["add", ...webItems, "--no-install"]);
  assert.deepEqual((await installedSkillNames(web)).filter((name) => packageSkills("react").includes(name)), packageSkills("react"));
  for (const [item, skill] of [["button", "virtari-react-button"], ["primitive-slot", "virtari-primitives"], ["surface-glass", "virtari-surface-glass"], ["virtari-utilities", "virtari-utilities"], ["charts", "virtari-react-charts"]]) {
    const single = await fixture(t);
    await writeFile(path.join(single, "virtari.json"), JSON.stringify({ target: "src/virtari", registry, install: true, skills: { install: true } }));
    run(single, ["add", item, "--no-install"]);
    assert.ok((await installedSkillNames(single)).includes(skill), `${item} -> ${skill}`);
  }

  const nativeRegistry = path.join(repositoryRoot, "native/registry.json");
  if (!existsSync(nativeRegistry)) return;
  const native = await fixture(t);
  await writeFile(path.join(native, "package.json"), '{"name":"fixture","private":true,"dependencies":{"react-native":"*"}}\n');
  run(native, ["init", "--registry", nativeRegistry, "--no-install"]);
  const nativeItems = JSON.parse(await readFile(nativeRegistry, "utf8")).items.map((item) => item.name);
  run(native, ["add", ...nativeItems.filter((name) => name !== "virtari-all"), "--no-install"]);
  const installed = await installedSkillNames(native);
  assert.deepEqual(installed.filter((name) => packageSkills("react-native").includes(name)), packageSkills("react-native"));
  assert.ok(installed.includes("virtari-react-native") && installed.includes("virtari-foundation-native-design-rules"));
  assert.ok(!installed.includes("virtari-react-button"));
});
