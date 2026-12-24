import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { tmpdir } from "node:os";
import { FOUNDATION, discoverPackages, exportsOf, moduleNodes, native, packageOf, read, readJson, repository, walk } from "../lib/packages.mjs";

const run = (script, ...args) => spawnSync(process.execPath, [path.join(native, "scripts", script), ...args], { encoding: "utf8", cwd: native });
const packages = discoverPackages();

test("generated files are current", () => {
  for (const script of ["build-ai.mjs", "build-registry.mjs"]) {
    const result = run(script, "--check");
    assert.equal(result.status, 0, result.stderr);
  }
});

test("package manifests cover every import and nothing else", () => {
  for (const entry of packages) {
    const manifest = readJson(path.join(entry.directory, "package.json"));
    const used = new Set(entry.files.filter((file) => !file.endsWith(".json")).flatMap((file) => moduleNodes(path.join(entry.directory, "src", file)).map((node) => node.text)).filter((name) => !name.startsWith(".")).map(packageOf));
    assert.deepEqual([...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.peerDependencies)].sort(), [...used].sort(), entry.id);
    assert.ok(Object.values(manifest.dependencies ?? {}).every((range) => range === "workspace:*"), entry.id);
    assert.ok(!Object.values(manifest.peerDependencies).includes("*"), `${entry.id} has a peer with no range`);
    assert.deepEqual(manifest.exports["."], "./src/index.ts");
    assert.match(manifest.version, /^\d+\.\d+\.\d+/);
  }
});

test("packages do not depend on each other in a circle", () => {
  const graph = new Map(packages.map((entry) => [entry.id, entry.internal]));
  const done = new Set();
  const visit = (id, trail) => {
    assert.ok(!trail.includes(id), `circle: ${[...trail, id].join(" → ")}`);
    if (done.has(id)) return;
    for (const next of graph.get(id) ?? []) visit(next, [...trail, id]);
    done.add(id);
  };
  for (const id of graph.keys()) visit(id, []);
});

test("every skill has valid front matter, and its links and skill names resolve", () => {
  const root = path.join(native, "ai/skills");
  const skills = new Set(walk(root).map((file) => file.split("/")[0]));
  for (const entry of packages) assert.ok(skills.has(`virtari-${entry.id}`), entry.id);
  for (const name of skills) {
    const text = read(path.join(root, name, "SKILL.md"));
    const [, declared, description] = /^---\nname: ([a-z0-9-]+)\ndescription: (".*")\n---\n/.exec(text) ?? [];
    assert.equal(declared, name);
    assert.ok(JSON.parse(description).length <= 1024, `${name} description is too long`);
    const files = walk(path.join(root, name));
    for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) assert.ok(files.includes(target), `${name} links to ${target}`);
    const known = new Set([...skills, ...packages.flatMap((entry) => entry.internal.map((id) => `virtari-${id}`)), "virtari-native-check"]);
    const steps = text.split("Related skills:")[0]; // Related packages are checked by build-ai.mjs --strict.
    for (const [mention] of steps.matchAll(/virtari-native-[a-z0-9-]+(?![\w./{])/g)) assert.ok(known.has(mention), `${name} mentions ${mention}`);
  }
});

test("the API reference lists every public export", () => {
  for (const entry of packages) {
    const api = read(path.join(native, "ai/skills", `virtari-${entry.id}`, "references/api.md"));
    for (const name of exportsOf(path.join(entry.directory, "src/index.ts")).out.keys()) assert.match(api, new RegExp(`export [^\\n]*\\b${name}\\b`), `${entry.id}: ${name}`);
  }
});

test("registry items are closed: no package imports left, every relative import and dependency is in the item's tree", () => {
  const registry = readJson(path.join(native, "registry.json"));
  const items = new Map(registry.items.map((item) => [item.name, item]));
  assert.equal(items.size, registry.items.length);
  const nameOf = (address) => address.slice(address.lastIndexOf("/") + 1);
  const targets = (name, seen = new Set()) => {
    if (seen.has(name)) return seen;
    assert.ok(items.has(name), `unknown item ${name}`);
    seen.add(name);
    for (const next of items.get(name).registryDependencies ?? []) targets(nameOf(next), seen);
    return seen;
  };
  for (const item of registry.items) {
    if (item.name === "virtari-ai") continue;
    const tree = [...targets(item.name)].map((name) => items.get(name));
    const installed = new Set(tree.flatMap((entry) => (entry.files ?? []).map((file) => file.target.slice(2))));
    const external = new Set(tree.flatMap((entry) => entry.dependencies ?? []).map((entry) => entry.slice(0, entry.lastIndexOf("@"))));
    for (const file of item.files ?? []) {
      if (!/\.tsx?$/.test(file.path)) continue;
      for (const { text } of moduleNodes(path.join(native, file.path))) {
        assert.ok(!text.startsWith("@virtari-packages/"), `${file.path} still imports ${text}`);
        if (!text.startsWith(".")) { assert.ok(["react", "react-native"].includes(packageOf(text)) || external.has(packageOf(text)), `${item.name} does not install ${text}`); continue; }
        const base = path.posix.join(path.posix.dirname(file.target.slice(2)), text);
        assert.ok([".ts", ".tsx", "/index.ts", "/index.tsx", ""].some((end) => installed.has(base + end)), `${file.path} imports ${text}, which is not installed`);
      }
    }
  }
  for (const entry of packages) assert.ok(items.has(FOUNDATION.has(entry.id) ? `virtari-${entry.short}` : entry.short), entry.id);
});

test("the Virtari CLI installs from the registry into an app", (t) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "virtari-native-app-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(path.join(cwd, "package.json"), '{"name":"app","private":true,"dependencies":{"expo":"~58.1.5","react":"19.3.0","react-native":"0.88.2"}}');
  const cli = (...args) => spawnSync(process.execPath, [path.join(repository, "packages/cli/bin/virtari.mjs"), ...args, "--cwd", cwd], { encoding: "utf8" });
  for (const args of [["init", "--registry", path.join(native, "registry.json"), "--no-skills", "--no-install"], ["add", "button", "card", "virtari-ai", "--no-install"], ["doctor"]]) {
    const result = cli(...args);
    assert.equal(result.status, 0, `${args[0]}: ${result.stdout}${result.stderr}`);
  }
  const files = walk(cwd);
  for (const file of ["src/virtari/components/button/index.ts", "src/virtari/lib/core/index.ts", "src/virtari/LICENSE", "scripts/virtari-native-check.mjs", ".agents/skills/virtari-native-design-system/SKILL.md", "docs/virtari-native/AGENTS.md"]) assert.ok(files.includes(file), file);
  assert.ok(readJson(path.join(cwd, "package.json")).dependencies["react-native-reanimated"]);
});
