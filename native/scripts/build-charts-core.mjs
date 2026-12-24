#!/usr/bin/env node
/*
 * Copies the chart code that web and native share from ../packages/charts-core,
 * so an app that installs the charts gets it as source with the rest.
 *
 *   node scripts/build-charts-core.mjs            write
 *   node scripts/build-charts-core.mjs --check    fail when the copy is stale
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const native = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.join(native, "../packages/charts-core/src"), to = path.join(native, "packages/native-charts-core/src");
const NOTE = "/* Generated from packages/charts-core/src. Do not edit. */\n";

const wanted = new Map(fs.readdirSync(from).sort().map((file) => [file, NOTE + fs.readFileSync(path.join(from, file), "utf8")]));
const present = fs.existsSync(to) ? fs.readdirSync(to) : [];
const stale = [
  ...[...wanted].filter(([file, text]) => !present.includes(file) || fs.readFileSync(path.join(to, file), "utf8") !== text).map(([file]) => file),
  ...present.filter((file) => !wanted.has(file)),
];

if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(`native-charts-core is not current. Run \`node scripts/build-charts-core.mjs\`.\n${stale.join("\n")}`);
    process.exitCode = 1;
  } else console.log("native-charts-core is current.");
} else {
  fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(to, { recursive: true });
  for (const [file, text] of wanted) fs.writeFileSync(path.join(to, file), text);
  console.log(`Copied ${wanted.size} files to native-charts-core.`);
}
