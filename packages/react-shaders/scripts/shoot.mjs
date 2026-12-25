#!/usr/bin/env node
/*
 * Photographs shaders in Chromium, to judge them by eye.
 *
 *   node scripts/shoot.mjs mesh                         every palette, light and dark
 *   node scripts/shoot.mjs mesh silk --palette=dusk     several shaders in one palette
 *   node scripts/shoot.mjs --palette=brand              every shader
 *   node scripts/shoot.mjs mesh --palette=tide --time=0,4,8,12     movement, as frames side by side
 *
 * Options: --palette --theme --strength --time --seed --scale --params='{"warp":1}' --width --height --density --out
 */
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const esbuild = createRequire(require.resolve("tsup"))("esbuild");
const names = [], options = {};
for (const arg of process.argv.slice(2)) {
  const match = arg.match(/^--([\w-]+)=(.*)$/);
  if (match) options[match[1]] = match[2];
  else names.push(arg);
}
const width = Number(options.width ?? 420), height = Number(options.height ?? 300);
const setup = {
  names, width, height, palettes: options.palette?.split(","), times: options.time?.split(",").map(Number) ?? [null], seed: Number(options.seed ?? 0),
  scale: Number(options.scale ?? 1), strength: options.strength ?? "vivid", params: JSON.parse(options.params ?? "{}"),
};

const entry = `
import { createRoot } from "react-dom/client";
import * as pack from "./src/index";
import "../tokens/src/index.css";
import "./src/Shader.css";
const setup = ${JSON.stringify(setup)};
const all = Object.values(pack).filter((value) => value && typeof value === "object" && "source" in value);
const shaders = setup.names.length ? setup.names.map((name) => { const found = all.find((shader) => shader.name === name); if (!found) throw new Error("No shader named " + name); return found; }) : all;
const palettes = setup.palettes ?? (setup.names.length === 1 ? pack.SHADER_PALETTES : ["brand"]);
createRoot(document.getElementById("root")).render(shaders.flatMap((shader) => palettes.flatMap((palette) => setup.times.map((time) => (
  <figure key={shader.name + palette + time}>
    <pack.Shader shader={shader} palette={palette} strength={isNaN(Number(setup.strength)) ? setup.strength : Number(setup.strength)} time={time ?? undefined} motion="still" seed={setup.seed} scale={setup.scale} params={setup.params} style={{ width: setup.width, height: setup.height }} />
    <figcaption>{shader.name} · {palette}{time === null ? "" : " · " + time + "s"}</figcaption>
  </figure>
)))));`;

const built = await esbuild.build({
  stdin: { contents: entry, resolveDir: path.join(here, ".."), loader: "tsx" }, bundle: true, write: false, outdir: "out", jsx: "automatic", format: "iife",
  alias: { "@virtari-packages/shaders-core": path.join(root, "packages/shaders-core/src/index.ts"), "@virtari-packages/utils": path.join(root, "packages/utils/src/index.ts") },
  define: { "process.env.NODE_ENV": '"production"' }, loader: { ".woff2": "empty" }, logLevel: "error",
});
const file = (extension) => built.outputFiles.find((output) => output.path.endsWith(extension)).text;
const browser = await chromium.launch();
for (const theme of options.theme?.split(",") ?? ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: Math.max(480, (width + 16) * 4 + 16), height: 800 }, deviceScaleFactor: Number(options.density ?? 1) });
  page.on("pageerror", (error) => { console.error(error.message); process.exitCode = 1; });
  page.on("console", (message) => { if (message.type() === "error") { console.error(message.text()); process.exitCode = 1; } });
  await page.setContent(`<!doctype html><html data-theme="${theme}"><style>${file(".css")}</style><style>body{margin:16px;background:var(--vds-canvas-bg);color:var(--vds-color-text);font:12px sans-serif}#root{display:flex;flex-wrap:wrap;gap:16px}figure{margin:0}</style><div id="root"></div>`);
  await page.addScriptTag({ content: file(".js") });
  await page.evaluate(() => { document.body.style.minBlockSize = "1px"; });
  const size = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: page.viewportSize().width, height: size });
  await page.waitForFunction(() => [...document.querySelectorAll(".vds-shader__art")].every((art) => "ready" in art.dataset), null, { timeout: 60000 }).catch(() => { console.error("Some shaders were not drawn"); process.exitCode = 1; });
  await page.waitForTimeout(600);
  const out = path.resolve(options.out ?? "/tmp", `shaders-${names.join("-") || "all"}-${theme}.png`);
  await page.screenshot({ path: out });
  console.log(out);
}
await browser.close();
