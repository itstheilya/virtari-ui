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
// What the engine itself says: its log, the kernel's line about the crash, and the stack in the core file.
sh("sudo sysctl -w kernel.core_pattern=/tmp/cores/core.%e.%p kernel.yama.ptrace_scope=0; mkdir -p /tmp/cores; sudo dmesg -C");
console.log("memory", sh("free -m | head -2"), sh("df -h /dev/shm | tail -1"), sh("nproc"));
const exe = sh("find /home/runner/.cache/ms-playwright -name WPEWebProcess -type f | head -1").trim(); console.log("exe", exe);
for (const path of ["motion-lab.html", "motion-lab.html"]) {
  const browser = await webkit.launch(); const page = await browser.newPage(); let crash = false; page.on("crash", () => { crash = true; }); const t = Date.now();
  page.goto(`${home}/${path}`).catch(() => {});
  let peak = 0; while (Date.now() - t < 25000 && !crash) { await new Promise((d) => setTimeout(d, 100)); const m = +sh("ps -eo rss,comm | grep WPEWeb | sort -n | tail -1 | awk '{print $1}'"); peak = Math.max(peak, m); }
  console.log("RUN", path, crash ? "CRASH" : "no crash event", "after", Date.now() - t, "peak MB", Math.round(peak / 1024));
  if (!crash) { let ok = false; await Promise.race([page.evaluate(() => 1).then(() => { ok = true; }).catch(() => {}), new Promise((d) => setTimeout(d, 3000))]); console.log("answers", ok); if (!ok) for (const pid of sh("ps -eo pid,comm | grep WPEWeb | awk '{print $1}'").trim().split("\n")) console.log("STACKS", sh("ps -L -o comm,stat,time,wchan:30 -p " + pid), sh(`sudo gdb -batch -p ${pid} -ex "thread apply all bt 25" 2>/dev/null | grep -E '^#|^Thread' | cut -c1-200 | head -260`)); }
  await new Promise((d) => setTimeout(d, 6000)); console.log("KERNEL", sh("sudo dmesg | tail -12"));
  for (const core of sh("ls /tmp/cores").trim().split("\n")) if (core) console.log("CORE", core, sh(`sudo gdb -batch "${exe}" /tmp/cores/${core} -ex "info registers rip" -ex "bt 45" 2>/dev/null | grep -vE '^warning|^\\[New|Reading' | cut -c1-240 | tail -60`));
  sh("sudo rm -f /tmp/cores/*; pkill -9 -f WPEWebProcess; pkill -9 -f MiniBrowser"); await Promise.race([browser.close().catch(() => {}), new Promise((d) => setTimeout(d, 1500))]);
}
process.exit(0);
