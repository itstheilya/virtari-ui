// Draws the liquid glass of the live preview in a real browser engine and fails when it is missing.
// node scripts/check-glass-engines.mjs <webkit|firefox|chromium> <folder of the built preview> <folder for pictures>
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { createRequire } from "node:module";

const [engine, site, out] = process.argv.slice(2);
const playwright = createRequire(join(process.cwd(), "noop.js"))("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".avif": "image/avif", ".webp": "image/webp", ".png": "image/png" };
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

// A runner has no graphics card: Firefox draws WebGL in software only when it is told to.
const browser = await playwright[engine].launch(engine === "firefox" ? { firefoxUserPrefs: { "webgl.force-enabled": true, "webgl.disable-fail-if-major-performance-caveat": true } } : {});
let failed = false;
for (const [name, width, height] of [["desktop", 1280, 900], ["phone", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: name === "phone" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/motion-lab.html`);
  const tabs = page.locator(".lab-hero__tabs");
  const ready = await page.locator(".lab-hero__tabs[data-vds-glass-ready], .lab-hero__tabs [data-vds-glass-ready]").first().waitFor({ timeout: 30_000 }).then(() => true, () => false);
  const shot = (step) => page.screenshot({ path: join(out, `${engine}-${name}-${step}.png`) });
  const frames = () => page.evaluate(() => new Promise((done) => {
    const times = [];
    let last = performance.now();
    const step = (now) => {
      times.push(now - last);
      last = now;
      if (times.length < 90) return requestAnimationFrame(step);
      times.sort((a, b) => a - b);
      done({ median: +times[45].toFixed(1), slowest: +times[88].toFixed(1) });
    };
    requestAnimationFrame(step);
  }));
  const drag = async () => {
    const boxes = await tabs.getByRole("radio").evaluateAll((all) => all.map((el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
    await page.mouse.move(...boxes[1]);
    await page.mouse.down();
    await page.waitForTimeout(400);
    const timing = frames();
    for (let i = 0; i <= 40; i++) {
      await page.mouse.move(boxes[1][0] + (boxes[2][0] - boxes[1][0]) * (0.5 + 0.4 * Math.sin(i / 4)), boxes[1][1]);
      await page.waitForTimeout(16);
    }
    return timing;
  };
  await page.waitForTimeout(1500);
  await shot("light");
  const moving = await drag();
  await shot("drag");
  await page.mouse.up();
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForTimeout(1500);
  await drag();
  await shot("dark");
  await page.mouse.up();
  const info = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const names = gl?.getExtension("WEBGL_debug_renderer_info");
    return { agent: navigator.userAgent, gpu: gl?.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "no WebGL2", glass: document.querySelectorAll("[data-vds-glass-ready]").length };
  });
  console.log(JSON.stringify({ engine, name, ready, moving, ...info, errors }));
  failed ||= !ready || errors.length > 0;
  await page.close();
}
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
