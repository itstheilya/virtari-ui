/* Copies source that web and native share from ../packages/<name>/src, subfolders included, so an app that installs the native package gets it as source with the rest. */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { native, walk } from "./packages.mjs";

/**
 * Writes native/packages/native-<name>/src from packages/<name>/src, or with `--check`
 * fails when the copy is stale. `script` is the file to name in the message.
 */
export function copyCore(name, script) {
  const from = path.join(native, "../packages", name, "src"), to = path.join(native, "packages", `native-${name}`, "src");
  const note = `/* Generated from packages/${name}/src. Do not edit. */\n`;
  const wanted = new Map(walk(from).map((file) => [file, note + fs.readFileSync(path.join(from, file), "utf8")]));
  const present = walk(to);
  const stale = [
    ...[...wanted].filter(([file, text]) => !present.includes(file) || fs.readFileSync(path.join(to, file), "utf8") !== text).map(([file]) => file),
    ...present.filter((file) => !wanted.has(file)),
  ];

  if (process.argv.includes("--check")) {
    if (stale.length) {
      console.error(`native-${name} is not current. Run \`node scripts/${script}\`.\n${stale.join("\n")}`);
      process.exitCode = 1;
    } else console.log(`native-${name} is current.`);
    return;
  }
  // Only what changed is written, so a running bundler or test watcher reloads only that.
  for (const file of present.filter((file) => !wanted.has(file))) fs.rmSync(path.join(to, file));
  for (const [file, text] of wanted) {
    if (!stale.includes(file)) continue;
    fs.mkdirSync(path.dirname(path.join(to, file)), { recursive: true });
    fs.writeFileSync(path.join(to, file), text);
  }
  for (const folder of fs.existsSync(to) ? fs.readdirSync(to, { recursive: true, withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => path.join(entry.parentPath, entry.name)).sort().reverse() : []) {
    if (!fs.readdirSync(folder).length) fs.rmdirSync(folder);
  }
  console.log(`Copied ${wanted.size} files to native-${name}${stale.length ? `, ${stale.length} of them changed` : ""}.`);
}
