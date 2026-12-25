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

// A runner has no graphics card. Firefox draws WebGL in software only when it is told to, and
// WebKit's page can crash with no display: it is tried with a window first, then without one.
const LAUNCHES = {
  firefox: [{ firefoxUserPrefs: { "webgl.force-enabled": true, "webgl.disable-fail-if-major-performance-caveat": true } }],
  webkit: [{ headless: false }, { headless: false, env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: "1", GALLIUM_DRIVER: "llvmpipe" } }, {}],
}[engine] ?? [{}];
const home = `http://127.0.0.1:${server.address().port}`;
/** Whether a page of nothing but WebGL2 draws, and whether the preview opens, in a browser started this way. */
const probe = async (options) => {
  const trial = await playwright[engine].launch(options);
  const attempt = async (run) => {
    const page = await trial.newPage();
    try {
      return await run(page);
    } catch (error) {
      return String(error.message).split("\n")[0];
    } finally {
      await page.close().catch(() => {});
    }
  };
  const plain = await attempt(async (page) => {
    await page.goto(`${home}/none`);
    return page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return "no WebGL2";
      gl.clearColor(1, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const pixel = new Uint8Array(4);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[0] === 255 ? "draws" : "blank";
    });
  });
  const open = (without) => attempt(async (page) => {
    if (without) await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); };
    });
    await page.goto(`${home}/motion-lab.html`);
    await page.waitForTimeout(3000);
    return "opens";
  });
  const result = { plain, preview: await open(false), previewWithoutWebGL: await open(true) };
  await trial.close();
  return result;
};
let launch = LAUNCHES[0];
if (LAUNCHES.length > 1) for (const options of LAUNCHES) {
  const result = await probe(options).catch((error) => ({ plain: String(error.message).split("\n")[0] }));
  console.log(JSON.stringify({ engine, probe: { headless: options.headless ?? true, software: !!options.env }, ...result }));
  launch = options;
  if (result.preview === "opens") break;
}
const browser = await playwright[engine].launch(launch);
let failed = false;
for (const [name, width, height] of [["desktop", 1280, 900], ["phone", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: name === "phone" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${home}/motion-lab.html`);
  const tabs = page.locator(".lab-hero__tabs");
  const ready = await page.locator(".lab-hero__tabs[data-vds-glass-ready], .lab-hero__tabs [data-vds-glass-ready]").first().waitFor({ timeout: 30_000 }).then(() => true, () => false);
  const looks = {};
  /** Keeps the picture, and what the glass tabs look like in it: their mean colour, and how much of the page shows through (0 is a flat, matte bar). */
  const shot = async (step) => {
    await page.screenshot({ path: join(out, `${engine}-${name}-${step}.png`) });
    const picture = (await tabs.screenshot()).toString("base64");
    looks[step] = await page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const { data: px } = context.getImageData(0, 0, image.width, image.height);
      const mean = [0, 0, 0];
      const light = [];
      for (let i = 0; i < px.length; i += 4) {
        for (let c = 0; c < 3; c++) mean[c] += px[i + c];
        light.push(0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]);
      }
      const average = light.reduce((a, b) => a + b, 0) / light.length;
      return { mean: mean.map((c) => Math.round(c / light.length)), spread: +Math.sqrt(light.reduce((a, b) => a + (b - average) ** 2, 0) / light.length).toFixed(1) };
    }, picture);
  };
  /** What the selected pill of the tabs says it is painted in: a picture that shows another color was not repainted. */
  const pill = () => page.evaluate(() => {
    const host = document.querySelector(".lab-hero__tabs .vds-tabs-list, .lab-hero__tabs.vds-tabs-list");
    const { backgroundColor, opacity } = getComputedStyle(host, "::after");
    return { backgroundColor, opacity, wanted: getComputedStyle(host).getPropertyValue("--vds-glass-selected"), tone: host.dataset.vdsGlassTone, moving: "vdsGlassMoving" in host.dataset };
  });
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
  // The page behind the glass is given other content, and then its old content back: the glass shows what is there.
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1500);
  await shot("before");
  const rest = await pill();
  await page.waitForTimeout(2500);
  await shot("later");
  await page.evaluate(() => { document.querySelector(".lab-hero__tabs .vds-tabs-list, .lab-hero__tabs.vds-tabs-list").style.setProperty("--nudge", "1"); });
  await page.waitForTimeout(500);
  await shot("nudged");
  await page.evaluate(() => {
    const cover = Object.assign(document.createElement("div"), { id: "cover" });
    cover.style.cssText = "position:absolute;inset:0;background:rgb(0 200 60)";
    document.querySelector(".lab-hero__scene").append(cover);
  });
  await page.waitForTimeout(2000);
  await shot("covered");
  await page.evaluate(() => document.getElementById("cover").remove());
  await page.waitForTimeout(2000);
  await shot("after");
  const apart = (a, b) => Math.max(...looks[a].mean.map((c, i) => Math.abs(c - looks[b].mean[i])));
  // A page that comes in through a filter is the box its glass is placed in until the filter goes.
  const beside = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const view = document.createElement("div");
    view.style.cssText = "position:static;margin:24px;filter:opacity(0.2);transition:filter 100ms";
    const input = Object.assign(document.createElement("input"), { className: "vds-input" });
    view.append(input);
    document.querySelector(".lab-hero").before(view);
    view.scrollIntoView({ block: "center", behavior: "instant" });
    await wait(2500);
    const drawn = "vdsGlassReady" in input.dataset;
    view.style.filter = "none";
    await wait(2000);
    const canvas = view.querySelector("canvas")?.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    view.remove();
    return { drawn, off: canvas ? Math.round(Math.max(Math.abs(canvas.x + canvas.width / 2 - box.x - box.width / 2), Math.abs(canvas.y + canvas.height / 2 - box.y - box.height / 2))) : null };
  });
  const swap = { covered: apart("before", "covered"), after: apart("before", "after"), ...beside };
  const info = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const names = gl?.getExtension("WEBGL_debug_renderer_info");
    return { agent: navigator.userAgent, gpu: gl?.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "no WebGL2", glass: document.querySelectorAll("[data-vds-glass-ready]").length };
  });
  console.log(JSON.stringify({ engine, name, ready, moving, looks, swap, rest, ...info, errors }));
  failed ||= !ready || errors.length > 0 || Object.values(looks).some((look) => look.spread < 3);
  failed ||= swap.covered < 25 || swap.after > 6 || !swap.drawn || swap.off === null || swap.off > 24;
  await page.close();
}
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
