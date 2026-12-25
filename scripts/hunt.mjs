// Temporary: which part of the page makes WebKit stop answering. Every case runs several times in a new browser.
import { createServer } from "node:http"; import { readFileSync, readdirSync } from "node:fs"; import { join, extname } from "node:path"; import { execSync } from "node:child_process";
import { webkit } from "playwright";
const site = process.argv[2]; const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
let edit = (t) => t; const sh = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8 }).toString(); } catch (e) { return String(e.stdout ?? ""); } };
const server = createServer((q, s) => { const p = new URL(q.url, "http://x").pathname; try { let b = readFileSync(join(site, p)); if (p.endsWith(".css")) b = edit(b.toString()); s.writeHead(200, { "content-type": T[extname(p)] ?? "application/octet-stream" }).end(b); } catch { s.writeHead(404).end(); } });
await new Promise((d) => server.listen(0, "127.0.0.1", d)); const home = `http://127.0.0.1:${server.address().port}`;
const one = async (route, look) => {
  const browser = await webkit.launch(); const page = await browser.newPage(); let crash = ""; const fonts = []; const t0 = Date.now(); let last = 0;
  page.on("crash", () => { crash = " CRASH"; }); page.on("requestfinished", (r) => { if (/gstatic|googleapis/.test(r.url())) fonts.push(r.url().replace(/.*\/s\/(\w+)\/.*/, "$1").slice(0, 40)); });
  if (route) await page.route("**/*", route);
  const run = (async () => { await page.goto(`${home}/motion-lab.html`, { timeout: 20000 }); const e = Date.now() + 12000; while (Date.now() < e) { await page.evaluate(() => new Promise((d) => requestAnimationFrame(() => setTimeout(d, 30)))); last = Date.now() - t0; await page.waitForTimeout(300); } return "ok"; })().catch((e) => "ERR " + String(e).slice(0, 80));
  const r = await Promise.race([run, new Promise((d) => setTimeout(() => d("STUCK"), 26000))]);
  let threads = ""; if (r !== "ok" && look) { const pid = sh("pgrep -f WPEWebProcess | tail -1").trim(); threads = "\n" + sh(`ps -L -o comm,stat,time,wchan:32 -p ${pid} | head -60`); threads += sh(`sudo gdb -batch -p ${pid} -ex "thread apply 1 bt 40" 2>/dev/null | grep '^#' | cut -c1-220`); }
  sh("pkill -9 -f WPEWebProcess; pkill -9 -f MiniBrowser"); await Promise.race([browser.close().catch(() => {}), new Promise((d) => setTimeout(d, 1500))]);
  return `${r}${crash} answered until ${last} fonts ${fonts.length} ${[...new Set(fonts)].join(",")}${threads}`;
};
const noImport = (t) => t.replace(/@import\s*(url\()?"https:\/\/fonts[^;]*;/g, "");
const plain = (t) => t.replace(/(-webkit-)?backdrop-filter:[^;}]*/g, "");
const family = (f) => (t) => t.replace(/@import\s*(url\()?"https:\/\/fonts[^;]*;/g, `@import url("https://fonts.googleapis.com/css2?family=${f}&display=swap");`);
const cases = { "as it is": [(t) => t], "no web fonts": [noImport], "font files blocked": [(t) => t, (r) => /gstatic/.test(r.request().url()) ? r.abort() : r.continue()], "no backdrop-filter": [plain], "no animation": [(t) => t + "*,*::before,*::after{animation:none!important;transition:none!important}"], "Geist only": [family("Geist:wght@400..700")], "Geist fixed weights": [family("Geist:wght@400;600")], "Vazirmatn only": [family("Vazirmatn:wght@400..700")] };
for (const round of [1, 2, 3]) for (const [name, [e, route]] of Object.entries(cases)) { edit = e; console.log(`R${round} ${name}: ${await one(route, round === 1 && name === "as it is")}`); }
process.exit(0);
