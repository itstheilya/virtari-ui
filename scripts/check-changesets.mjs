import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A changeset for a package outside this workspace, such as a native one, stops the release job on main.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const names = new Set(["packages", "apps"].flatMap((folder) => fs.readdirSync(path.join(root, folder))
  .map((name) => path.join(root, folder, name, "package.json"))
  .filter((file) => fs.existsSync(file))
  .map((file) => JSON.parse(fs.readFileSync(file, "utf8")).name)));
const failures = [];
const files = fs.readdirSync(path.join(root, ".changeset")).filter((name) => name.endsWith(".md") && name !== "README.md");
for (const name of files) {
  const [, header = ""] = /^---\r?\n([\s\S]*?)\r?\n?---/.exec(fs.readFileSync(path.join(root, ".changeset", name), "utf8")) ?? [];
  for (const [, entry] of header.matchAll(/^\s*["']?([^"':\s]+)["']?\s*:/gm)) {
    if (!names.has(entry)) failures.push(`.changeset/${name} names ${entry}, which is not in this workspace.`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`[changesets] ${files.length} changesets name packages of this workspace.`);
