import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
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

/** Compiles `source` as the application of a project with installed components. */
async function typecheckApp(cwd, source) {
  await writeFile(path.join(cwd, "src/app.tsx"), source);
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
  assert.match(await readFile(path.join(cwd, "src/virtari/THIRD_PARTY_NOTICES.md"), "utf8"), /Tabler Icons[\s\S]+Copyright \(c\) 2020-2026 Paweł Kuna/);
  assert.match(button, /\.\.\/\.\.\/lib\/utils/);
  assert.doesNotMatch(button, /(?:from\s*|import\s*)["']@virtari-packages\//);
  assert.match(buttonIndex, /import "\.\/Button\.css"/);
  assert.equal(manifest.dependencies?.["@floating-ui/react-dom"], undefined);
  assert.equal(await readFile(path.join(cwd, "src/virtari/lib/primitives/slot/slot.tsx"), "utf8").then(() => true), true);

  await typecheckApp(cwd, 'import { Button } from "./virtari/components/button";\nexport const App = () => <Button>Continue</Button>;\n');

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

test("a shader installs alone, with the component that draws it and no other shader", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  run(cwd, ["add", "shader-ripple", "--no-install"]);
  const core = path.join(cwd, "src/virtari/lib/shaders-core");
  assert.deepEqual((await readdir(path.join(core, "shaders"))).sort(), ["mesh.ts", "ripple.ts"]);
  assert.ok(existsSync(path.join(cwd, "src/virtari/components/shaders/Shader.tsx")));
  assert.doesNotMatch(await readFile(path.join(core, "index.ts"), "utf8"), /\.\/shaders/);
  await typecheckApp(cwd, 'import { Shader } from "./virtari/components/shaders";\nimport { ripple } from "./virtari/lib/shaders-core/shaders/ripple";\nexport const App = () => <Shader shader={ripple} />;\n');
  run(cwd, ["add", "shaders-scroll", "--no-install"]);
  assert.deepEqual((await readdir(path.join(core, "shaders"))).sort(), ["current.ts", "melt.ts", "mesh.ts", "portal.ts", "ripple.ts", "strata.ts"]);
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

test("liquid glass installs without crystal glass, and crystal glass is an install of its own", async (t) => {
  const cwd = await fixture(t);
  const surfaces = path.join(cwd, "src/virtari/surfaces");
  const styles = path.join(cwd, "src/virtari/styles/index.css");
  run(cwd, ["init", "--registry", registry, "--surface", "liquid-glass", "--no-install", "--no-skills"]);
  assert.deepEqual(await readdir(surfaces), ["liquid-glass"]);
  for (const file of await readdir(path.join(surfaces, "liquid-glass"))) {
    assert.doesNotMatch(await readFile(path.join(surfaces, "liquid-glass", file), "utf8"), /crystal/i, `${file} names crystal glass`);
  }
  const add = run(cwd, ["add", "surface-crystal-glass", "--no-install"]);
  assert.match(add.stdout, /data-surface-style="liquid-glass".*useCrystalGlass\(\) from "src\/virtari\/surfaces\/crystal-glass\/effect"/);
  assert.deepEqual((await readdir(surfaces)).sort(), ["crystal-glass", "liquid-glass"]);
  assert.match(await readFile(styles, "utf8"), /surfaces\/liquid-glass\/index\.css";\n@import "\.\.\/surfaces\/crystal-glass\/index\.css";\n$/);

  const fresh = await fixture(t);
  run(fresh, ["init", "--registry", registry, "--surface", "crystal-glass", "--no-install", "--no-skills"]);
  assert.match(await readFile(path.join(fresh, "src/virtari/styles/index.css"), "utf8"), /surfaces\/liquid-glass\/index\.css";\n@import "\.\.\/surfaces\/crystal-glass\/index\.css";\n$/);
  assert.match(await readFile(path.join(fresh, "src/virtari/surfaces/crystal-glass/effect.ts"), "utf8"), /from ["']\.\.\/liquid-glass\/effect["']/);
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

// Marks files as written by the CLI in their present state, as an earlier release would have left them.
async function recordAsInstalled(cwd, kind, files) {
  const trackingPath = path.join(cwd, ".virtari/installed.json");
  const tracking = JSON.parse(await readFile(trackingPath, "utf8"));
  const digest = async (file) => createHash("sha256").update(await readFile(path.join(cwd, file), "utf8")).digest("hex");
  if (kind === "skills") for (const file of files) (tracking.skills ??= {})[file] = await digest(file);
  else for (const item of Object.values(tracking.items)) for (const entry of item.files) if (files.includes(entry.path)) entry.hash = await digest(entry.path);
  await writeFile(trackingPath, JSON.stringify(tracking));
}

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
  // That release wrote these three files, so the record says they are as installed.
  await recordAsInstalled(cwd, "skills", ["SKILL.md", "references/design.md", "references/color-system.md"].map((file) => `.agents/skills/virtari-react-button/${file}`));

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

// A copy of the registry that a test can change, as a later release would.
async function localRegistry(cwd) {
  const directory = path.join(cwd, "upstream");
  await cp(path.join(repositoryRoot, "registry"), path.join(directory, "registry"), { recursive: true });
  await cp(registry, path.join(directory, "registry.json"));
  return { file: path.join(directory, "registry.json"), source: (name) => path.join(directory, "registry/virtari", name) };
}

test("a file that only changed upstream updates quietly, and only edited files are named", async (t) => {
  const cwd = await fixture(t);
  const upstream = await localRegistry(cwd);
  run(cwd, ["init", "--registry", upstream.file, "--no-install", "--no-skills"]);
  run(cwd, ["add", "button", "--no-install"]);
  const installed = (name) => path.join(cwd, "src/virtari/components/button", name);
  await writeFile(upstream.source("button/Button.tsx"), `${await readFile(upstream.source("button/Button.tsx"), "utf8")}// newer release\n`);

  const diff = JSON.parse(run(cwd, ["diff", "button", "--json"]).stdout);
  assert.deepEqual(diff.map((entry) => [entry.path, entry.status, entry.local, entry.added, entry.removed]), [["src/virtari/components/button/Button.tsx", "modified", "outdated", 1, 0]]);
  assert.match(diff[0].patch, /^--- .*\(installed\)\n\+\+\+ .*\(registry\)\n@@ -\d+,3 \+\d+,4 @@\n[\s\S]*\n\+\/\/ newer release\n$/);
  const updated = run(cwd, ["add", "button", "--no-install"]);
  assert.match(updated.stdout, /\(1 files, \d+ unchanged\)/);
  assert.match(await readFile(installed("Button.tsx"), "utf8"), /\/\/ newer release\n$/);

  // An edit stays, the command stops before it writes, and only the edited file is named.
  await writeFile(installed("Button.css"), `/* mine */\n${await readFile(installed("Button.css"), "utf8")}`);
  await writeFile(upstream.source("button/Button.css"), `${await readFile(upstream.source("button/Button.css"), "utf8")}/* newer */\n`);
  await writeFile(upstream.source("button/effects.css"), `${await readFile(upstream.source("button/effects.css"), "utf8")}/* newer */\n`);
  const refused = run(cwd, ["add", "button", "--no-install"], 1);
  assert.match(refused.stderr, /Edited files would be overwritten:\n {2}src[\\/]virtari[\\/]components[\\/]button[\\/]Button\.css\nRun "virtari diff"/);
  assert.doesNotMatch(await readFile(installed("effects.css"), "utf8"), /newer/);
  const text = run(cwd, ["diff", "button"]).stdout;
  assert.match(text, /modified {2}src\/virtari\/components\/button\/Button\.css {2}\(\+1 -1; edited in this project\)/);
  assert.match(text, /effects\.css {2}\(\+1 -0; not edited here/);
  assert.match(text, /\n-\/\* mine \*\/\n/);
  assert.match(text, /\n\+\/\* newer \*\/\n/);
  const summary = run(cwd, ["diff", "button", "--summary"]).stdout;
  assert.equal(summary.trim().split("\n").length, 2);
  run(cwd, ["add", "button", "--no-install", "--overwrite"]);
  assert.equal(run(cwd, ["diff", "button"]).stdout, "Installed source matches the registry.\n");
});

test("a project without recorded hashes keeps every file that differs", async (t) => {
  const cwd = await fixture(t);
  const upstream = await localRegistry(cwd);
  run(cwd, ["init", "--registry", upstream.file, "--no-install", "--no-skills"]);
  run(cwd, ["add", "button", "--no-install"]);
  await writeFile(upstream.source("button/Button.tsx"), `${await readFile(upstream.source("button/Button.tsx"), "utf8")}// newer release\n`);
  const trackingPath = path.join(cwd, ".virtari/installed.json");
  const tracking = JSON.parse(await readFile(trackingPath, "utf8"));
  for (const item of Object.values(tracking.items)) for (const file of item.files) delete file.hash;
  await writeFile(trackingPath, JSON.stringify(tracking));
  assert.match(run(cwd, ["add", "button", "--no-install"], 1).stderr, /Button\.tsx\nThese files have no install record/);
  assert.equal(JSON.parse(run(cwd, ["diff", "button", "--json"]).stdout)[0].local, "unknown");
  await rm(trackingPath);
  assert.match(run(cwd, ["add", "button", "--no-install"], 1).stderr, /Edited files would be overwritten/);
  run(cwd, ["add", "button", "--no-install", "--overwrite"]);
  // The overwrite wrote the record, so the next upstream change goes through.
  await writeFile(upstream.source("button/Button.tsx"), `${await readFile(upstream.source("button/Button.tsx"), "utf8")}// again\n`);
  run(cwd, ["add", "button", "--no-install"]);
});

test("the stylesheet with surface imports follows an upstream change and still protects an edit", async (t) => {
  const cwd = await fixture(t);
  const upstream = await localRegistry(cwd);
  const styles = path.join(cwd, "src/virtari/styles/index.css");
  run(cwd, ["init", "--registry", upstream.file, "--surface", "bordered", "--no-install", "--no-skills"]);
  const source = path.join(path.dirname(upstream.file), JSON.parse(await readFile(upstream.file, "utf8")).items.find((item) => item.name === "virtari-base").files.find((file) => file.target.endsWith("/styles/index.css")).path);
  await writeFile(source, `/* newer */\n${await readFile(source, "utf8")}`);
  run(cwd, ["add", "surface-glass", "--no-install"]);
  assert.match(await readFile(styles, "utf8"), /^\/\* newer \*\/\n[\s\S]*surfaces\/bordered\/index\.css";\n@import "\.\.\/surfaces\/glass\/index\.css";\n$/);
  await writeFile(styles, `${await readFile(styles, "utf8")}/* mine */\n`);
  await writeFile(source, `/* newest */\n${await readFile(source, "utf8")}`);
  assert.match(run(cwd, ["init", "--no-install", "--no-skills"], 1).stderr, /Edited files would be overwritten:\n {2}src[\\/]virtari[\\/]styles[\\/]index\.css\n/);
});

test("init writes nothing until the registry has loaded, and checks its options first", async (t) => {
  const cwd = await fixture(t);
  const entries = async () => (await readdir(cwd)).sort();
  assert.match(run(cwd, ["init", "--registry", "missing.json", "--no-install", "--no-skills"], 1).stderr, /Registry not found/);
  assert.deepEqual(await entries(), ["package.json"]);
  await writeFile(path.join(cwd, "broken.json"), JSON.stringify({ items: [{ name: "virtari-base", files: [{ path: "gone.css", target: "~/src/virtari/styles/index.css" }] }] }));
  run(cwd, ["init", "--registry", "broken.json", "--no-install", "--no-skills"], 1);
  assert.deepEqual(await entries(), ["broken.json", "package.json"]);
  for (const directory of ["../outside", "/tmp/outside"]) {
    assert.match(run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills", "--skills-dir", directory], 1).stderr, /--skills-dir must/);
    assert.equal(existsSync(path.join(cwd, "virtari.json")), false);
  }

  const dry = run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills", "--dry-run"]);
  assert.match(dry.stdout, /^Would initialize Virtari in .* \(\d+ files\)\.$/m);
  assert.doesNotMatch(dry.stdout, /Initialized/);
  assert.deepEqual(await entries(), ["broken.json", "package.json"]);

  assert.match(run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]).stdout, /^Initialized Virtari/m);
  run(cwd, ["list"]);
});

test("init on an existing project applies --registry and says why --target is refused", async (t) => {
  const cwd = await fixture(t);
  const upstream = await localRegistry(cwd);
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  const config = async () => JSON.parse(await readFile(path.join(cwd, "virtari.json"), "utf8"));

  const moved = run(cwd, ["init", "--target", "lib/ui", "--no-install", "--no-skills"], 1);
  assert.match(moved.stderr, /already sets target "src\/virtari", and init does not move installed source/);
  assert.equal(existsSync(path.join(cwd, "lib")), false);
  run(cwd, ["init", "--target", "./src/virtari", "--no-install", "--no-skills"]);

  assert.match(run(cwd, ["init", "--registry", "missing.json", "--no-install", "--no-skills"], 1).stderr, /Registry not found/);
  assert.equal((await config()).registry, registry);
  const preview = run(cwd, ["init", "--registry", upstream.file, "--no-install", "--no-skills", "--dry-run"]);
  assert.match(preview.stdout, /Would change the registry in virtari\.json/);
  assert.equal((await config()).registry, registry);
  assert.match(run(cwd, ["init", "--registry", upstream.file, "--no-install", "--no-skills"]).stdout, /Changed the registry in virtari\.json from .* to .*upstream/);
  assert.equal((await config()).registry, upstream.file);
  assert.equal((await config()).target, "src/virtari");
});

test("skills sync refreshes untouched files and keeps edited ones until --overwrite", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["skills", "add", "virtari-react-button"]);
  const skill = path.join(cwd, ".agents/skills/virtari-react-button");
  const bundled = await readFile(path.join(skill, "SKILL.md"), "utf8");
  // An earlier release wrote api.md, the person edited SKILL.md and design.md.
  await writeFile(path.join(skill, "references/api.md"), "an earlier release\n");
  await recordAsInstalled(cwd, "skills", [".agents/skills/virtari-react-button/references/api.md"]);
  await writeFile(path.join(skill, "SKILL.md"), `${bundled}\nMy note.\n`);
  // An older layout kept a copy of a shared document here; this one was edited.
  await writeFile(path.join(skill, "references/color-system.md"), "my own colors\n");
  const owner = path.join(cwd, ".agents/skills/virtari-design-system/references");
  await writeFile(path.join(skill, "references/design-language.md"), await readFile(path.join(owner, "design-language.md"), "utf8"));

  const preview = run(cwd, ["skills", "sync", "--dry-run"]);
  assert.match(preview.stdout, /Would install .* \(1 files/);
  assert.equal(await readFile(path.join(skill, "references/api.md"), "utf8"), "an earlier release\n");
  const synced = run(cwd, ["skills", "sync"]);
  assert.match(synced.stdout, /1 skill files differ from this release and were left as they are[^\n]*\n {2}\.agents[\\/]skills[\\/]virtari-react-button[\\/]SKILL\.md\n/);
  assert.match(synced.stdout, /Removed 1 copies of shared documents/);
  assert.match(synced.stdout, /1 older copies of shared documents differ[^\n]*\n {2}.*color-system\.md\n/);
  assert.match(await readFile(path.join(skill, "SKILL.md"), "utf8"), /My note\.\n$/);
  assert.doesNotMatch(await readFile(path.join(skill, "references/api.md"), "utf8"), /an earlier release/);
  assert.equal(await readFile(path.join(skill, "references/color-system.md"), "utf8"), "my own colors\n");
  assert.equal(existsSync(path.join(skill, "references/design-language.md")), false);
  // skills add stops on the edit, as before, and a file with no record counts as edited.
  assert.match(run(cwd, ["skills", "add", "virtari-react-button"], 1).stderr, /Edited skill files would be overwritten:\n {2}.*SKILL\.md\n/);

  const forced = run(cwd, ["skills", "sync", "--overwrite"]);
  assert.match(forced.stdout, /\(1 files, /);
  assert.equal(await readFile(path.join(skill, "SKILL.md"), "utf8"), bundled);
  assert.equal(existsSync(path.join(skill, "references/color-system.md")), false);
  assert.match(run(cwd, ["skills", "sync"]).stdout, /\(0 files, \d+ unchanged\)\.\n$/);
});

test("skills installed before hashes were recorded are kept when they differ", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["skills", "add", "virtari-react-button"]);
  const file = path.join(cwd, ".agents/skills/virtari-react-button/SKILL.md");
  await writeFile(file, "older or edited, nobody knows\n");
  await rm(path.join(cwd, ".virtari"), { recursive: true });
  assert.match(run(cwd, ["skills", "sync"]).stdout, /1 skill files differ from this release/);
  assert.equal(await readFile(file, "utf8"), "older or edited, nobody knows\n");
  run(cwd, ["skills", "sync", "--overwrite"]);
  assert.match(await readFile(file, "utf8"), /^---\nname: virtari-react-button\n/);
});

const nativeRegistry = path.join(repositoryRoot, "native/registry.json");

test("init in a React Native project writes the native contract, and check runs the native rules", { skip: !existsSync(nativeRegistry) }, async (t) => {
  const cwd = await fixture(t);
  await writeFile(path.join(cwd, "package.json"), '{"name":"fixture","private":true,"dependencies":{"expo":"*","react-native":"*"}}\n');
  const check = (...args) => spawnSync(process.execPath, [cli, "check", ...args], { cwd, encoding: "utf8" });
  // Before anything is installed the web rules are not run on native code.
  await mkdir(path.join(cwd, "app"));
  await writeFile(path.join(cwd, "app/Home.tsx"), 'import { View } from "react-native";\nimport { useTheme } from "../src/virtari/lib/core";\nexport function Home() {\n  const theme = useTheme();\n  return <View style={{ gap: theme.spacing.stackGap, padding: theme.spacing.slotGap }} />;\n}\n');
  const early = check();
  assert.equal(early.status, 1);
  assert.match(early.stderr, /React Native project[\s\S]*virtari add virtari-ai/);
  assert.doesNotMatch(early.stdout + early.stderr, /VDS\d/);

  run(cwd, ["init", "--registry", nativeRegistry, "--no-install", "--skills-dir", "tools/skills", "--target", "app/ui"]);
  assert.equal(existsSync(path.join(cwd, "app/ui/styles")), false);
  const contract = await readFile(path.join(cwd, "AGENTS.md"), "utf8");
  assert.match(contract, /^<!-- virtari:ai:start -->\n## Virtari Native UI contract\n/);
  assert.match(contract, /tools\/skills\/virtari-react-native\/SKILL\.md/);
  assert.match(contract, /node app\/ui\/ai\/virtari-native-check\.mjs/);
  assert.doesNotMatch(contract, /--vds-|virtari-native:ai|\.agents\/skills|src\/virtari/);
  assert.ok(existsSync(path.join(cwd, "tools/skills/virtari-react-native/SKILL.md")));
  // Refreshing the skills keeps the native contract.
  run(cwd, ["skills", "sync"]);
  assert.equal(await readFile(path.join(cwd, "AGENTS.md"), "utf8"), contract);
  run(cwd, ["doctor"]);

  // The checker borrows the project's TypeScript.
  await mkdir(path.join(cwd, "node_modules"));
  await symlink(path.join(repositoryRoot, "node_modules/typescript"), path.join(cwd, "node_modules/typescript"), "junction");
  const passed = check("app");
  assert.equal(passed.status, 0, passed.stdout + passed.stderr);
  assert.match(passed.stdout, /Virtari check passed/);
  await writeFile(path.join(cwd, "app/Bad.tsx"), 'import { View } from "react-native";\nexport const Bad = () => <View style={{ padding: 13 }} />;\n');
  const failed = check("app", "--json");
  assert.equal(failed.status, 1);
  assert.deepEqual(JSON.parse(failed.stdout).findings.map((finding) => finding.rule), ["VDN002"]);
  assert.match(check("--rules").stdout, /^VDN001 /);
  assert.match(check("--platform", "web", "app/Bad.tsx").stdout, /VDS002/);
  assert.match(check("--platform", "ios").stderr, /Unknown platform/);
});

test("the native contract replaces a pasted copy, and a project without the item gets a short one", { skip: !existsSync(nativeRegistry) }, async (t) => {
  const pasted = await fixture(t);
  await writeFile(path.join(pasted, "package.json"), '{"name":"fixture","private":true,"dependencies":{"expo":"*"}}\n');
  await writeFile(path.join(pasted, "AGENTS.md"), `# Mine\n\n${await readFile(path.join(repositoryRoot, "native/ai/consumer/AGENTS.md"), "utf8")}`);
  run(pasted, ["init", "--registry", nativeRegistry, "--no-install"]);
  const merged = await readFile(path.join(pasted, "AGENTS.md"), "utf8");
  assert.match(merged, /^# Mine\n\n<!-- virtari:ai:start -->\n## Virtari Native UI contract/);
  assert.equal(merged.match(/## Virtari Native UI contract/g).length, 1);

  // skills add alone, as the native README shows it, then the item that carries the contract.
  const later = await fixture(t);
  await writeFile(path.join(later, "package.json"), '{"name":"fixture","private":true,"dependencies":{"react-native":"*"}}\n');
  run(later, ["skills", "add"]);
  const short = await readFile(path.join(later, "AGENTS.md"), "utf8");
  assert.match(short, /Virtari Native UI contract[\s\S]*npx virtari add virtari-ai/);
  assert.doesNotMatch(short, /--vds-/);
  run(later, ["init", "--registry", nativeRegistry, "--no-install", "--no-skills"]);
  assert.equal(existsSync(path.join(later, "src/virtari/ai")), false);
  run(later, ["add", "virtari-ai", "--no-install"]);
  assert.match(await readFile(path.join(later, "AGENTS.md"), "utf8"), /Hard rules\. Each is enforced by `node src\/virtari\/ai\/virtari-native-check\.mjs`/);

  // A web project that also depends on react-native keeps the web contract and the web check.
  const web = await fixture(t);
  await writeFile(path.join(web, "package.json"), '{"name":"fixture","private":true,"dependencies":{"react-native":"*"}}\n');
  run(web, ["init", "--registry", registry, "--no-install"]);
  assert.match(await readFile(path.join(web, "AGENTS.md"), "utf8"), /## Virtari UI contract/);
  await writeFile(path.join(web, "src/page.css"), ".page { padding: 13px; }\n");
  assert.match(spawnSync(process.execPath, [cli, "check", "src/page.css"], { cwd: web, encoding: "utf8" }).stdout, /VDS002/);
});

test("check skips the skills directory that virtari.json names", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install", "--skills-dir", "tools/skills"]);
  await mkdir(path.join(cwd, "tools/skills/virtari-design-system/references"), { recursive: true });
  await writeFile(path.join(cwd, "tools/skills/virtari-design-system/references/Sample.css"), ".sample { padding: 13px; }\n");
  const result = spawnSync(process.execPath, [cli, "check"], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout);
});

test("init without --registry in a React Native project asks for the native registry", async (t) => {
  const cwd = await fixture(t);
  await writeFile(path.join(cwd, "package.json"), '{"name":"fixture","private":true,"dependencies":{"expo":"*"}}\n');
  const stub = path.join(cwd, "fetch.mjs");
  await writeFile(stub, `globalThis.fetch = async (url) => { console.error("url:" + url); return new Response("", { status: 404 }); };`);
  const result = spawnSync(process.execPath, ["--import", pathToFileURL(stub).href, cli, "init", "--no-install", "--cwd", cwd], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /url:https:\/\/raw\.githubusercontent\.com\/itstheilya\/virtari-ui\/cli-v[\d.]+\/native\/registry\.json/);
  assert.match(result.stderr, /depends on react-native or expo[\s\S]*--registry/);
  assert.deepEqual((await readdir(cwd)).sort(), ["fetch.mjs", "package.json"]);
});

test("a project pinned to an older release is told so by add, diff and doctor", async (t) => {
  const cwd = await fixture(t);
  run(cwd, ["init", "--registry", registry, "--no-install", "--no-skills"]);
  run(cwd, ["add", "label", "--no-install"]);
  const configFile = path.join(cwd, "virtari.json");
  const config = JSON.parse(await readFile(configFile, "utf8"));
  assert.doesNotMatch(run(cwd, ["doctor"]).stderr, /follows Virtari/);

  // The old address answers with this repository's registry.
  const stub = path.join(cwd, "fetch.mjs");
  await writeFile(stub, `import { readFile } from "node:fs/promises";
globalThis.fetch = async (url) => new Response(await readFile(${JSON.stringify(`${repositoryRoot}/`)} + String(url).split("/cli-v0.1.0/")[1]));`);
  await writeFile(configFile, JSON.stringify({ ...config, registry: "https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v0.1.0/registry.json" }));
  const old = (...args) => spawnSync(process.execPath, ["--import", pathToFileURL(stub).href, cli, ...args, "--cwd", cwd], { encoding: "utf8" });

  const diff = old("diff", "label");
  assert.match(diff.stdout, /matches Virtari 0\.1\.0, not the current release/);
  assert.match(diff.stderr, /virtari init --registry \S+\/cli-v[\d.]+\/registry\.json/);
  assert.deepEqual(JSON.parse(old("diff", "label", "--json").stdout), []);
  assert.match(old("add", "label", "--no-install").stderr, /follows Virtari 0\.1\.0/);
  const doctor = old("doctor");
  assert.equal(doctor.status, 0);
  assert.match(doctor.stderr, /follows Virtari 0\.1\.0/);
});
