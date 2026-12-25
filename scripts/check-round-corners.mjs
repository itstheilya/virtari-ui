// Opens the built docs in round and pill mode and fails when a one-line control is not a full capsule,
// or when a part that sits in the corner of its container has a corner that does not follow it.
// node scripts/check-round-corners.mjs <folder of the built docs> [page ...]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";

const [site, ...only] = process.argv.slice(2);
const { chromium } = createRequire(join(process.cwd(), "noop.js"))("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  const file = path === "/" ? "index.html" : path;
  try {
    const body = await readFile(join(site, file));
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const home = `http://127.0.0.1:${server.address().port}/`;

/** Parts that keep a finite corner on purpose. A new entry needs its reason here. */
const FINITE = {
  "vds-checkbox": "a round checkbox reads as a radio",
  "vds-code-inline": "a run of text that can wrap, not a control",
};

const measure = ({ finite, mode }) => {
  const controls = "button, input, select, summary, a[class*='vds-'], [role='tab'], [role='radio'], [role='option'], [role^='menuitem'], [role='treeitem'], [role='combobox'], [role='button'], [role='spinbutton'], [role='gridcell'] > *, .vds-tabs-list[data-variant='segmented'], .vds-input, .vds-select-trigger, .vds-tag-input, .vds-number-input, .vds-date-field, .vds-segmented-radio, .vds-phone-input";
  const clear = (color) => color === "transparent" || /[,/] ?0\)$/.test(color);
  const sides = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"];
  const isDrawn = (style) => !clear(style.backgroundColor) || (parseFloat(style.borderTopWidth) > 0 && !clear(style.borderTopColor));
  const names = (element) => [...element.classList].filter((name) => name.startsWith("vds-"));
  const variantOf = (element) => ["variant", "shape", "size", "orientation"].map((name) => element.dataset[name] ?? element.closest(`[data-${name}]`)?.dataset[name] ?? "").join("/");
  // An example can set its own mode, which the rules for this one do not cover.
  const skipped = (element, own) => !own.length || own.some((name) => name in finite) || element.closest("svg") || element.closest("[data-radius]")?.dataset.radius !== mode;
  const found = [];
  for (const element of document.querySelectorAll(controls)) {
    const own = names(element);
    if (skipped(element, own)) continue;
    const { width, height } = element.getBoundingClientRect();
    if (height < 14 || height > 48 || width < 14) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    const drawn = isDrawn(style);
    const most = Math.max(...sides.map((name) => parseFloat(style[name])));
    // A part that can hold more than one line stops at 24px, or at 24px less the padding around it.
    if (most >= Math.min(width / 2 - 1, height / 2 - 1, 19) || (most === 0 && !drawn)) continue;
    // Attached parts share the outer corners of their group; a boxed tab stands on its line.
    if (most === 0 && element.closest(".vds-button-group[data-attached], .vds-input-group")) continue;
    if (element.closest(".vds-tabs-list[data-variant='boxed']")) continue;
    found.push({ rule: "capsule", name: own.join("."), corner: most, size: Math.round(height), drawn, variant: variantOf(element) });
  }
  // A drawn part close to the corner of a drawn container: inner corner = outer corner - distance.
  for (const inner of document.querySelectorAll("[class*='vds-']")) {
    const own = names(inner);
    if (skipped(inner, own)) continue;
    const box = inner.getBoundingClientRect();
    if (box.width < 14 || box.height < 14) continue;
    const style = getComputedStyle(inner);
    const row = /^(option|menuitem|treeitem)/.test(inner.getAttribute("role") ?? "") && parseFloat(style.borderTopLeftRadius) > 0;
    if ((!isDrawn(style) && !row) || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    for (let outer = inner.parentElement; outer && outer !== document.body; outer = outer.parentElement) {
      const around = getComputedStyle(outer);
      const outerCorner = parseFloat(around.borderTopLeftRadius);
      // A container that clips gives its corner to whatever reaches it.
      if (outerCorner && around.overflowX !== "visible" && !row) break;
      if (!outerCorner || !isDrawn(around)) continue;
      const frame = outer.getBoundingClientRect();
      const across = box.left - frame.left;
      const down = box.top - frame.top;
      const drawnOuter = Math.min(outerCorner, frame.width / 2, frame.height / 2);
      const gap = Math.max(across, down);
      if (across < -0.5 || down < -0.5 || Math.abs(across - down) > 2 || gap >= drawnOuter) break;
      const wanted = drawnOuter - gap;
      const drawnInner = Math.min(parseFloat(style.borderTopLeftRadius), box.width / 2, box.height / 2);
      // A rounder part never crosses the outer curve. A squarer one does.
      if (drawnInner < Math.min(wanted, box.width / 2, box.height / 2) - 1.5) {
        found.push({ rule: "nested", name: own.join("."), corner: Math.round(drawnInner * 10) / 10, size: Math.round(box.height), drawn: true, variant: `in ${names(outer)[0] ?? outer.className} (${Math.round(drawnOuter)} - ${Math.round(gap)}) ${variantOf(inner)}` });
      }
      break;
    }
  }
  return found;
};

const navigation = await readFile(new URL("../apps/docs/src/components/navigation.tsx", import.meta.url), "utf8");
const pages = only.length ? only : [...new Set([...navigation.matchAll(/items: \[([^\]]*)\]/g)].flatMap((group) => [...group[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1])))];
const browser = await chromium.launch();
const findings = new Map();
const queue = ["round", "pill"].flatMap((mode) => pages.map((id) => ({ id, mode })));
let visited = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(() => {
    localStorage.setItem("virtari.docs.settings", JSON.stringify({ radius: new URLSearchParams(location.search).get("radius"), animations: false }));
  });
  // One load per mode, then the page is changed by its hash: the app is large.
  const page = await context.newPage();
  let loaded = "";
  for (let job = queue.shift(); job; job = queue.shift()) {
    const { id, mode } = job;
    const started = Date.now();
    const note = async () => {
      // A part under the pointer can grow. Sizes are read at rest, wherever the last click was.
      await page.mouse.move(0, 0);
      for (const item of await page.evaluate(measure, { finite: FINITE, mode })) {
        const key = `${item.rule} ${item.name} ${item.variant}`;
        if (!findings.has(key)) findings.set(key, { ...item, id, mode });
      }
    };
    try {
      if (loaded !== mode) await page.goto(`${home}?radius=${mode}#/${id}`);
      else await page.evaluate((next) => { location.hash = `#/${next}`; }, id);
      loaded = mode;
      // The skeleton of the page has its title too, so wait until it has given way.
      await page.waitForSelector(`[data-page="${id}"]:not(:has([aria-busy].page-wait)) main h1`, { timeout: 15000 });
      await page.waitForTimeout(300);
      await note();
      if (mode === "round") {
        // What opens is part of the page too: menus, lists, calendars.
        for (const trigger of (await page.$$("main [aria-haspopup]:not([disabled])")).slice(0, 6)) {
          await trigger.click({ timeout: 800 }).catch(() => {});
          await page.waitForTimeout(120);
          await note();
          await page.keyboard.press("Escape");
          await page.waitForTimeout(60);
        }
      }
      visited++;
    } catch (error) {
      findings.set(`${id} ${mode}`, { rule: "open", name: String(error.message).split("\n")[0], corner: 0, size: 0, id, mode, drawn: true, variant: "" });
      loaded = "";
    }
    if (process.env.SLOW) console.error(id, mode, Date.now() - started);
  }
}));
await browser.close();
server.close();
for (const { rule, name, corner, size, id, mode, variant, drawn } of [...findings.values()].sort((a, b) => a.rule.localeCompare(b.rule) || a.name.localeCompare(b.name))) {
  console.log(`${rule.padEnd(7)} ${mode.padEnd(5)} ${id.padEnd(16)} ${name}  corner ${corner} on ${size}px  ${variant}${drawn ? "" : "  (clear)"}`);
}
console.log(`${findings.size} findings on ${visited} pages`);
process.exitCode = findings.size || !visited ? 1 : 0;
