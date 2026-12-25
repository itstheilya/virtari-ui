// Temporary: which part of the page makes WebKit stop answering. Every case runs several times in a new browser.
import { createServer } from "node:http"; import { readFileSync, readdirSync } from "node:fs"; import { join, extname } from "node:path"; import { execSync } from "node:child_process";
import { webkit } from "playwright";
const site = process.argv[2]; const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
let edit = (t) => t; const sh = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8 }).toString(); } catch (e) { return String(e.stdout ?? ""); } };
const server = createServer((q, s) => { const p = new URL(q.url, "http://x").pathname; try { if (p.startsWith("/bare")) return s.writeHead(200, { "content-type": "text/html" }).end(bare(new URL(q.url, "http://x").searchParams)); let b = readFileSync(join(site, p)); if (p.endsWith(".css")) b = edit(b.toString()); s.writeHead(200, { "content-type": T[extname(p)] ?? "application/octet-stream" }).end(b); } catch { s.writeHead(404).end(); } });
await new Promise((d) => server.listen(0, "127.0.0.1", d)); const home = `http://127.0.0.1:${server.address().port}`;
const one = async (route, look, path = "motion-lab.html", launch = {}) => {
  const browser = await webkit.launch(launch); const page = await browser.newPage(); let crash = ""; const fonts = []; const t0 = Date.now(); let last = 0;
  page.on("crash", () => { crash = " CRASH"; }); page.on("requestfinished", (r) => { if (/gstatic|googleapis/.test(r.url())) fonts.push(r.url().replace(/.*\/s\/(\w+)\/.*/, "$1").slice(0, 40)); });
  if (route) await page.route("**/*", route);
  const run = (async () => { await page.goto(`${home}/${path}`, { timeout: 20000 }); const e = Date.now() + 12000; while (Date.now() < e) { await page.evaluate(() => new Promise((d) => requestAnimationFrame(() => setTimeout(d, 30)))); last = Date.now() - t0; await page.waitForTimeout(300); } return "ok"; })().catch((e) => "ERR " + String(e).slice(0, 80));
  const r = await Promise.race([run, new Promise((d) => setTimeout(() => d("STUCK"), 26000))]);
  let threads = ""; if (r !== "ok" && look) { threads = "\n" + sh("ps -eo pid,pcpu,rss,stat,args | grep -iE 'web|browser' | grep -v grep | cut -c1-140"); for (const pid of sh("ps -eo pid,comm | grep -iE 'WPEWeb|WebKitWeb' | awk '{print $1}'").trim().split("\n")) if (pid) threads += `\nPID ${pid}\n` + sh(`sudo gdb -batch -p ${pid} -ex "thread apply all bt 14" 2>/dev/null | grep -E '^#|^Thread' | cut -c1-170 | head -150`); }
  sh("pkill -9 -f WPEWebProcess; pkill -9 -f MiniBrowser"); await Promise.race([browser.close().catch(() => {}), new Promise((d) => setTimeout(d, 1500))]);
  return `${r}${crash} answered until ${last} fonts ${fonts.length} ${[...new Set(fonts)].join(",")}${threads}`;
};
const bare = (q) => { const n = +(q.get("n") ?? 1), f = q.get("f") ?? "blur(10px)"; return `<!doctype html><body style="margin:0;height:3000px;background:linear-gradient(red,blue)"><h1>Text behind</h1>` + Array.from({ length: n }, (_, i) => `<div style="position:absolute;left:${20 + (i % 5) * 150}px;top:${20 + Math.floor(i / 5) * 90}px;width:130px;height:70px;border-radius:20px;backdrop-filter:${f}">x</div>`).join(""); };
const values = (fn) => (t) => t.replace(/(backdrop(?:-filter)?\s*:)([^;}]*)/g, (_, a, v) => a + fn(v)).replace(/(--_vds-liquid-tone\s*:)([^;}]*)/g, (_, a, v) => a + fn(v));
const color = /(saturate|contrast|brightness)\([^()]*(\([^()]*(\([^()]*\)[^()]*)*\)[^()]*)*\)/g;
const cases = {
  "as it is": [(t) => t], "bare, one blur": [null, "bare?n=1"], "bare, 20 blurs": [null, "bare?n=20"], "bare, 60 blurs": [null, "bare?n=60"],
  "bare, 20 with colour": [null, "bare?n=20&f=" + encodeURIComponent("blur(6px) saturate(2) contrast(.22) brightness(1.7)")],
  "bare, 20 colour only": [null, "bare?n=20&f=" + encodeURIComponent("saturate(2) contrast(.22) brightness(1.7)")],
  "blur without colour": [values((v) => v.replace(color, ""))], "colour without blur": [values((v) => v.replace(/blur\([^()]*(\([^()]*\)[^()]*)*\)/g, ""))],
  "no backdrop-filter": [(t) => t.replace(/(-webkit-)?backdrop-filter:[^;}]*/g, "")],
  "drawn by the processor": [(t) => t, "motion-lab.html", { env: { ...process.env, WEBKIT_SKIA_ENABLE_CPU_RENDERING: "1" } }],
  "landing as it is": [(t) => t, "docs.html"],
};
for (const round of [1, 2]) for (const [name, [e, path, launch]] of Object.entries(cases)) { edit = e ?? ((t) => t); if (name.startsWith("landing")) continue; console.log(`R${round} ${name}: ${await one(null, round === 1 && /^(as it is|bare, 20 blurs)$/.test(name), path, launch)}`); }
process.exit(0);
