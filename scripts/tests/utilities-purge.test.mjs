import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { collectUtilityClasses, purgeUtilities } from "../../packages/utilities/purge.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const full = readFileSync(path.join(root, "packages", "utilities", "src", "index.css"), "utf8");

test("finds plain, responsive and fraction classes in source text", () => {
  const used = collectUtilityClasses('<div className="vds-u-flex md:vds-u-grid 2xl:vds-u-w-1/2 vds-u-p-0-5">vds-u-hidden.</div>');
  assert.deepEqual([...used].sort(), ["2xl:vds-u-w-1/2", "md:vds-u-grid", "vds-u-flex", "vds-u-hidden", "vds-u-p-0-5"]);
});

test("keeps exactly the used rules and drops the blocks left empty", () => {
  const used = new Set(["vds-u-flex", "md:vds-u-grid", "2xl:vds-u-w-1/2"]);
  const { css, kept, removed } = purgeUtilities(full, used);
  assert.equal(kept, 3);
  assert.ok(removed > 1000);
  assert.match(css, /\.vds-u-flex \{ display: flex; \}/);
  assert.match(css, /@media \(min-width: 768px\) \{\n\.md\\:vds-u-grid \{ display: grid; \}/);
  assert.match(css, /\.\\32 xl\\:vds-u-w-1\\\/2 \{ inline-size: 50%; \}/);
  assert.doesNotMatch(css, /vds-u-block/);
  assert.doesNotMatch(css, /min-width: 640px/);
  assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length);
});

test("a safelist pattern keeps classes the scan cannot see", () => {
  const { css, kept } = purgeUtilities(full, new Set(), { safelist: [/^vds-u-gap-[12]$/] });
  assert.equal(kept, 2);
  assert.match(css, /\.vds-u-gap-1 \{/);
  assert.match(css, /\.vds-u-gap-2 \{/);
});

test("keeping every class changes nothing, and other rules are left alone", () => {
  const { css, removed } = purgeUtilities(full, new Set(), { safelist: [/./] });
  assert.equal(removed, 0);
  assert.equal(css, full);
  const other = ".vds-button { color: red; }\n";
  assert.equal(purgeUtilities(other, new Set()).css, other);
});
