import { createServer } from "node:http"; import { readFileSync, readdirSync } from "node:fs"; import { join, extname } from "node:path";
import { webkit } from "playwright"; import postcss from "postcss";
const site = process.argv[2]; const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
let swap = {}, block = () => false;
const server = createServer((q, s) => { const p = new URL(q.url, "http://x").pathname; if (block(p)) return s.writeHead(404).end(); try { s.writeHead(200, { "content-type": T[extname(p)] ?? "application/octet-stream" }).end(swap[p] ?? readFileSync(join(site, p))); } catch { s.writeHead(404).end(); } });
await new Promise((d) => server.listen(0, "127.0.0.1", d)); const home = `http://127.0.0.1:${server.address().port}`;
const html = readFileSync(join(site, "motion-lab.html"), "utf8"); const cssName = "/assets/" + readdirSync(join(site, "assets")).find((f) => /^style.*css$/.test(f)); const css = readFileSync(join(site, cssName), "utf8");
let browser = await webkit.launch(); let n = 0;
const crashes = async (wait = 1500) => { n++; const page = await browser.newPage(); let dead = false; page.on("crash", () => (dead = true)); try { await page.goto(`${home}/motion-lab.html`, { timeout: 20000 }); for (let t = 0; t < wait && !dead; t += 100) await page.waitForTimeout(100); } catch (e) { if (/crash|closed/i.test(e.message)) dead = true; else console.log("other", e.message.split("\n")[0]); } await page.close().catch(() => {}); if (!browser.isConnected()) browser = await webkit.launch(); return dead; };
const noInline = html.replace(/<style[\s\S]*?<\/style>/g, "");
const V = { asIs: {}, noJs: { block: (p) => p.endsWith(".js") }, noCss: { block: (p) => p.endsWith(".css") }, noImages: { block: (p) => /webp|png|avif/.test(p) }, noFonts: { block: (p) => /woff2/.test(p) }, noInlineStyle: { swap: { "/motion-lab.html": noInline } }, noCssNoInline: { block: (p) => p.endsWith(".css"), swap: { "/motion-lab.html": noInline } }, noJsNoInline: { block: (p) => p.endsWith(".js"), swap: { "/motion-lab.html": noInline } } };
const R = {}; for (const [k, v] of Object.entries(V)) { swap = v.swap ?? {}; block = v.block ?? (() => false); R[k] = await crashes(); console.log(k, R[k] ? "CRASH" : "ok"); }
block = R.noJs ? (p) => p.endsWith(".js") : () => false; swap = R.noInlineStyle ? { "/motion-lab.html": noInline } : {};
if (R.asIs && !R.noCss) {
  const leaves = (root) => { const o = []; root.walk((x) => { if (x.type === "rule" && !x.nodes.some((c) => c.type === "rule" || c.type === "atrule") || (x.type === "atrule" && (!x.nodes || /font-face|keyframes|property/.test(x.name)))) { if (!/keyframes/.test(x.parent?.name ?? "")) o.push(x); } }); return o; };
  const root = postcss.parse(css); const all = leaves(root); all.forEach((x, i) => (x.raws.id = i)); console.log("rules", all.length);
  const make = (keep) => { const r = root.clone(); const L = leaves(r); L.forEach((x, i) => { if (!keep.has(i)) x.remove(); }); r.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove(); }); return r.toString(); };
  const test = async (list) => { swap[cssName] = make(new Set(list)); return crashes(1000); };
  let cur = all.map((_, i) => i), g = 2; const end = Date.now() + 420000;
  while (cur.length > 1 && Date.now() < end) { const size = Math.ceil(cur.length / g); let hit = false; for (let i = 0; i < cur.length && Date.now() < end; i += size) { const rest = [...cur.slice(0, i), ...cur.slice(i + size)]; if (await test(rest)) { cur = rest; g = Math.max(g - 1, 2); hit = true; break; } const part = cur.slice(i, i + size); if (g > 2 || 1) if (await test(part)) { cur = part; g = 2; hit = true; break; } } if (!hit) { if (g >= cur.length) break; g = Math.min(cur.length, g * 2); } console.log(n, cur.length); }
  console.log("LEFT", make(new Set(cur)).slice(0, 6000));
}
await browser.close(); server.close();
