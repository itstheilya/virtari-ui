// Opens the built docs in every radius mode and fails when
// - capsule: a one-line control in round or pill mode is not a full capsule,
// - square: a part in the corner of its container is squarer than that corner less the distance to it,
// - row: an item that fills the width of its list or menu does not have the list's corner less the distance to it,
// - loose: a part with several lines is rounder than its container less that distance, such as a card drawn as a capsule.
// node scripts/check-round-corners.mjs <folder of the built docs> [page ...]
//
// Lists and menus are opened first, and one item is highlighted.
//
// The React Native example app is measured for "loose" and "row" with --native, on its web build:
// (cd native/apps/example && node ../../scripts/copy-skia-web.mjs && npx expo export --platform web --output-dir <folder>)
// node scripts/check-round-corners.mjs --native <folder> [Page ...]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";

const native = process.argv[2] === "--native";
const [site, ...only] = process.argv.slice(native ? 3 : 2);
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

/** Every shape a person can choose, and the one Liquid Glass brings when none is chosen. */
const MODES = {
  round: { radius: "round" },
  pill: { radius: "pill" },
  sharp: { radius: "sharp" },
  // "soft" is the same set of values as no choice at all.
  auto: { radius: "auto" },
  glass: { radius: "auto", surfaceStyle: "liquid-glass" },
};

/** Fields and bars: they keep the corner of their family, whatever stands around them. */
const FAMILY = {
  "vds-textarea": "a field, drawn like the one-line fields beside it",
  "vds-tabs-list": "one control, and each of its rows is a capsule",
  "vds-segmented-radio": "one control, and each of its rows is a capsule",
  "vds-bottom-nav": "a bar of one row",
};
/** Grounds that show an example or a whole app. What stands on them is not part of them. */
const STAGES = ".preview, .docs-stage, .docs-stage-body, .tile-shot, .well, .liquid, .docs-app";

/** The smallest corner of each mode in the native theme, which has no custom properties to read. */
const NATIVE_LEAST = { sharp: 0, round: 6, pill: 8 };

const measure = ({ finite, family, stages, mode, native, floor }) => {
  const controls = "button, input, select, summary, a[class*='vds-'], [role='tab'], [role='radio'], [role='option'], [role^='menuitem'], [role='treeitem'], [role='combobox'], [role='button'], [role='spinbutton'], [role='gridcell'] > *, .vds-tabs-list[data-variant='segmented'], .vds-input, .vds-select-trigger, .vds-tag-input, .vds-number-input, .vds-date-field, .vds-segmented-radio, .vds-phone-input";
  const clear = (color) => color === "transparent" || /[,/] ?0\)$/.test(color);
  const sides = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"];
  const isDrawn = (style) => !clear(style.backgroundColor) || (parseFloat(style.borderTopWidth) > 0 && !clear(style.borderTopColor));
  const names = (element) => [...element.classList].filter((name) => name.startsWith("vds-"));
  // The site's own parts follow the same rule, so they are named too.
  const label = (element) => (names(element).concat([...element.classList].filter((name) => !name.startsWith("vds-") && !name.startsWith("docs-icon")).slice(0, 2)).join(".")) || element.tagName.toLowerCase();
  const px = (value, box) => value.endsWith("%") ? parseFloat(value) / 100 * Math.min(box.width, box.height) : parseFloat(value);
  const lines = (element) => {
    const range = document.createRange();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const feet = [];
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      for (const rect of range.getClientRects()) if (rect.width > 1 && rect.height > 6) feet.push(rect.bottom);
    }
    feet.sort((a, b) => a - b);
    return feet.filter((foot, index) => !index || foot - feet[index - 1] > 8).length;
  };
  const variantOf = (element) => ["variant", "shape", "size", "orientation"].map((name) => element.dataset[name] ?? element.closest(`[data-${name}]`)?.dataset[name] ?? "").join("/");
  // An example can set its own mode, which the rules for this one do not cover.
  const skipped = (element, own) => own.some((name) => name in finite) || element.closest("svg") || (!native && (element.closest("[data-radius]")?.dataset.radius ?? "auto") !== mode);
  const found = [];
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  // The formula never leaves less than the smallest corner of the mode.
  const least = (element) => {
    if (native) return floor;
    const value = getComputedStyle(element).getPropertyValue("--vds-radius-xs").trim();
    return parseFloat(value) * (value.endsWith("rem") ? rem : 1) || 0;
  };
  if (!native && (mode === "round" || mode === "pill")) for (const element of document.querySelectorAll(controls)) {
    const own = names(element);
    if (!own.length || skipped(element, own)) continue;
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
  // Items under each other in a list, a menu or a drawer. The moving highlight takes the corner of its item.
  const items = [...document.querySelectorAll("a, button, label, [role='option'], [role^='menuitem'], [role='treeitem'], [role='button'], [role='radio'], [role='checkbox']")].flatMap((element) => {
    const own = names(element);
    if (skipped(element, own) || own.some((name) => name in family)) return [];
    const box = element.getBoundingClientRect();
    if (box.width < 60 || box.height < 20 || box.height > 72 || getComputedStyle(element).visibility === "hidden") return [];
    let outer = element.parentElement;
    while (outer && outer !== document.body && !(parseFloat(getComputedStyle(outer).borderTopLeftRadius) > 0 && isDrawn(getComputedStyle(outer)))) outer = outer.parentElement;
    if (!outer || outer === document.body || outer.matches(stages) || names(outer).some((name) => name in family)) return [];
    const frame = outer.getBoundingClientRect();
    const [start, end] = [box.left - frame.left, frame.right - box.right];
    // Rows that reach the edges are clipped by their container.
    if (start < 2 || start >= 12 || Math.abs(start - end) > 2 || frame.height < box.height * 1.8) return [];
    return [{ element, outer, box, frame, gap: Math.min(start, end) }];
  });
  for (const { element, outer, box, frame, gap } of items) {
    if (items.filter((item) => item.outer === outer && Math.abs(item.box.width - box.width) < 1).length < 2) continue;
    const outerCorner = Math.min(parseFloat(getComputedStyle(outer).borderTopLeftRadius), frame.width / 2, frame.height / 2);
    const corner = Math.min(px(getComputedStyle(element).borderTopLeftRadius, box), box.height / 2);
    const wanted = Math.max(0, outerCorner - gap);
    // A link or a button of one line may keep its own rounder shape. An item of a menu may not.
    const listed = /^(option|menuitem)/.test(element.getAttribute("role") ?? "");
    if (corner < Math.min(wanted, box.height / 2) - 1.5 || listed && corner > Math.min(Math.max(wanted, least(element)), box.height / 2) + 1.5) {
      found.push({ rule: "row", name: label(element), corner: Math.round(corner * 10) / 10, size: Math.round(box.height), drawn: true, variant: `in ${label(outer)} (${Math.round(outerCorner)} - ${Math.round(gap)}) ${native ? element.textContent.slice(0, 40) : variantOf(element)}` });
    }
  }
  // A drawn part close to the corner of a drawn container: inner corner = outer corner - distance.
  for (const inner of document.querySelectorAll("body *")) {
    const own = names(inner);
    if (skipped(inner, own)) continue;
    const box = inner.getBoundingClientRect();
    if (box.width < 14 || box.height < 14) continue;
    const style = getComputedStyle(inner);
    const row = /^(option|menuitem|treeitem)/.test(inner.getAttribute("role") ?? "") && parseFloat(style.borderTopLeftRadius) > 0;
    if ((!isDrawn(style) && !row) || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    const corner = Math.min(px(style.borderTopLeftRadius, box), box.width / 2, box.height / 2);
    // Several lines, or taller than the largest button. A circle is a shape of its own.
    if (corner > 0 && !own.some((name) => name in family) && Math.min(box.width, box.height) > 48 && !(Math.abs(box.width - box.height) < 2 && corner > box.width / 2 - 2) && (box.height > 66 || lines(inner) > 1)) {
      let outer = inner.parentElement;
      while (outer && outer !== document.body && !(parseFloat(getComputedStyle(outer).borderTopLeftRadius) > 0 && isDrawn(getComputedStyle(outer)))) outer = outer.parentElement;
      if (outer && outer !== document.body && !outer.matches(stages)) {
        const frame = outer.getBoundingClientRect();
        const outerCorner = Math.min(parseFloat(getComputedStyle(outer).borderTopLeftRadius), frame.width / 2, frame.height / 2);
        // An example can be drawn at another zoom. Its corners are still in its own pixels.
        const zoom = inner.offsetWidth ? box.width / inner.offsetWidth : 1;
        const gap = Math.max(0, Math.min(box.left - frame.left, box.top - frame.top, frame.right - box.right, frame.bottom - box.bottom)) / zoom;
        const limit = gap < outerCorner ? Math.max(least(inner), outerCorner - gap) : outerCorner;
        if (corner > limit + 1.5) found.push({ rule: "loose", name: label(inner), corner: Math.round(corner * 10) / 10, size: Math.round(box.height), drawn: true, variant: `in ${label(outer)} (${Math.round(outerCorner)} - ${Math.round(gap)}) ${native ? inner.textContent.slice(0, 40) : variantOf(inner)}` });
      }
    }
    if (native) continue;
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
      // One line in a large surface keeps its own role.
      if (gap >= 12 && box.height <= 48 && frame.height > 4 * box.height) break;
      const wanted = drawnOuter - gap;
      const drawnInner = Math.min(px(style.borderTopLeftRadius, box), box.width / 2, box.height / 2);
      // A rounder part never crosses the outer curve. A squarer one does.
      if (drawnInner < Math.min(wanted, box.width / 2, box.height / 2) - 1.5) {
        found.push({ rule: "square", name: label(inner), corner: Math.round(drawnInner * 10) / 10, size: Math.round(box.height), drawn: true, variant: `in ${label(outer)} (${Math.round(drawnOuter)} - ${Math.round(gap)}) ${variantOf(inner)}` });
      }
      break;
    }
  }
  return found;
};

const navigation = await readFile(new URL("../apps/docs/src/components/navigation.tsx", import.meta.url), "utf8");
const nativePages = async () => [...(await readFile(new URL("../native/apps/example/src/pages/index.ts", import.meta.url), "utf8")).matchAll(/"\.\/(\w+)Page"/g)].map((match) => match[1]);
const pages = only.length ? only : native ? await nativePages() : [...new Set(["home", "components", ...[...navigation.matchAll(/items: \[([^\]]*)\]/g)].flatMap((group) => [...group[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]))])];
const browser = await chromium.launch();
const findings = new Map();
const queue = Object.keys(MODES).flatMap((mode) => pages.map((id) => ({ id, mode })));
let visited = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(() => {
    const chosen = new URLSearchParams(location.search).get("settings");
    if (chosen) localStorage.setItem("virtari.docs.settings", chosen);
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
      for (const item of await page.evaluate(measure, { finite: FINITE, family: FAMILY, stages: STAGES, mode: MODES[mode].radius, native, floor: NATIVE_LEAST[mode] ?? 4 })) {
        const key = `${item.rule} ${item.name} ${item.variant}`;
        if (!findings.has(key)) findings.set(key, { ...item, id, mode });
      }
    };
    try {
      if (native) await page.goto(`${home}?page=${id}&radius=${MODES[mode].radius}&style=${MODES[mode].surfaceStyle ?? "tonal"}&motion=reduced`);
      else if (loaded !== mode) await page.goto(`${home}?settings=${encodeURIComponent(JSON.stringify({ ...MODES[mode], animations: false }))}#/${id}`);
      else await page.evaluate((next) => { location.hash = `#/${next}`; }, id);
      await page.waitForSelector(native ? "[role=heading], h1" : `[data-page="${id}"] main h1`, { timeout: loaded === mode ? 45000 : 60000 });
      loaded = mode;
      // The skeleton of the page has its title too, so wait until it has given way.
      if (!native) await page.waitForSelector(`[data-page="${id}"]:not(:has([aria-busy].page-wait)) main h1`, { timeout: 45000 });
      await page.waitForTimeout(300);
      await note();
      if (mode !== "glass") {
        // What opens is part of the page too: menus, lists, calendars. A native trigger is a plain button, so buttons are pressed.
        for (const trigger of (await page.$$(native ? "[role=combobox], [aria-haspopup], [aria-expanded=false], [role=button]:not([aria-disabled=true]):not(:has-text(\"All components\"))" : id === "home" ? "[aria-haspopup]" : "main [aria-haspopup]:not([disabled]), main [role=combobox]:not([disabled])")).slice(0, native ? (mode === "auto" || mode === "round" ? 14 : 4) : 6)) {
          await trigger.click({ timeout: 800 }).catch(() => {});
          await page.keyboard.press("ArrowDown");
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
