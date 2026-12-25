/*
 * Every shared document through every editor, in a real browser.
 *
 * A document is opened with `openDocument`, saved for a web editor with
 * `saveDocument`, loaded into that editor in Chromium, left alone, read back
 * from the editor, opened again and compared with what went in. Every pair of
 * editors, both ways: the native document to the Lexical editor and back, to
 * the Yoopta editor and back, and from one web editor to the other.
 *
 *   node --test editor-documents/tests/every-editor.browser.test.mjs
 *
 * It prints a table of what each path keeps; with EDITOR_DOCUMENTS_DETAIL=1 also
 * every block that came back different. It needs Playwright's Chromium,
 * which the repository does not install; without it the suite is skipped.
 */
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { buildHarness as buildLexical, loadChromium } from "../../packages/react-editor/tests/build.mjs";
import { buildHarness as buildYoopta } from "../../packages/react-yoopta-editor/tests/build.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..", "..");
const documents = join(here, "..");
const read = (name) => readFileSync(join(documents, name), "utf8");
const list = (folder, pattern) => readdirSync(join(documents, folder)).filter((name) => pattern.test(name)).sort().map((name) => `${folder}/${name}`);
const shared = [...list("native", /\.json$/), ...list("lexical", /\.json$/), ...list("yoopta", /\.json$/), ...list("html", /\.html$/), ...list("old", /\.(json|html)$/)];

/** The converters, bundled for Node from their source: they need no React. */
async function loadFormats() {
  const packageRequire = createRequire(join(root, "packages/react-editor/package.json"));
  const esbuild = createRequire(packageRequire.resolve("tsup"))("esbuild");
  const outfile = join(mkdtempSync(join(tmpdir(), "vds-formats-")), "formats.mjs");
  const source = (id) => join(root, "native/packages", id, "src/index.ts");

  await esbuild.build({
    alias: { "@virtari-packages/native-editor-document": source("native-editor-document") },
    bundle: true,
    entryPoints: [source("native-editor-formats")],
    format: "esm",
    logLevel: "silent",
    outfile,
    platform: "node",
  });
  return import(pathToFileURL(outfile).href);
}

/** A document as a reader sees it: without ids, which every reader makes new, and without what it carries for one format. */
const plain = (value) => JSON.parse(JSON.stringify(value, (key, item) => (key === "id" || key === "source" ? undefined : item)));
const stable = (value) => JSON.stringify(value, (_key, item) => (item && typeof item === "object" && !Array.isArray(item) ? Object.fromEntries(Object.keys(item).sort().map((key) => [key, item[key]])) : item));
const isEmptyLine = (block) => block?.type === "paragraph" && !block.text && !block.indent && !block.align;

/**
 * The Lexical editor makes a link of an address written out in the text when it opens a document. Such a link, where none
 * went in, is the editor's doing and takes nothing away, so it is not counted as a difference.
 */
function withoutAutoLinks(block, was) {
  if (!block.marks || !was) return block;
  const had = (mark) => (was.marks ?? []).some((other) => other.type === "link" && other.start < mark.end && other.end > mark.start);
  const typed = (mark) => { const words = block.text.slice(mark.start, mark.end); return mark.href === words || mark.href === `https://${words}` || mark.href === `mailto:${words}`; };
  const marks = block.marks.filter((mark) => !(mark.type === "link" && typed(mark) && !had(mark)));
  const { marks: _marks, ...rest } = block;

  return marks.length ? { ...rest, marks } : rest;
}

/** How much of `before` is in `after`: blocks that are the same, and the fields that differ on the rest. */
function compare(before, after) {
  const a = plain(before).blocks, b = plain(after).blocks.map((block, index) => withoutAutoLinks(block, a[index]));
  // The Lexical editor keeps an empty line at the end to type on. It is not part of the document.
  while (b.length > a.length && isEmptyLine(b.at(-1))) b.pop();
  const left = new Map();
  for (const block of b) left.set(stable(block), (left.get(stable(block)) ?? 0) + 1);
  let kept = 0;
  const lost = new Set();
  a.forEach((block, index) => {
    const key = stable(block);
    if (left.get(key)) { left.set(key, left.get(key) - 1); kept++; return; }
    const other = b[index] ?? {};
    for (const field of new Set([...Object.keys(block), ...Object.keys(other)])) if (stable(block[field]) !== stable(other[field])) lost.add(`${block.type}.${field}`);
    if (process.env.EDITOR_DOCUMENTS_DETAIL) console.log(`  went in:  ${stable(block)}\n  came out: ${stable(other)}`);
  });
  if (b.length !== a.length) lost.add(`${a.length} blocks became ${b.length}`);
  return { kept, total: a.length, lost: [...lost] };
}

const chromium = await loadChromium();
const PATHS = [
  ["native → Lexical → native", ["lexical"]],
  ["native → Yoopta → native", ["yoopta"]],
  ["Lexical → Yoopta (native → Lexical → Yoopta → native)", ["lexical", "yoopta"]],
  ["Yoopta → Lexical (native → Yoopta → Lexical → native)", ["yoopta", "lexical"]],
];

describe("every shared document through every editor", { skip: chromium ? false : "Playwright is not installed" }, () => {
  let browser, formats;
  const pages = {};
  const problems = [];
  const rows = [];

  before(async () => {
    formats = await loadFormats();
    browser = await chromium.launch();
    for (const [name, build] of [["lexical", buildLexical], ["yoopta", buildYoopta]]) {
      const { script, styles } = await build();
      const page = await (await browser.newContext()).newPage();

      page.on("pageerror", (error) => problems.push(`${name}: ${error.message}`));
      // The documents name addresses that must never be fetched.
      await page.route(/^https?:/, (route) => route.abort());
      await page.setContent(`<!doctype html><html data-theme="light"><head><meta charset="utf-8"><style>${styles}</style></head><body></body></html>`);
      await page.addScriptTag({ path: script });
      pages[name] = page;
    }
  });

  after(async () => {
    await browser?.close();
    const width = Math.max(...rows.map((row) => row[0].length));

    console.log("\nWhat each path keeps (blocks that come back the same, of all blocks):\n");
    console.log(`${"document".padEnd(width)}  N→L→N   N→Y→N   L→Y     Y→L     own format`);
    for (const [name, ...cells] of rows) console.log(`${name.padEnd(width)}  ${cells.map((cell) => cell.padEnd(7)).join(" ")}`);
    console.log("\nN native, L Lexical (react-editor), Y Yoopta. `own format`: a web document opened, saved in its format, loaded into its editor and read back, compared key for key.\n");
  });

  /** What the Lexical editor holds after it opened a stored document: its own `onChange` value. */
  async function throughLexical(stored) {
    const errors = await pages.lexical.evaluate((value) => window.harness.mount({ initialValue: value, initialValueFormat: "json" }), stored);

    assert.deepEqual(errors, [], "react-editor opened the document without an error");
    return JSON.parse(await pages.lexical.evaluate(() => window.harness.json()));
  }

  /** What the Yoopta editor holds after it opened a stored document, read from the editor itself: nothing is typed. */
  async function throughYoopta(stored) {
    await pages.yoopta.evaluate((value) => window.harness.mount({ value }), stored);
    const value = await pages.yoopta.evaluate(() => window.harness.current());

    assert.ok(value, "the Yoopta editor holds a value");
    return JSON.parse(value);
  }

  const through = (format, stored) => (format === "lexical" ? throughLexical(stored) : throughYoopta(stored));

  for (const name of shared) {
    test(name, async () => {
      problems.length = 0;
      const text = read(name);
      const opened = formats.openDocument(text);
      const row = [name], differences = [];

      assert.ok(opened.value.blocks.length > 0);
      for (const [label, steps] of PATHS) {
        let value = opened.value;

        for (const format of steps) value = formats.openDocument(await through(format, formats.saveDocument(value, format))).value;
        const { kept, total, lost } = compare(opened.value, value);

        row.push(`${kept}/${total}`);
        if (lost.length) differences.push(`${label}: ${lost.join(", ")}`);
      }
      // A web document in its own editor: what the editor returns is what was stored.
      if (opened.format === "lexical" || opened.format === "yoopta") {
        const stored = JSON.parse(text), saved = formats.saveDocument(opened.value, opened.format);
        const back = await through(opened.format, saved);
        const trimmed = opened.format === "lexical" ? withoutTypingLine(back, stored) : back;

        const same = isDeepStrictEqual(saved, stored) && isDeepStrictEqual(withoutCaretStyle(trimmed), withoutCaretStyle(stored));

        row.push(same ? "same" : "differs");
        if (!same && process.env.EDITOR_DOCUMENTS_DETAIL) console.log(`  own format: ${firstDifference(withoutCaretStyle(trimmed), withoutCaretStyle(stored))}`);
        if (!same) differences.push("own format: the editor does not return what was stored");
      } else row.push("-");
      rows.push(row);
      assert.deepEqual(differences, [], "every block comes back as it went in, on every path");
      assert.deepEqual(problems, [], "no error in the page");
    });
  }
});

/** The empty line the Lexical editor keeps at the end to type on, left out when the stored document had none. */
function withoutTypingLine(state, stored) {
  const children = [...state.root.children], last = children.at(-1), had = stored.root.children.at(-1);
  const empty = (node) => node?.type === "paragraph" && node.children.length === 0;

  if (children.length > stored.root.children.length && empty(last) && !empty(had)) children.pop();
  return { ...state, root: { ...state.root, children } };
}

/**
 * A stored Lexical document without what the editor makes by itself when it opens one, none of which changes what the
 * document says: the style of the next character, cached on each element; the pieces a code block is cut into to color
 * it; and the link it makes of an address written out in the text.
 */
function withoutCaretStyle(value) {
  if (Array.isArray(value)) return joinText(value.flatMap((item) => (item?.type === "autolink" && Array.isArray(item.children) ? item.children : [item])).map(withoutCaretStyle));
  if (!value || typeof value !== "object") return value;
  const { textFormat: _format, textStyle: _style, ...rest } = value;

  if (rest.type === "code" && Array.isArray(rest.children)) {
    const text = rest.children.map((child) => (child.type === "linebreak" ? "\n" : child.type === "tab" ? "\t" : child.text ?? "")).join("");

    return { ...rest, children: [text] };
  }
  return Object.fromEntries(Object.entries(rest).map(([key, item]) => [key, withoutCaretStyle(item)]));
}

/** Text nodes that follow each other and differ only in their text, as one: the editor splits and joins them freely. */
function joinText(nodes) {
  const out = [];

  for (const node of nodes) {
    const last = out.at(-1);
    const alike = (a, b) => a?.type === "text" && b?.type === "text" && isDeepStrictEqual({ ...a, text: "" }, { ...b, text: "" });

    if (alike(last, node)) out[out.length - 1] = { ...last, text: last.text + node.text };
    else out.push(node);
  }
  return out;
}

/** Where two values first differ, for the detail output. */
function firstDifference(a, b, path = "") {
  if (isDeepStrictEqual(a, b)) return "";
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return `${path}: ${JSON.stringify(b)} became ${JSON.stringify(a)}`;
  for (const key of new Set([...Object.keys(b), ...Object.keys(a)])) {
    const found = firstDifference(a[key], b[key], `${path}/${key}`);

    if (found) return found;
  }
  return path;
}
