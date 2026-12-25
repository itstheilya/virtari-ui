#!/usr/bin/env node
// Writes a copy of the utilities stylesheet that holds only the vds-u-*
// classes an application names in its source.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const className = /(?:[a-z0-9]+:)?vds-u-[a-z0-9/.-]+/g;
const skippedDirectories = new Set(["node_modules", ".git", "dist", "build", ".next", ".turbo", "coverage"]);
const contentFile = /\.(?:[cm]?[jt]sx?|html?|vue|svelte|astro|mdx?|php|erb|hbs|njk|twig)$/;

/** Every utility class name found in a piece of source text. */
export function collectUtilityClasses(text, into = new Set()) {
  for (const match of text.matchAll(className)) into.add(match[0].replace(/[./-]+$/, ""));
  return into;
}

/** Every utility class name found in the given files and directories. */
export function collectFromPaths(paths, into = new Set()) {
  for (const entry of paths) {
    const stats = statSync(entry);
    if (stats.isDirectory()) {
      const children = readdirSync(entry, { withFileTypes: true })
        .filter((child) => !(child.isDirectory() && skippedDirectories.has(child.name)))
        .map((child) => path.join(entry, child.name));
      collectFromPaths(children, into);
    } else if (contentFile.test(entry)) {
      collectUtilityClasses(readFileSync(entry, "utf8"), into);
    }
  }
  return into;
}

/**
 * Removes every utility rule whose class is not in `used` and does not match
 * a `safelist` pattern. Rules that are not utilities are kept as they are.
 */
export function purgeUtilities(css, used, { safelist = [] } = {}) {
  let kept = 0;
  let removed = 0;
  let result = css.replace(/\.((?:\\[0-9a-fA-F]{1,6} ?|\\.|[A-Za-z0-9_-])+)\s*\{[^{}]*\}[ \t]*\n?/g, (rule, selector) => {
    const name = selector
      .replace(/\\([0-9a-fA-F]{1,6}) ?/g, (_escape, code) => String.fromCodePoint(Number.parseInt(code, 16)))
      .replace(/\\(.)/g, "$1");
    if (!name.includes("vds-u-")) return rule;
    if (used.has(name) || safelist.some((pattern) => pattern.test(name))) {
      kept += 1;
      return rule;
    }
    removed += 1;
    return "";
  });
  for (let previous = ""; previous !== result;) {
    previous = result;
    result = result.replace(/@(?:media|layer|supports|container)[^{};]*\{\s*\}[ \t]*\n?/g, "");
  }
  return { css: result.replace(/\n{3,}/g, "\n\n"), kept, removed };
}

function main(argv) {
  const content = [];
  const safelist = [];
  let cssPath = fileURLToPath(new URL("./dist/utilities.css", import.meta.url));
  let outPath;
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "--css") cssPath = argv[++index];
    else if (arg === "--out") outPath = argv[++index];
    else if (arg === "--safelist") safelist.push(new RegExp(argv[++index]));
    else if (arg === "--help" || arg === "-h") content.length = 0, index = argv.length;
    else if (arg.startsWith("--")) throw new Error(`Unknown option ${arg}`);
    else content.push(arg);
  }
  if (!content.length) {
    console.log("Usage: virtari-utilities-purge <source file or directory>... [--css <utilities.css>] [--out <file>] [--safelist <regular expression>]");
    console.log("Writes the utilities stylesheet with only the vds-u-* classes found in the sources. Without --out it prints the stylesheet.");
    return;
  }
  const used = collectFromPaths(content);
  const { css, kept, removed } = purgeUtilities(readFileSync(cssPath, "utf8"), used, { safelist });
  if (!outPath) {
    process.stdout.write(css);
    return;
  }
  writeFileSync(outPath, css);
  console.error(`Kept ${kept} of ${kept + removed} utility rules in ${outPath} (${Buffer.byteLength(css)} bytes).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
