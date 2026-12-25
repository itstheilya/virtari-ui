import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/* A server or a converter loads this package without the editor: nothing it reaches may ask for React, react-native or a package with components. */
const PACKAGES = path.join(__dirname, "../..");
const ALLOWED = ["native-editor-formats", "native-editor-document"];

function reach(entry: string): { files: string[]; outside: string[] } {
  const files = new Set<string>(), outside = new Set<string>(), queue = [entry];
  while (queue.length) {
    const file = queue.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/(?:from\s+|import\s*\(\s*|require\s*\(\s*|^import\s+)["']([^"']+)["']/gm)) {
      const name = match[1]!;
      if (name.startsWith(".")) {
        const base = path.resolve(path.dirname(file), name);
        const found = [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find((candidate) => existsSync(candidate));
        if (found) queue.push(found); else outside.add(name);
      } else if (name.startsWith("@virtari-packages/") && ALLOWED.includes(name.slice(18))) queue.push(path.join(PACKAGES, name.slice(18), "src/index.ts"));
      else outside.add(name);
    }
  }
  return { files: [...files], outside: [...outside] };
}

test.each(ALLOWED)("%s reaches no React, no react-native and no component", (id) => {
  const { files, outside } = reach(path.join(PACKAGES, id, "src/index.ts"));
  expect(outside).toEqual([]);
  expect(files.length).toBeGreaterThan(5);
  expect(files.filter((file) => file.endsWith(".tsx"))).toEqual([]);
});
