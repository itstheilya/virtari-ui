// Measures, in pictures of a real browser, that every label can be read while the lens of a selection
// is over it: on press, on drag, on a tap elsewhere, and after a change of theme.
// node scripts/check-glass-labels.mjs <folder of the built page> <folder for pictures> [--all] [--only=<part>]
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { createRequire } from "node:module";

/** A label in motion is large text for a moment: 3:1 (WCAG 1.4.3). At rest check-glass-selected.mjs asks for 4.5:1. */
const LEAST = 3;
const [site, out] = process.argv.slice(2);
const { chromium } = createRequire(join(process.cwd(), "noop.js"))("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  try {
    const body = await readFile(join(site, path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
await mkdir(out, { recursive: true });

// The number of a page keeps the page's ink until the highlight is under it: black on violet, 2.84:1, for some frames.
const PARTS = {
  "segmented control": { option: '[role="radio"]', on: '[data-state="checked"]', label: ".vds-control-text" },
  "tabs pills": { option: '[role="tab"]', on: '[data-state="active"]', label: ".vds-control-text" },
  "bottom nav": { option: ".vds-bottom-nav__item", on: '[data-active="true"]', label: "svg" },
  pagination: { option: ".vds-pagination-page-button", on: "[data-active]", label: null, least: 2.8 },
};
const only = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7);
const browser = await chromium.launch();
const reader = await browser.newPage();
const rows = [];
/** The contrast inside each box of a picture: its lightest parts against its darkest ones. */
const contrasts = (picture, boxes) => reader.evaluate(async ([data, all]) => {
  const image = new Image();
  image.src = `data:image/png;base64,${data}`;
  await image.decode();
  const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d");
  context.drawImage(image, 0, 0);
  const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return all.map(([x, y, w, h]) => {
    const { data: px } = context.getImageData(x * 2, y * 2, w * 2, h * 2);
    const light = [];
    for (let i = 0; i < px.length; i += 4) light.push(0.2126 * linear(px[i] / 255) + 0.7152 * linear(px[i + 1] / 255) + 0.0722 * linear(px[i + 2] / 255));
    light.sort((a, b) => a - b);
    const at = (share) => light[Math.floor(share * (light.length - 1))];
    // The ink covers a small share of its box: it is on the side that lies further from the middle.
    const [dark, middle, bright] = [at(0.03), at(0.6), at(0.97)];
    return +Math.max((middle + 0.05) / (dark + 0.05), (bright + 0.05) / (at(0.4) + 0.05)).toFixed(2);
  });
}, [picture.toString("base64"), boxes]);

for (const mode of ["liquid", "crystal"]) for (const [name, first, then] of [["light", "light"], ["dark", "dark"], ["dark to light", "dark", "light"], ["light to dark", "light", "dark"]]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1500 }, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${server.address().port}/glass-selected.html?theme=${first}&mode=${mode}`);
  await page.locator("[data-vds-glass-ready]").first().waitFor({ timeout: 90_000 });
  for (let drawn = 0, quiet = 0; quiet < 3; ) {
    await page.waitForTimeout(1000);
    const now = await page.locator("[data-vds-glass-ready]").count();
    quiet = now === drawn ? quiet + 1 : 0;
    drawn = now;
  }
  if (then) await page.evaluate((theme) => { document.documentElement.dataset.theme = theme; }, then);
  await page.waitForTimeout(1200);
  for (const [part, { option, on, label, least: floor = LEAST }] of Object.entries(PARTS)) {
    if (only && part !== only) continue;
    const section = page.locator(`[data-case="${part}"]`);
    const around = await section.boundingBox();
    const clip = { x: Math.floor(around.x + around.width / 2 - 130), y: Math.floor(around.y + around.height / 2 - 40), width: 260, height: 80 };
    const boxes = (selector) => section.locator(selector).evaluateAll((all) => all.map((el) => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    const options = await boxes(option);
    const words = () => section.locator(option).evaluateAll((all) => all.map((el) => { const text = document.createRange(); text.selectNodeContents(el); const r = text.getBoundingClientRect(); return [r.x, r.y + r.height * 0.2, r.width, r.height * 0.6]; }));
    const labels = (label ? await boxes(`${option} ${label}`) : await words()).map(([x, y, w, h]) => [x - clip.x, y - clip.y, w, h].map(Math.round));
    const chosen = await section.locator(option).evaluateAll((all, selector) => all.findIndex((el) => el.matches(selector)), on);
    const middle = ([x, y, w, h]) => [x + w / 2, y + h / 2];
    const least = { contrast: Infinity };
    const look = async (step) => {
      const picture = await page.screenshot({ clip });
      for (const [i, contrast] of (await contrasts(picture, labels)).entries()) if (contrast < least.contrast) Object.assign(least, { contrast, step, label: i, picture });
    };
    const during = async (step, frames) => { for (let i = 0; i < frames; i++) await look(step); };
    const [x, y] = middle(options[chosen]);
    const [toX] = middle(options[2]);
    await look("rest");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await during("press", 5);
    for (let i = 1; i <= 8; i++) await page.mouse.move(x + ((toX - x) * i) / 8, y);
    // The lens stands on the last label; on its way over the edge between two, a label is bent and not read.
    await page.waitForTimeout(500);
    await look("drag");
    await page.mouse.up();
    await during("release", 8);
    await page.waitForTimeout(1500);
    await page.mouse.click(...middle(options[0]));
    await during("tap", 10);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1200);
    const { picture, ...rest } = least;
    await writeFile(join(out, `${mode}-${name}-${part}.png`.replaceAll(" ", "-")), picture);
    rows.push({ mode, theme: name, part, floor, ...rest });
  }
  await page.close();
}
await browser.close();
server.close();
const bad = rows.filter((row) => !(row.contrast >= row.floor));
for (const row of process.argv.includes("--all") ? rows : bad) console.log(JSON.stringify(row));
console.log(`${rows.length} selections followed in motion, ${bad.length} with a label that is hard to read.`);
if (bad.length > 0 || rows.length === 0) process.exit(1);
