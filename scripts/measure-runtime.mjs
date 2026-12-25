import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { installSource, loadEsbuild, loadRegistry, packageDependencies, root } from "./lib/installed-source.mjs";

// Mount, re-render and idle cost of installed components in Chromium with the
// CPU slowed down. Needs Playwright: it is not a dependency of this repository.
const args = process.argv.slice(2);
const asJson = args.includes("--json");
const throttle = Number(args.find((arg) => arg.startsWith("--cpu="))?.slice(6) ?? 4);
const only = args.find((arg) => arg.startsWith("--only="))?.slice(7);
const components = ["button", "input", "checkbox", "switch", "card", "tabs", "tooltip", "select", "data-table"];

function loadPlaywright() {
  for (const from of [path.join(root, "package.json"), "/opt/node-tools/package.json"]) {
    try {
      return createRequire(from)("playwright");
    } catch {}
  }
  throw new Error("Playwright is not installed. Install it, or run this where it is available.");
}

const instrument = () => {
  const live = { mutationObservers: 0, resizeObservers: 0, intersectionObservers: 0, listeners: 0, globalListeners: 0, intervals: 0, frames: 0 };
  for (const [name, key] of [["MutationObserver", "mutationObservers"], ["ResizeObserver", "resizeObservers"], ["IntersectionObserver", "intersectionObservers"]]) {
    const Native = window[name];
    window[name] = class extends Native {
      #on = false;
      observe(...rest) { if (!this.#on) { this.#on = true; live[key] += 1; } return super.observe(...rest); }
      disconnect() { if (this.#on) { this.#on = false; live[key] -= 1; } return super.disconnect(); }
    };
  }
  const add = EventTarget.prototype.addEventListener;
  const remove = EventTarget.prototype.removeEventListener;
  const isGlobal = (target) => target === window || target === document || target === document.documentElement || target === document.body;
  const react = (target) => target instanceof Element && target.id === "root";
  EventTarget.prototype.addEventListener = function (...rest) { if (!react(this)) { live.listeners += 1; if (isGlobal(this)) live.globalListeners += 1; } return add.apply(this, rest); };
  EventTarget.prototype.removeEventListener = function (...rest) { if (!react(this)) { live.listeners -= 1; if (isGlobal(this)) live.globalListeners -= 1; } return remove.apply(this, rest); };
  const interval = window.setInterval;
  window.setInterval = (...rest) => { live.intervals += 1; return interval(...rest); };
  const raf = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback) => { live.frames += 1; return raf(callback); };
  window.liveCounts = live;
};

const registry = await loadRegistry();
const app = await mkdtemp(path.join(os.tmpdir(), "virtari-runtime-"));
const results = [];
try {
  const owner = await installSource(registry, components, app);
  await cp(path.join(root, "scripts", "lib", "runtime-harness.tsx"), path.join(app, "harness.tsx"));
  await loadEsbuild().build({
    entryPoints: [path.join(app, "harness.tsx")],
    outdir: path.join(app, "out"),
    bundle: true,
    format: "iife",
    minify: true,
    target: "es2022",
    jsx: "automatic",
    logLevel: "error",
    define: { "process.env.NODE_ENV": '"production"' },
    loader: { ".svg": "dataurl", ".woff2": "empty", ".woff": "empty", ".ttf": "empty" },
    plugins: [packageDependencies(owner, ["react", "react-dom"])],
  });
  await writeFile(path.join(app, "out", "index.html"), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="harness.css"><body><div id="root"></div><script src="harness.js"></script>');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  try {
    const probe = await browser.newPage();
    await probe.goto(`file://${path.join(app, "out", "index.html")}`);
    const names = (await probe.evaluate(() => window.scenarioNames)).filter((name) => !only || name.includes(only));
    await probe.close();
    for (const name of names) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      await page.addInitScript(instrument);
      await page.goto(`file://${path.join(app, "out", "index.html")}`);
      const client = await page.context().newCDPSession(page);
      await client.send("Performance.enable");
      await client.send("Emulation.setCPUThrottlingRate", { rate: throttle });
      const metrics = async () => Object.fromEntries((await client.send("Performance.getMetrics")).metrics.map((metric) => [metric.name, metric.value]));
      const before = await metrics();
      const mountMs = await page.evaluate((scenario) => window.mount(scenario), name);
      const mounted = await metrics();
      const live = await page.evaluate(() => ({ ...window.liveCounts }));
      await page.evaluate(() => { window.liveCounts.frames = 0; });
      await page.waitForTimeout(1500);
      const idle = await metrics();
      const idleFrames = await page.evaluate(() => window.liveCounts.frames);
      const rerenderMs = await page.evaluate(() => window.rerender());
      const after = await metrics();
      const delta = (to, from, key) => to[key] - from[key];
      results.push({
        name,
        mountMs: Math.round(mountMs),
        mountLayouts: delta(mounted, before, "LayoutCount"),
        mountStyleRecalcs: delta(mounted, before, "RecalcStyleCount"),
        mountLayoutMs: Math.round(delta(mounted, before, "LayoutDuration") * 1000),
        mountStyleMs: Math.round(delta(mounted, before, "RecalcStyleDuration") * 1000),
        mountScriptMs: Math.round(delta(mounted, before, "ScriptDuration") * 1000),
        rerenderMs: Math.round(rerenderMs),
        rerenderLayouts: delta(after, idle, "LayoutCount"),
        idleScriptMs: Math.round(delta(idle, mounted, "ScriptDuration") * 1000),
        idleLayouts: delta(idle, mounted, "LayoutCount"),
        idleFrames,
        domNodes: Math.round(mounted.Nodes - before.Nodes),
        heapMb: Number((mounted.JSHeapUsedSize / 1048576).toFixed(1)),
        ...live,
        errors,
      });
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  await rm(app, { recursive: true, force: true });
}

if (asJson) {
  console.log(JSON.stringify({ cpuThrottle: throttle, results }, null, 2));
} else {
  const columns = [["mountMs", "mount"], ["mountScriptMs", "script"], ["mountLayoutMs", "layout"], ["mountStyleMs", "style"], ["mountLayouts", "layouts"], ["rerenderMs", "rerender"], ["idleScriptMs", "idle js"], ["idleFrames", "idle raf"], ["mutationObservers", "MO"], ["resizeObservers", "RO"], ["listeners", "listeners"], ["globalListeners", "global"], ["domNodes", "nodes"]];
  console.log(`Chromium, phone viewport, CPU slowed ${throttle}x. Times in ms.\n`);
  console.log(`${"scenario".padEnd(36)}${columns.map(([, label]) => label.padStart(10)).join("")}`);
  for (const row of results) {
    console.log(`${row.name.padEnd(36)}${columns.map(([key]) => String(row[key]).padStart(10)).join("")}`);
    for (const error of row.errors) console.log(`  error: ${error}`);
  }
}
