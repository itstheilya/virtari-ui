#!/usr/bin/env node
/*
 * Photographs shaders in Chromium, to judge them by eye.
 *
 *   node scripts/shoot.mjs mesh                         every palette, light and dark
 *   node scripts/shoot.mjs mesh silk --palette=dusk     several shaders in one palette
 *   node scripts/shoot.mjs --palette=brand              every shader
 *   node scripts/shoot.mjs mesh --palette=tide --time=0,4,8,12     movement, as frames side by side
 *   node scripts/shoot.mjs ripple --palette=brand --gesture=drag        a gesture, as frames side by side
 *
 * Gestures: tap (two presses), drag (a curved stroke, then let go) and scroll (through the screen, fast in the middle).
 * They run through the same input springs as in the component. --frames=5 sets how many moments are shown.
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
  gesture: options.gesture ?? null, frames: Number(options.frames ?? 5), scale: Number(options.scale ?? 1), strength: options.strength ?? "vivid", params: JSON.parse(options.params ?? "{}"),
};

const entry = `
import { createRoot } from "react-dom/client";
import * as pack from "./src/index";
import { useEffect, useRef } from "react";
import { borrowPainter } from "./src/gl";
import { readPalette } from "./src/color";
import "../tokens/src/index.css";
import "./src/Shader.css";
const setup = ${JSON.stringify(setup)};
const all = Object.values(pack).filter((value) => value && typeof value === "object" && "source" in value);
const shaders = setup.names.length ? setup.names.map((name) => { const found = all.find((shader) => shader.name === name); if (!found) throw new Error("No shader named " + name); return found; }) : all;
const palettes = setup.palettes ?? (setup.names.length === 1 ? pack.SHADER_PALETTES : ["brand"]);
/* The input state after \`until\` seconds of a gesture that lasts 1.6 seconds and then rests. */
function play(gesture, until) {
  const state = pack.createInput(), dt = 1 / 60;
  pack.placeInput(state, gesture === "scroll" ? 0.15 : 0.5);
  let down = false, last = 0.15;
  for (let now = 0; now < until; now += dt) {
    const k = Math.min(1, now / 1.6);
    if (gesture === "drag") {
      const x = 0.15 + 0.7 * k, y = 0.5 + 0.26 * Math.sin(k * 5.5);
      if (!down) { pack.pressInput(state, x, y); down = true; }
      if (k < 1) pack.moveInput(state, x, y); else pack.releaseInput(state, true);
    } else if (gesture === "tap") {
      if (now < dt) pack.pressInput(state, 0.32, 0.42);
      if (now > 0.12 && now < 0.12 + dt) pack.releaseInput(state, true);
      if (now > 0.7 && now < 0.7 + dt) pack.pressInput(state, 0.7, 0.62);
      if (now > 0.85 && now < 0.85 + dt) pack.releaseInput(state, true);
    } else if (gesture === "scroll") {
      const eased = k * k * (3 - 2 * k), place = 0.15 + 0.7 * eased;
      pack.scrollInput(state, place, (place - last) * 2600);
      last = place;
    }
    pack.stepInput(state, dt);
  }
  return state;
}
function Moment({ shader, palette, at }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, target = canvas.getContext("2d"), ratio = devicePixelRatio;
    canvas.width = setup.width * ratio; canvas.height = setup.height * ratio;
    const input = play(setup.gesture, at), colors = readPalette(canvas.parentElement, palette), { painter } = borrowPainter(() => {});
    const draw = () => {
      const result = painter.paint({ shader, palette: colors.palette, dark: colors.dark, width: setup.width, height: setup.height, density: ratio, time: shader.still + at, scale: setup.scale, angle: 0, seed: setup.seed, mirror: false,
        strength: pack.strengthOf(isNaN(Number(setup.strength)) ? setup.strength : Number(setup.strength), colors.palette), pointer: input.place, inputs: pack.inputUniforms(input, shader.input), params: pack.paramsOf(shader, setup.params) }, target);
      if (result === "wait") requestAnimationFrame(draw); else canvas.parentElement.dataset.ready = "";
    };
    draw();
  }, []);
  return <div className="vds-shader vds-shader__art" style={{ position: "relative", inset: "auto", contain: "none", zIndex: 0 }}><canvas ref={ref} style={{ width: setup.width, height: setup.height, display: "block" }} /></div>;
}
createRoot(document.getElementById("root")).render(shaders.flatMap((shader) => palettes.flatMap((palette) => setup.gesture ? Array.from({ length: setup.frames }, (_, index) => {
  const at = setup.frames === 1 ? 0.9 : 0.15 + (index * 2.4) / (setup.frames - 1);
  return <figure key={shader.name + palette + at}><Moment shader={shader} palette={palette} at={at} /><figcaption>{shader.name} · {palette} · {setup.gesture} {at.toFixed(2)}s</figcaption></figure>;
}) : setup.times.map((time) => (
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
  const page = await browser.newPage({ viewport: { width: Math.max(480, (width + 16) * (options.gesture ? Math.min(5, setup.frames) : 4) + 16), height: 800 }, deviceScaleFactor: Number(options.density ?? 1) });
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
