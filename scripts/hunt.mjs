// Temporary: the same page in one WebKit version, several times.
import { createServer } from "node:http"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path";
import { webkit } from "playwright";
const site = process.argv[2]; const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
const server = createServer((q, s) => { const p = new URL(q.url, "http://x").pathname; try { s.writeHead(200, { "content-type": T[extname(p)] ?? "application/octet-stream" }).end(readFileSync(join(site, p))); } catch { s.writeHead(404).end(); } });
await new Promise((d) => server.listen(0, "127.0.0.1", d)); const home = `http://127.0.0.1:${server.address().port}`;
for (let i = 0; i < 4; i++) {
  const browser = await webkit.launch(); const page = await browser.newPage(); let crash = false, last = 0; page.on("crash", () => { crash = true; }); const t = Date.now();
  const run = (async () => { await page.goto(`${home}/motion-lab.html`, { timeout: 20000 }); while (Date.now() - t < 20000) { await page.evaluate(() => new Promise((d) => requestAnimationFrame(() => setTimeout(d, 30)))); last = Date.now() - t; await page.mouse.wheel(0, 300).catch(() => {}); await page.waitForTimeout(400); } return "OK"; })().catch((e) => "failed " + String(e).split("\\n")[0].slice(0, 90));
  const r = await Promise.race([run, new Promise((d) => setTimeout(() => d("STUCK"), 26000))]);
  console.log("VERSION", process.env.PW, "webkit", browser.version(), "run", i + 1, r, crash ? "CRASH" : "", "answered until", last);
  await Promise.race([browser.close().catch(() => {}), new Promise((d) => setTimeout(d, 2000))]);
}
process.exit(0);
