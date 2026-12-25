import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootLicense = await readFile(path.join(root, "LICENSE"), "utf8");
const cliLicense = await readFile(path.join(root, "packages/cli/LICENSE"), "utf8");
const manifest = JSON.parse(await readFile(path.join(root, "packages/cli/package.json"), "utf8"));
const failures = [];

if (rootLicense.replace(/\r\n/g, "\n") !== cliLicense.replace(/\r\n/g, "\n")) failures.push("packages/cli/LICENSE must match the repository LICENSE.");
if (manifest.license !== "MIT") failures.push("The CLI package manifest must declare the MIT license.");
if (!/^MIT License\r?\n/.test(rootLicense) || !rootLicense.includes("Permission is hereby granted")) failures.push("The repository LICENSE must contain the canonical MIT grant.");
if (manifest.name !== "virtari") failures.push("The public CLI package name must remain virtari.");
if (manifest.bin?.virtari !== "bin/virtari.mjs") failures.push("The published virtari command must point to bin/virtari.mjs.");
if (!manifest.files?.includes("skills")) failures.push("The CLI package must publish the generated skill bundle.");
if (!manifest.scripts?.prepack?.includes("bundle-skills.mjs")) failures.push("The CLI package must bundle ai/skills in its prepack script.");
// The skills live once, in ai/skills. Pack the package the way a release does and
// look at what the archive would hold.
try {
  const routerSkill = await readFile(path.join(root, "ai/skills/virtari-design-system/SKILL.md"), "utf8");
  if (!routerSkill.includes("Discover before implementation")) failures.push("The published router skill must enforce discovery before implementation.");
  const index = JSON.parse(await readFile(path.join(root, "ai/skills/index.json"), "utf8"));
  const pack = spawnSync("npm", ["pack", "--dry-run", "--json"], { cwd: path.join(root, "packages/cli"), encoding: "utf8", shell: process.platform === "win32" });
  if (pack.status !== 0) throw new Error(pack.stderr || "npm pack failed");
  const packed = new Set(JSON.parse(pack.stdout.slice(pack.stdout.indexOf("[")))[0].files.map((file) => file.path));
  if (!packed.has("skills/index.json")) failures.push("The packed CLI does not contain skills/index.json.");
  const missing = index.filter((skill) => !packed.has(`skills/${skill.name}/SKILL.md`));
  if (missing.length) failures.push(`The packed CLI lacks ${missing.length} skills, for example ${missing[0].name}.`);
  for (const skill of index) for (const required of skill.requires ?? []) if (!index.some((entry) => entry.name === required)) failures.push(`${skill.name} requires ${required}, which is not in the bundle.`);
} catch (error) {
  failures.push(`The skill bundle could not be packed: ${error.message}`);
}
if (manifest.repository?.url !== "git+https://github.com/itstheilya/virtari-ui.git") failures.push("The npm repository URL must exactly identify the publishing GitHub repository.");
const tag = process.env.GITHUB_REF_NAME;
if (tag?.startsWith("cli-v") && tag !== `cli-v${manifest.version}`) failures.push(`Tag ${tag} does not match CLI version ${manifest.version}.`);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Virtari CLI ${manifest.version} is eligible for public publication.`);
}
