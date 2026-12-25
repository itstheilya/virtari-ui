import { cp, mkdir, readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The source registry as a map of items, with the bytes each item copies. */
export async function loadRegistry() {
  const registry = JSON.parse(await readFile(path.join(root, "registry.json"), "utf8"));
  const items = new Map(registry.items.map((item) => [item.name, item]));
  const ownBytes = new Map();
  for (const item of registry.items) {
    let total = 0;
    for (const file of item.files ?? []) total += (await stat(path.join(root, file.path))).size;
    ownBytes.set(item.name, total);
  }
  const closure = (name, seen = new Set()) => {
    if (seen.has(name)) return seen;
    const item = items.get(name);
    if (!item) throw new Error(`Unknown registry item ${name}`);
    seen.add(name);
    for (const address of item.registryDependencies ?? []) closure(address.split("#")[0].split("/").at(-1), seen);
    return seen;
  };
  return { registry, items, ownBytes, closure };
}

function packageDirectory(name) {
  if (name.startsWith("primitive-")) return "primitives";
  if (name.startsWith("util-")) return "utils";
  if (name.startsWith("surface-")) return name;
  if (name.startsWith("virtari-")) return name.slice(8);
  return `react-${name}`;
}

export function loadEsbuild() {
  const require = createRequire(path.join(root, "package.json"));
  try {
    return require("esbuild");
  } catch {
    return createRequire(require.resolve("tsup"))("esbuild");
  }
}

/**
 * Copies the named items and everything they depend on into `app`, the way
 * the CLI installs them. Returns the copied file paths with their items.
 */
export async function installSource({ items, closure }, names, app) {
  const owner = new Map();
  const all = new Set();
  for (const name of names) closure(name, all);
  for (const each of all) {
    for (const file of items.get(each).files ?? []) {
      const target = path.join(app, file.target.slice(2));
      await mkdir(path.dirname(target), { recursive: true });
      await cp(path.join(root, file.path), target);
      owner.set(target, each);
    }
  }
  return owner;
}

/** Resolves an npm import of installed source from the package that declares it. */
export function packageDependencies(owner, bundled = []) {
  return {
    name: "package-dependencies",
    setup(build) {
      build.onResolve({ filter: /^[^./]/ }, async (args) => {
        if (args.pluginData?.skip) return null;
        const bundledName = bundled.find((name) => args.path === name || args.path.startsWith(`${name}/`));
        const from = owner.get(args.importer);
        if (!from && !bundledName) return null;
        return build.resolve(args.path, {
          kind: args.kind,
          resolveDir: bundledName ? path.join(root, "apps", "docs") : path.join(root, "packages", packageDirectory(from)),
          pluginData: { skip: true },
        });
      });
    },
  };
}
