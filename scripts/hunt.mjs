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
const bare = () => "";
const { default: postcss } = await import("postcss");
const file = readdirSync(join(site, "assets")).find((f) => /^style.*css$/.test(f)); const sheet = (() => { const r = postcss.parse(readFileSync(join(site, "assets", file), "utf8")); r.walkComments((c) => { c.remove(); }); r.walkAtRules("import", (c) => { c.remove(); }); return r.toString(); })();
let browser = await webkit.launch(); let n = 0; const T0 = Date.now(); const left = () => 1100 - (Date.now() - T0) / 1000;
const crashes = async (text) => { n++; edit = () => text; const page = await browser.newPage(); let crash = false; page.on("crash", () => { crash = true; }); let answered = false;
  const run = (async () => { await page.goto(`${home}/motion-lab.html`, { timeout: 9000 }); for (let i = 0; i < 6; i++) { await page.evaluate(() => new Promise((d) => requestAnimationFrame(() => setTimeout(d, 30)))); await page.waitForTimeout(250); } answered = true; })().catch(() => {});
  await Promise.race([run, new Promise((d) => setTimeout(d, 9500))]);
  if (answered && !crash) { await page.close(); return false; }
  sh("pkill -9 -f WPEWebProcess; pkill -9 -f MiniBrowser"); await Promise.race([browser.close().catch(() => {}), new Promise((d) => setTimeout(d, 1000))]); browser = await webkit.launch(); return true; };
const ddmin = async (cur, test, label, until) => { let g = 2; while (cur.length > 1 && left() > until) { const size = Math.ceil(cur.length / g); let hit = false; for (let i = 0; i < cur.length && left() > until; i += size) { if (await test(cur.slice(i, i + size))) { cur = cur.slice(i, i + size); g = 2; hit = true; break; } const rest = [...cur.slice(0, i), ...cur.slice(i + size)]; if (g > 2 && (await test(rest))) { cur = rest; g = Math.max(g - 1, 2); hit = true; break; } } if (!hit) { if (g >= cur.length) break; g = Math.min(cur.length, g * 2); } } console.log(label, "trials", n, "left", cur.length, "seconds", Math.round(left())); return cur; };
const pick = (text, units, keep) => { const r = postcss.parse(text); const s = new Set(keep); units(r).forEach((x, i) => { if (!s.has(i)) x.remove(); }); let again = true; while (again) { again = false; r.walk((x) => { if (x.type !== "decl" && x.nodes && !x.nodes.length) { x.remove(); again = true; } }); } return r.toString(); };
const all = (r) => { const o = []; r.walkDecls((d) => o.push(d)); return o; };
const blurs = (r) => all(r).filter((d) => /backdrop-filter$/.test(d.prop));
const rules = (r) => { const o = []; r.walk((x) => { if ((x.type === "rule" && !x.nodes.some((c) => c.nodes)) || (x.type === "atrule" && (!x.nodes || /font-face|keyframes|property/.test(x.name)))) if (!/keyframes/.test(x.parent?.name ?? "")) o.push(x); }); return o; };
let c = sheet; console.log("whole", await crashes(c), "without blurs", await crashes(pick(c, blurs, [])));
const some = async (units, label, until) => { const total = units(postcss.parse(c)).length; const k = await ddmin([...Array(total).keys()], (l) => crashes(pick(c, units, l)), label, until); c = pick(c, units, k); console.log(label, "CSS", c.length, (await crashes(c)) ? "CRASHES" : "ok"); };
await some(blurs, "blurs", 800); for (const d of blurs(postcss.parse(c))) console.log("KEPT", d.parent.selector, "{", d.toString(), "}");
await some(rules, "rules", 250); await some(all, "decls", 0); console.log("CSS", c.slice(0, 6000));
process.exit(0);
