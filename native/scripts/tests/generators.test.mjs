import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { tmpdir } from "node:os";
import { FOUNDATION, discoverPackages, moduleNodes, native, packageOf, read, readJson, repository, ts, walk } from "../lib/packages.mjs";
import { emitTokens, readGenerated } from "../lib/tokens-emit.mjs";

const run = (script, ...args) => spawnSync(process.execPath, [path.join(native, "scripts", script), ...args], { encoding: "utf8", cwd: native });
const packages = discoverPackages();

test("generated files are current", () => {
  for (const script of ["build-packages.mjs", "build-registry.mjs"]) {
    const result = run(script, "--check");
    assert.equal(result.status, 0, result.stderr);
  }
});

test("the generated tokens are written as the emitter writes them, with OLED as what it changes from dark", () => {
  const file = path.join(native, "packages/native-tokens/src/generated.ts");
  const values = readGenerated(ts, file);
  assert.equal(emitTokens(values), read(file));
  assert.deepEqual(Object.keys(values.colors["dark-oled"]), Object.keys(values.colors.dark));
  assert.equal(values.colors["dark-oled"].bg, "#000000");
  assert.match(read(file), /"dark-oled": \{\n\s+\.\.\.colorsDark,/);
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
  for (const file of ["src/virtari/components/button/index.ts", "src/virtari/lib/core/index.ts", "src/virtari/LICENSE", "src/virtari/ai/virtari-native-check.mjs", "src/virtari/ai/AGENTS.md"]) assert.ok(files.includes(file), file);
  assert.ok(readJson(path.join(cwd, "package.json")).dependencies["react-native-reanimated"]);
});
