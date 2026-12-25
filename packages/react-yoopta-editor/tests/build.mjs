/* Bundles the test page. esbuild comes with tsup, which this package already builds with. */
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..", "..", "..");
const packageRequire = createRequire(join(here, "..", "package.json"));
const esbuild = createRequire(packageRequire.resolve("tsup"))("esbuild");

export async function buildHarness() {
  const outdir = mkdtempSync(join(tmpdir(), "vds-yoopta-test-"));

  await esbuild.build({
    absWorkingDir: here,
    bundle: true,
    define: { "process.env.NODE_ENV": '"development"' },
    entryPoints: [join(here, "harness.tsx")],
    format: "iife",
    jsx: "automatic",
    // The package's own styles are added to the page as they are.
    loader: { ".css": "empty", ".woff": "empty", ".woff2": "empty", ".ttf": "empty" },
    logLevel: "silent",
    outfile: join(outdir, "harness.js"),
  });

  const styles = [
    join(root, "packages/tokens/dist/tokens.css"),
    join(here, "../src/YooptaEditor.tokens.css"),
    join(here, "../src/YooptaEditor.css"),
  ]
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");

  return { script: join(outdir, "harness.js"), styles };
}

/** Playwright is not a dependency of the repository; it is used where the machine has it. */
export async function loadChromium() {
  const candidates = [packageRequire];

  try {
    const { execFileSync } = await import("node:child_process");
    const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();

    candidates.push(createRequire(join(globalRoot, "noop.js")));
  } catch {
    // No npm: only the local one can be found.
  }
  for (const require of candidates) {
    try {
      return require("playwright").chromium;
    } catch {
      // Try the next place.
    }
  }
  return null;
}
