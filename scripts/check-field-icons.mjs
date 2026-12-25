// Opens the built docs left-to-right and right-to-left and fails when an icon, a button or a unit
// lies over the place where the text of a field is written.
// node scripts/check-field-icons.mjs <folder of the built docs> [page ...]
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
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

const measure = () => {
  const found = [];
  let fields = 0;
  const px = (value) => parseFloat(value) || 0;
  const fieldTypes = "input:not([type='checkbox'], [type='radio'], [type='range'], [type='file'], [type='color'], [type='hidden'], [type='button'], [type='submit'], [type='reset']), textarea";
  for (const field of document.querySelectorAll(fieldTypes)) {
    const box = field.getBoundingClientRect();
    const style = getComputedStyle(field);
    // A field that is only there for the form is never seen, and one-character cells have no icons.
    if (box.width < 24 || box.height < 14 || style.visibility === "hidden" || style.opacity === "0") continue;
    fields++;
    const text = {
      left: box.left + px(style.borderLeftWidth) + px(style.paddingLeft),
      right: box.right - px(style.borderRightWidth) - px(style.paddingRight),
      top: box.top + px(style.borderTopWidth),
      bottom: box.bottom - px(style.borderBottomWidth),
    };
    // Up to two frames around the field: its own wrapper, and the group that wrapper stands in.
    const around = new Set();
    for (let frame = field.parentElement, step = 0; frame && step < 2; frame = frame.parentElement, step++) {
      for (const part of frame.querySelectorAll("svg, img, button, kbd, span, i")) {
        // A list that scrolls behind a sticky search field is not part of the field.
        if (part.contains(field) || part.parentElement.closest("svg, [role='option'], [role^='menuitem']") || part.getAttribute("role") === "option") continue;
        around.add(part);
      }
    }
    for (const part of around) {
      const look = getComputedStyle(part);
      if (look.visibility === "hidden" || look.display === "none" || look.clipPath !== "none" || look.clip !== "auto") continue;
      // A span counts for the text it holds itself; an icon inside it is measured on its own.
      const spoken = [...part.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
      if (/^(SPAN|I)$/.test(part.tagName) && !spoken) continue;
      let shown = 1;
      for (let up = part; up && up !== document.body; up = up.parentElement) shown *= Number(getComputedStyle(up).opacity);
      if (shown < 0.05) continue;
      const other = part.getBoundingClientRect();
      if (other.width <= 1 || other.height <= 1) continue;
      const across = Math.min(text.right, other.right) - Math.max(text.left, other.left);
      const down = Math.min(text.bottom, other.bottom) - Math.max(text.top, other.top);
      if (across <= 1 || down <= 1) continue;
      found.push({
        field: field.getAttribute("aria-label") || field.placeholder || field.id || field.className,
        part: part.getAttribute("aria-label") || part.getAttribute("class") || part.textContent.trim() || part.tagName.toLowerCase(),
        size: field.dataset.size ?? "",
        across: Math.round(across),
      });
    }
  }
  return { found, fields };
};

const navigation = await readFile(new URL("../apps/docs/src/components/navigation.tsx", import.meta.url), "utf8");
// The styles of the input come along again with a page that loads later, and then follow the rules of the components
// that use it. They are put last here too: a field may not depend on which page was opened first.
const again = (await Promise.all((await readdir(join(site, "assets"))).filter((name) => name.endsWith(".css") && !name.startsWith("index-"))
  .map(async (name) => ((await readFile(join(site, "assets", name), "utf8")).includes(".vds-input-wrapper") ? `assets/${name}` : "")))).filter(Boolean);
const pages = only.length ? only : [...new Set([...navigation.matchAll(/items: \[([^\]]*)\]/g)].flatMap((group) => [...group[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1])))];
const browser = await chromium.launch();
const findings = new Map();
const queue = [["ltr", ""], ["rtl", "fa/"]].flatMap(([direction, prefix]) => pages.map((id) => ({ id, direction, prefix })));
let visited = 0;
let measured = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  let context;
  let page;
  let loaded = "";
  for (let job = queue.shift(); job; job = queue.shift()) {
    const { id, direction, prefix } = job;
    const note = async () => {
      const { found, fields } = await page.evaluate(measure);
      measured += fields;
      for (const item of found) findings.set(`${id} ${direction} ${item.field} ${item.part} ${item.size}`, { ...item, id, direction });
    };
    try {
      if (loaded !== direction) {
        await context?.close();
        context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
        await context.addInitScript((value) => localStorage.setItem("virtari.docs.settings", value),
          JSON.stringify({ theme: "light", surfaceStyle: "tonal", locale: prefix ? "fa" : "en", direction, animations: false }));
        page = await context.newPage();
        await page.goto(`${home}#/${prefix}${id}`);
      } else await page.evaluate((next) => { location.hash = `#/${next}`; }, prefix + id);
      loaded = direction;
      // The skeleton of the page has its title too, so wait until it has given way.
      await page.waitForSelector(`[data-page="${id}"]:not(:has([aria-busy].page-wait)) main h1`, { timeout: 15000 });
      await page.evaluate((names) => Promise.all(names.map((name) => new Promise((done) => {
        document.querySelector(`link[data-again="${name}"]`)?.remove();
        const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: name, onload: done, onerror: done });
        link.dataset.again = name;
        document.head.append(link);
      }))), again);
      await page.waitForTimeout(300);
      await note();
      // Lists, sheets and panels hold search fields of their own.
      for (const trigger of (await page.$$("main [aria-haspopup]:not([disabled])")).slice(0, 8)) {
        await trigger.click({ timeout: 800 }).catch(() => {});
        await page.waitForTimeout(150);
        await note();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(60);
      }
      // A clear button only shows once there is text.
      for (const field of await page.$$("main input[type='search']:not([disabled]), main .vds-input-field-control[data-clearable] > input:not([disabled])")) {
        await field.fill("Virtari", { timeout: 800 }).catch(() => {});
      }
      await page.waitForTimeout(150);
      await note();
      visited++;
    } catch (error) {
      findings.set(`${id} ${direction}`, { id, direction, field: "page", part: String(error.message).split("\n")[0], size: "", across: 0 });
      loaded = "";
    }
  }
}));
await browser.close();
server.close();
for (const { id, direction, field, part, size, across } of findings.values()) console.log(`${id.padEnd(18)} ${direction} "${field}" ${size}: ${part} covers ${across}px of the text`);
console.log(`${findings.size} findings in ${measured} fields on ${visited} pages`);
process.exitCode = findings.size || !measured ? 1 : 0;
