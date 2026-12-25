// Measures, in pictures of a real browser, that a selected option on glass can be told from its neighbours.
// node scripts/check-glass-selected.mjs <folder of the built preview> <folder for pictures> [--all]
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { createRequire } from "node:module";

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

const browser = await chromium.launch();
const rows = [];
for (const theme of ["light", "dark"]) for (const mode of ["liquid", "crystal"]) for (const back of ["plain", "busy"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1500 } });
  await page.goto(`http://127.0.0.1:${server.address().port}/glass-selected.html?theme=${theme}&mode=${mode}&back=${back}`);
  await page.locator("[data-vds-glass-ready]").first().waitFor({ timeout: 90_000 });
  // Glass is made a piece at a time: go on when no more of it has come for a while.
  for (let drawn = 0, quiet = 0; quiet < 4; ) {
    await page.waitForTimeout(1000);
    const now = await page.locator("[data-vds-glass-ready]").count();
    quiet = now === drawn ? quiet + 1 : 0;
    drawn = now;
  }
  const look = async () => {
    const picture = await page.screenshot({ path: join(out, `${theme}-${mode}-${back}.png`) });
    return page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d");
      context.drawImage(image, 0, 0);
      const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      const light = ([r, g, b]) => 0.2126 * linear(r / 255) + 0.7152 * linear(g / 255) + 0.0722 * linear(b / 255);
      const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
      const apart = (a, b) => Math.hypot(...a.map((c, i) => c - b[i]));
      /** The fill of a part (the middle value of its pixels), its ink (the color furthest from the fill), and its strongest straight edge line. */
      const read = (el) => {
        const box = el.getBoundingClientRect();
        const [x, y, w, h] = [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)];
        const { data: px } = context.getImageData(x, y, w, h);
        const at = (i) => [px[i], px[i + 1], px[i + 2]];
        const all = Array.from({ length: w * h }, (_, i) => at(i * 4));
        const inner = all.filter((_, i) => i % w > w * 0.12 && i % w < w * 0.88 && i > w * h * 0.12 && i < w * h * 0.88);
        const middle = (list) => [0, 1, 2].map((c) => list.map((p) => p[c]).sort((a, b) => a - b)[list.length >> 1]);
        const fill = middle(inner);
        const ink = inner.reduce((best, p) => (apart(p, fill) > apart(best, fill) ? p : best), fill);
        const line = [0, 1, 2, h - 3, h - 2, h - 1].map((row) => middle(all.slice(row * w, row * w + w))).reduce((best, p) => (contrast(p, fill) > contrast(best, fill) ? p : best), fill);
        return { fill, ink, line };
      };
      return [...document.querySelectorAll("[data-case]")].map((section) => {
        const scope = section.dataset.case === "select" ? document : section;
        const on = scope.querySelector(section.dataset.on);
        const off = scope.querySelector(section.dataset.off);
        if (!on || !off) return { name: section.dataset.case, missing: `${on ? "" : "selected "}${off ? "" : "unselected"}` };
        const a = read(on);
        const b = read(off);
        const page = section.closest("[data-back]").dataset.back;
        // The color the label is written in, laid over the fill: small letters never show it pure in a picture.
        const written = (el, fill) => {
          const one = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
          one.fillStyle = `rgb(${fill.join(" ")})`;
          one.fillRect(0, 0, 1, 1);
          one.fillStyle = getComputedStyle(el.querySelector(".vds-bottom-nav__label, .vds-control-text") ?? el).color;
          one.fillRect(0, 0, 1, 1);
          return [...one.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        a.ink = written(on, a.fill);
        b.ink = written(off, b.fill);
        const two = (n) => +n.toFixed(2);
        const row = { name: section.dataset.case, page, fill: two(contrast(a.fill, b.fill)), ink: Math.round(apart(a.ink, b.ink)), line: two(contrast(a.line, a.fill) / contrast(b.line, b.fill)), mark: "mark" in section.dataset, text: two(contrast(a.ink, a.fill)), textOff: two(contrast(b.ink, b.fill)) };
        // One strong sign, or two lighter ones: a faint shade alone is not a state (WCAG 1.4.11, 1.4.1).
        const lighter = [row.fill >= 1.12, row.ink >= 40, row.line >= 1.5, row.mark].filter(Boolean).length;
        const problems = [];
        // A control with no material of its own takes what the page gives it: held to this on the plain page.
        if (page !== "plain" && "bare" in section.dataset) return { ...row, problems };
        if (!(row.fill >= 3 || row.line >= 3 || lighter >= 2)) problems.push("the selected part looks like its neighbours");
        if (row.text < 4.5) problems.push("the selected label is under 4.5:1");
        if (row.textOff < 4.5) problems.push("the other labels are under 4.5:1");
        return { ...row, problems };
      });
    }, picture.toString("base64"));
  };
  let found = (await look()).filter((row) => row.name !== "select");
  await page.locator('[data-case="select"] button').click();
  await page.waitForTimeout(2500);
  found = [...found, ...(await look()).filter((row) => row.name === "select")];
  rows.push(...found.map((row) => ({ on: `${theme} ${mode} ${back}`, ...row })));
  await page.close();
}
await browser.close();
server.close();
const bad = rows.filter((row) => row.missing || row.problems.length > 0);
for (const row of process.argv.includes("--all") ? rows : bad) console.log(JSON.stringify(row));
console.log(`${rows.length} selected states measured, ${bad.length} not clear enough.`);
if (bad.length > 0 || rows.length === 0) process.exit(1);
