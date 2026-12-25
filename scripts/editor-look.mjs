#!/usr/bin/env node
/*
 * Measures that one document looks the same in every editor, by the rules of docs/editor-content.md.
 *
 * It renders editor-documents/native/full.json in Chromium in react-editor, react-yoopta-editor, native-editor, native-editor-rich
 * and RichText (the native ones through react-native-web), while editing and while reading, and compares block by block and mark by
 * mark what the browser computed: typeface, size, weight, line height, color, fill, edges, corners, the room inside a box, where the
 * text starts and the distance to the block before.
 *
 *   cd native && npx expo start --web --port 8093 --offline     (once, keep it running; Metro serves the native editors)
 *   node scripts/editor-look.mjs                                 light, tonal, left to right, 1280 and 390 wide
 *   node scripts/editor-look.mjs --all                           light and dark, every surface style, both directions
 *   node scripts/editor-look.mjs --theme dark --style glass --dir rtl --width 390
 *   node scripts/editor-look.mjs --shots /tmp/look               also saves the editors side by side, at scale 2
 *   --debug "document.querySelector('h1').outerHTML"            prints what an expression gives in each editor
 *   --port 8093   --json out.json   --verbose (every value, not only the differences)   --only react-editor,native-editor
 *
 * A difference listed in scripts/editor-look/known.json with its reason is reported and does not fail the run. Exits 1 on any other.
 * Playwright is not a dependency of the repository: the script uses the one the machine has.
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { persian } from "./editor-look/persian.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const here = path.join(root, "scripts/editor-look");
const args = process.argv.slice(2);
const option = (name, fallback) => { const at = args.indexOf(`--${name}`); return at < 0 ? fallback : args.splice(at, 2)[1]; };
const flag = (name) => { const at = args.indexOf(`--${name}`); return at >= 0 && args.splice(at, 1).length > 0; };
const all = flag("all"), verbose = flag("verbose");
const debug = option("debug", null);
const port = option("port", "8093"), jsonOut = option("json", null), shots = option("shots", null), only = option("only", null)?.split(",");
const themes = option("theme", all ? "light,dark" : "light").split(",");
const styles = option("style", all ? "tonal,bordered,elevated,glass,liquid-glass" : "tonal").split(",");
const dirs = option("dir", all ? "ltr,rtl" : "ltr").split(",");
const widths = option("width", "1280,390").split(",").map(Number);
const metro = `http://localhost:${port}`;

/* Each editor twice: as people write in it, and as people read it. The first one is what the others are compared with. */
const TARGETS = [
  { name: "react-editor", kind: "web", target: "lexical", editable: true, root: ".vds-editor-content" },
  { name: "react-editor read", kind: "web", target: "lexical", editable: false, root: ".vds-editor-content" },
  { name: "yoopta", kind: "web", target: "yoopta", editable: true, root: ".vds-yoopta-editor" },
  { name: "yoopta read", kind: "web", target: "yoopta", editable: false, root: ".vds-yoopta-editor" },
  { name: "native-editor", kind: "native", target: "editor", editable: true, root: "[data-testid=look-root]" },
  { name: "native-editor read", kind: "native", target: "editor", editable: false, root: "[data-testid=look-root]" },
  { name: "native-editor-rich", kind: "native", target: "rich", editable: true, root: "[data-testid=look-root]" },
  { name: "RichText", kind: "native", target: "rich-text", editable: false, root: "[data-testid=look-root]" },
].filter((target) => !only || only.some((name) => target.name.startsWith(name)));

function loadChromium() {
  const places = [createRequire(path.join(root, "package.json"))];
  try { places.push(createRequire(path.join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "noop.js"))); } catch { /* No npm: only the local one can be found. */ }
  for (const require of places) { try { return require("playwright").chromium; } catch { /* Try the next place. */ } }
  throw new Error("Playwright is not installed. Install it on this machine (npm i -g playwright) to run this script.");
}

/** The web editors and their styles, as one script and one style sheet. esbuild comes with tsup, which the packages build with. */
async function buildWeb() {
  const packageRequire = createRequire(path.join(root, "packages/react-editor/package.json"));
  const esbuild = createRequire(packageRequire.resolve("tsup"))("esbuild");
  const outdir = mkdtempSync(path.join(tmpdir(), "vds-editor-look-"));
  await esbuild.build({
    absWorkingDir: root, bundle: true, define: { "process.env.NODE_ENV": '"development"' }, entryPoints: [path.join(here, "web.tsx")], format: "iife", jsx: "automatic",
    nodePaths: [path.join(root, "packages/react-editor/node_modules"), path.join(root, "packages/react-yoopta-editor/node_modules")],
    loader: { ".woff": "empty", ".woff2": "empty", ".ttf": "empty" }, logLevel: "error", outdir,
  });
  return { script: path.join(outdir, "web.js"), styles: readFileSync(path.join(outdir, "web.css"), "utf8") };
}

/** The typefaces of the native example, for the web page too, so both sides draw the same letters. */
function fontFaces() {
  const fonts = path.join(root, "native/node_modules/@expo-google-fonts");
  const face = (family, folder, file, weight) => {
    try { return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/ttf;base64,${readFileSync(path.join(fonts, folder, file, `${file.split("/").pop()}.ttf`)).toString("base64")})}`; } catch { return ""; }
  };
  const weights = [[400, "Regular"], [500, "Medium"], [600, "SemiBold"], [700, "Bold"]];
  return [
    ...weights.map(([weight, name]) => face("Geist", "geist", `${weight}${name}/Geist_${weight}${name}`, weight)),
    ...weights.map(([weight, name]) => face("Vazirmatn", "vazirmatn", `${weight}${name}/Vazirmatn_${weight}${name}`, weight)),
    face("Geist Mono", "geist-mono", "400Regular/GeistMono_400Regular", 400),
  ].join("\n").replace(/\/(\w+)\.ttf\)/g, "/$1.ttf)");
}

const MODEL = "native-editor read";

/** What to look for: every block's text, the marks on it, and the texts inside tables, tabs, steps and captions. */
function probesOf(value) {
  const probes = [];
  const marksOf = (unit) => (unit.marks ?? []).map((mark, index) => ({ name: `${mark.type}${mark.color ? `:${mark.color}` : ""}${(unit.marks ?? []).filter((other, at) => at < index && other.type === mark.type).length ? `#${index}` : ""}`, start: mark.start, end: mark.end }));
  // What a closed toggle holds is not drawn by any editor.
  let closed = -1;
  // Toggles of one group stand in one frame: one editor draws it as a box around all rows, another row by row.
  let frame = -1;
  value.blocks.forEach((block, index) => {
    const depth = block.indent ?? 0;
    if (closed >= 0 && depth <= closed) closed = -1;
    const hidden = closed >= 0;
    if (!hidden && block.type === "toggle" && block.collapsed) closed = depth;
    if (frame >= 0 && depth <= frame) frame = -1;
    if (block.type === "toggle" && block.group) frame = depth;
    const from = probes.length;
    const label = `${String(index + 1).padStart(2, "0")} ${block.type}${block.indent ? ` >${block.indent}` : ""}${block.tone ? ` ${block.tone}` : ""}`;
    if (block.type === "table") {
      block.table.rows.forEach((cells, row) => cells.forEach((cell, column) => { if (cell.text) probes.push({ block: index, name: `${label} cell ${row + 1}.${column + 1}${block.table.header && !row ? " header" : ""}${cell.background ? ` ${cell.background}` : ""}`, text: cell.text, marks: marksOf(cell), group: `table${index}`, spans: (cell.rowSpan ?? 1) > 1 }); }));
    } else if (block.items) {
      block.items.forEach((item, at) => {
        if (item.title?.text) probes.push({ block: index, name: `${label} item ${at + 1} title`, text: item.title.text, marks: marksOf(item.title) });
        if (item.body?.text) probes.push({ block: index, name: `${label} item ${at + 1} body`, text: item.body.text, marks: marksOf(item.body) });
      });
    } else if (block.type === "image" || block.type === "video") {
      if (block.caption) probes.push({ block: index, name: `${label} caption`, text: block.caption });
    // Code is colored word by word, so its own style is read from the block, not from its first word.
    } else if (block.text) probes.push({ block: index, name: label, text: block.text, marks: marksOf(block), whole: block.type === "code", loose: block.type === "math" ? [[0, block.text.length]] : (block.marks ?? []).filter((mark) => mark.type === "math").map((mark) => [mark.start, mark.end]) });
    else probes.push({ block: index, name: label });
    if (hidden) for (const probe of probes.slice(from)) probe.hidden = true;
    if (frame >= 0) for (const probe of probes.slice(from)) probe.rows = true;
  });
  return probes;
}

/** A plain gray picture, three wide and two high, for every address the document shows: the real ones do not exist. */
function picture(width = 600, height = 400) {
  const crc = (bytes) => { let c = ~0; for (const byte of bytes) { c ^= byte; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head.set([8, 0, 0, 0, 0], 8);
  const rows = Buffer.alloc((width + 1) * height, 0x9a); for (let y = 0; y < height; y++) rows[y * (width + 1)] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}
const PICTURE = picture();
const outside = (route) => (/\.(png|jpe?g|webp|gif)(\?|$)/i.test(route.request().url()) ? route.fulfill({ contentType: "image/png", body: PICTURE }) : route.abort());

const html = (head, body, attributes) => `<!doctype html><html ${attributes}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${head}</head><body>${body}</body></html>`;

async function main() {
  // Right to left, the same document is shown with Persian wording: letters that join and a typeface of their own.
  const written = JSON.parse(readFileSync(path.join(root, "editor-documents/native/full.json"), "utf8"));
  const docs = { ltr: { value: written }, rtl: { value: persian(written) } };
  for (const doc of Object.values(docs)) doc.probes = probesOf(doc.value);
  const probes = docs.ltr.probes;
  const measure = readFileSync(path.join(here, "measure.js"), "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, "").trim().replace(/;?\s*$/, "");
  const known = JSON.parse(readFileSync(path.join(here, "known.json"), "utf8"));
  const chromium = loadChromium();
  const web = await buildWeb();
  const fonts = fontFaces();
  const browser = await chromium.launch();
  const problems = [];

  const nativePage = async (context, look) => {
    const page = await context.newPage();
    page.on("pageerror", (error) => problems.push(`${look.target}: ${error.message.slice(0, 300)}`));
    await page.route(`${metro}/look.html`, (route) => route.fulfill({ contentType: "text/html", body: html(
      "<style>html,body{height:100%;margin:0}#root{display:flex;height:100%;flex:1}</style>",
      `<div id="root"></div><script>window.__LOOK__=${JSON.stringify(look).replace(/</g, "\\u003c")}</script><script src="/apps/example/look/editor.tsx.bundle?platform=web&dev=true&hot=false&lazy=true&transform.engine=hermes&transform.routerRoot=app&unstable_transformProfile=hermes-stable" defer></script>`,
      `lang="${look.dir === "rtl" ? "fa" : "en"}" dir="${look.dir}"`,
    ) }));
    await page.route(/^https?:\/\/(?!localhost)/, outside);
    await page.goto(`${metro}/look.html`, { waitUntil: "load", timeout: 120000 });
    return page;
  };

  // The native page turns the document into what each web editor stores, so every editor is given the same one.
  const setup = await browser.newContext();
  const converter = await nativePage(setup, { target: "convert", editable: false, theme: "light", style: "tonal", dir: "ltr", value: written, html: "" });
  await converter.waitForFunction(() => globalThis.lookConvert, null, { timeout: 120000 });
  for (const doc of Object.values(docs)) doc.stored = await converter.evaluate((document) => ({ lexical: globalThis.lookConvert.toLexical(document), yoopta: globalThis.lookConvert.toYoopta(document), html: globalThis.lookConvert.toHTML(document) }), doc.value);
  await setup.close();

  const runs = [];
  for (const theme of themes) for (const style of styles) for (const dir of dirs) for (const width of widths) {
    const run = { theme, style, dir, width, targets: {} };
    const { value, stored } = docs[dir];
    runs.push(run);
    const pictures = [];
    for (const target of TARGETS) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: shots ? 2 : 1, colorScheme: theme });
      let page;
      if (target.kind === "web") {
        page = await context.newPage();
        page.on("pageerror", (error) => problems.push(`${target.name}: ${error.message.slice(0, 300)}`));
        await page.route(/^https?:/, outside);
        await page.setContent(html(`<style>${fonts}</style><style>${web.styles}</style><style>body{margin:0;padding:var(--vds-space-4);font-family:var(--vds-font-sans);background:var(--vds-canvas-bg, var(--vds-color-bg))}</style>`, "", `lang="${dir === "rtl" ? "fa" : "en"}" dir="${dir}" data-theme="${theme}" data-surface-style="${style}"`));
        await page.addScriptTag({ path: web.script });
        const errors = await page.evaluate((look) => globalThis.lookWeb.mount(look), { target: target.target, editable: target.editable, value: stored[target.target] });
        for (const error of errors) problems.push(`${target.name}: ${error}`);
      } else {
        page = await nativePage(context, { target: target.target, editable: target.editable, theme, style, dir, value, html: stored.html });
        await page.waitForSelector(target.root, { timeout: 120000 });
      }
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(target.kind === "web" ? 300 : 1500);
      const result = await page.evaluate(`(${measure})(${JSON.stringify({ root: target.root, rtl: dir === "rtl", probes: docs[dir].probes })})`);
      run.targets[target.name] = result;
      if (debug) console.log(`${target.name}:`, JSON.stringify(await page.evaluate(debug), null, 1));
      if (shots) {
        const tall = await page.evaluate((selector) => { const node = document.querySelector(selector); let top = node; while (top.parentElement && top.parentElement !== document.body) top = top.parentElement; return Math.ceil(Math.max(node.getBoundingClientRect().bottom + window.scrollY, ...[...document.querySelectorAll("*")].map((each) => each.scrollHeight)) + 16); }, target.root);
        await page.setViewportSize({ width, height: Math.min(Math.max(900, tall), 12000) });
        await page.waitForTimeout(300);
        pictures.push({ name: target.name, editable: target.editable, data: (await page.screenshot({ fullPage: true })).toString("base64") });
      }
      await context.close();
    }
    if (shots) {
      mkdirSync(shots, { recursive: true });
      // One picture of the editors while writing and one while reading: all of them in one would be wider than a browser can draw.
      for (const [part, group] of [["edit", pictures.filter((picture) => picture.editable)], ["read", pictures.filter((picture) => !picture.editable)]]) {
        if (!group.length) continue;
        const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: group.length * (width + 16) + 16, height: 900 } });
        const page = await context.newPage();
        await page.setContent(html(
          `<style>body{margin:0;padding:16px;display:flex;gap:16px;align-items:flex-start;background:${theme === "dark" ? "#000" : "#fff"};font:600 14px system-ui;color:${theme === "dark" ? "#fff" : "#000"}}figure{margin:0}figcaption{padding-block-end:8px}img{display:block;width:${width}px;outline:1px solid #8888}</style>`,
          group.map((picture) => `<figure><figcaption>${picture.name}</figcaption><img src="data:image/png;base64,${picture.data}"></figure>`).join(""), "",
        ));
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(shots, `${width}-${theme}-${style}-${dir}-${part}.png`), fullPage: true });
        await context.close();
      }
    }
  }
  await browser.close();

  /* Compare everything with the first editor. */
  const TOLERANCE = { size: 0.05, lineHeight: 0.05, height: 0.6, gap: 0.6, start: 0.6, insetTop: 0.6, insetBottom: 0.6, insetStart: 0.6, tracking: 0.002 };
  const same = (key, a, b) => {
    if (a === b) return true;
    if (a === null || b === null || a === undefined || b === undefined) return false;
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= (TOLERANCE[key] ?? 0.05);
    const colorA = /^\d+,\d+,\d+,[\d.]+$/.test(a), colorB = /^\d+,\d+,\d+,[\d.]+$/.test(b);
    if (colorA && colorB) { const x = a.split(",").map(Number), y = b.split(",").map(Number); return x.every((part, at) => Math.abs(part - y[at]) <= (at === 3 ? 0.03 : 3)); }
    if (typeof a === "string" && typeof b === "string" && /\d/.test(a)) {
      const x = a.split(/[ |]+/), y = b.split(/[ |]+/);
      return x.length === y.length && x.every((part, at) => part === y[at] || same("", /,/.test(part) ? part : Number(part), /,/.test(y[at]) ? y[at] : Number(y[at])));
    }
    return false;
  };
  const flat = (entry) => {
    if (!entry?.found) return null;
    const out = { gap: entry.gap, start: entry.start };
    for (const [key, item] of Object.entries(entry.text)) out[key] = item;
    for (const key of ["fill", "edges", "radius", "insetTop", "insetBottom", "insetStart"]) out[`box.${key}`] = entry.box ? entry.box[key] : "none";
    for (const [mark, fields] of Object.entries(entry.marks)) for (const [key, item] of Object.entries(fields)) out[`${mark}.${key}`] = item;
    return out;
  };
  const excused = (target, probe, key) => known.find((rule) => new RegExp(rule.editor).test(target) && new RegExp(rule.where).test(probe) && new RegExp(rule.what).test(key));
  const lines = [], used = new Map();
  let open = 0, total = 0;
  for (const run of runs) {
    const names = Object.keys(run.targets);
    lines.push(`\n## ${run.theme} · ${run.style} · ${run.dir} · ${run.width}`);
    for (const name of names) if (run.targets[name].error) { lines.push(`  ${name}: ${run.targets[name].error}`); open++; }
    probes.forEach((probe, at) => {
      // What the first editor has no block for is compared with the editor the document comes from.
      const lead = (probe.rows || / (file|math|toc|tabs|steps|carousel)\b/.test(probe.name)) && names.includes(MODEL) ? MODEL : names[0];
      const others = names.filter((name) => name !== lead);
      const want = flat(run.targets[lead].probes?.[at]);
      const rows = [];
      if (verbose && want) rows.push(`    ${lead}: ${JSON.stringify(want)}`);
      for (const name of others) {
        const got = flat(run.targets[name].probes?.[at]);
        if (!want || !got) {
          if (Boolean(want) === Boolean(got)) continue;
          total++;
          const rule = excused(want ? name : lead, probe.name, "found");
          if (rule) used.set(rule, (used.get(rule) ?? 0) + 1); else { open++; rows.push(`    ${want ? name : lead}: not drawn`); }
          continue;
        }
        const diffs = [];
        for (const key of new Set([...Object.keys(want), ...Object.keys(got)])) {
          total++;
          if (same(key.split(".").pop(), want[key], got[key])) continue;
          const rule = excused(name, probe.name, key);
          if (rule) used.set(rule, (used.get(rule) ?? 0) + 1); else diffs.push(`${key}: ${JSON.stringify(want[key])} → ${JSON.stringify(got[key])}`);
        }
        if (diffs.length) { open += diffs.length; rows.push(`    ${name}: ${diffs.join("; ")}`); }
      }
      if (rows.length) lines.push(`  ${probe.name}`, ...rows);
    });
  }
  console.log(lines.join("\n"));
  console.log(`\n${total} values compared with ${TARGETS[0]?.name}; ${open} differ and are not explained.`);
  if (used.size) { console.log("\nExplained differences (scripts/editor-look/known.json):"); for (const [rule, count] of used) console.log(`  ${String(count).padStart(5)}  ${rule.editor} · ${rule.where} · ${rule.what}: ${rule.why}`); }
  for (const problem of new Set(problems)) console.log(`page error: ${problem}`);
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(runs, null, 1));
  process.exit(open ? 1 : 0);
}

await main();
