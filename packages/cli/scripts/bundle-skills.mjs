// The skills are generated once, into ai/skills at the repository root. The
// published package needs its own copy in skills/, so packing makes one
// (prepack) and removes it again (postpack, with --clean).
import { cp, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(packageRoot, "../../ai/skills");
const destination = path.join(packageRoot, "skills");

await rm(destination, { recursive: true, force: true });
if (!process.argv.includes("--clean")) {
  if (!existsSync(path.join(source, "index.json"))) throw new Error("ai/skills is missing. Run pnpm ai:build at the repository root before packing the CLI.");
  await cp(source, destination, { recursive: true });
  const index = JSON.parse(await readFile(path.join(destination, "index.json"), "utf8"));
  for (const { name } of index) if (!existsSync(path.join(destination, name, "SKILL.md"))) throw new Error(`Skill ${name} is in the index and has no SKILL.md.`);
  console.log(`Bundled ${index.length} skills into packages/cli/skills.`);
}
