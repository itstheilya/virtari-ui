#!/usr/bin/env node
/*
 * Checks the shader pack in Chromium: every shader compiles, the component
 * survives resizing, theme changes, many instances and remounting, it stops
 * drawing when it should, a shader that reads input answers a pointer or a
 * scroll and rests again, and text stays readable on `quiet`.
 *
 *   node scripts/check.mjs                  everything
 *   node scripts/check.mjs --only=contrast  one part: compile, component, input, loop or contrast
 *   node scripts/check.mjs --shader=mesh,silk --theme=dark
 *   node scripts/check.mjs --json=/tmp/shaders.json     the contrast numbers as a file
 *   node scripts/check.mjs --unlisted       also the shader files that index.ts does not export yet
 *   node scripts/check.mjs --verbose        every check, not only the failed ones
 *
 * A machine without a graphics chip draws on the processor, and the component
 * then draws stills only. The loop checks therefore run in a second page that
 * behaves like a browser which hides the name of its renderer and grants a
 * fast context anyway, so the component animates. Nothing in the package knows
 * about it: the page is prepared before the package loads.
 */
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("This check needs Playwright with Chromium: npm install --global playwright, then npx playwright install chromium.");
  process.exit(2);
}
const esbuild = createRequire(require.resolve("tsup"))("esbuild");
const options = {};
for (const arg of process.argv.slice(2)) {
  const match = arg.match(/^--([\w-]+)(?:=(.*))?$/);
  if (match) options[match[1]] = match[2] ?? "true";
}
const parts = options.only?.split(",") ?? ["compile", "component", "input", "loop", "contrast"];
const themes = options.theme?.split(",") ?? ["light", "dark"];
/** WCAG 2.2, 1.4.3: body text against its background. */
const AA = 4.5;

/* With --unlisted, a shader can be checked before it is exported from the package. */
const unlisted = options.unlisted ? readdirSync(path.join(root, "packages/shaders-core/src/shaders")).filter((name) => name.endsWith(".ts") && name !== "index.ts") : [];

const entry = `
${unlisted.map((name, index) => `import * as unlisted${index} from "../shaders-core/src/shaders/${name}";`).join("\n")}
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import * as pack from "./src/index";
import "../tokens/src/index.css";
import "./src/Shader.css";

const found = [pack, ${unlisted.map((_, index) => `unlisted${index}`).join(", ")}].flatMap((part) => Object.values(part)).filter((value) => value && typeof value === "object" && typeof value.source === "string");
const all = [...new Map(found.map((shader) => [shader.name, shader])).values()];
const byName = new Map(all.map((shader) => [shader.name, shader]));
// Does not compile: \`nothing\` is not declared.
byName.set("broken", { name: "broken", kind: "field", params: {}, still: 0, source: "vec4 shade(vec2 uv, vec2 p, vec2 px, float t) { return nothing; }" });
const mount = document.getElementById("root");
let root = createRoot(mount), shot = null;

const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
probe.canvas.width = probe.canvas.height = 1;
/** A CSS value as sRGB 0 to 255, in the theme of \`host\`, painted on \`under\` when it is translucent. */
function rgbOf(host, value, under) {
  const element = document.createElement("i");
  element.hidden = true;
  host.append(element);
  probe.clearRect(0, 0, 1, 1);
  for (const color of [under, value]) {
    if (!color) continue;
    element.style.color = color;
    probe.fillStyle = "#000";
    probe.fillStyle = getComputedStyle(element).color;
    probe.fillRect(0, 0, 1, 1);
  }
  element.remove();
  return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}
const linear = (value) => { const v = value / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const luminance = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
function labToRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((value) => { const v = Math.min(1, Math.max(0, value)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); });
}
/** Lowest and highest luminance in RGBA pixels, each painted on \`under\`. */
function range(data, under) {
  let low = 1, high = 0, sum = 0, alpha = 255;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    const value = luminance(data[i] * a + under[0] * (1 - a), data[i + 1] * a + under[1] * (1 - a), data[i + 2] * a + under[2] * (1 - a));
    if (value < low) low = value;
    if (value > high) high = value;
    sum += value;
    if (data[i + 3] < alpha) alpha = data[i + 3];
  }
  return { low, high, mean: sum / (data.length / 4), alpha };
}

window.lab = {
  names: all.map((shader) => shader.name),
  inputs: Object.fromEntries(all.map((shader) => [shader.name, shader.input ?? []])),
  kinds: Object.fromEntries(all.map((shader) => [shader.name, shader.kind])),
  stills: Object.fromEntries(all.map((shader) => [shader.name, shader.still])),
  limitsOf: (name) => byName.get(name).params,
  palettes: pack.SHADER_PALETTES,
  strengths: pack.SHADER_STRENGTH,
  limits: pack.SHADER_LIMITS,
  show(items, { spacer = 0 } = {}) {
    flushSync(() => root.render(
      <div id="stage" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-start" }}>
        {spacer > 0 && <div style={{ inlineSize: "100%", blockSize: spacer }} />}
        {items.map((item) => (
          <pack.Shader key={item.key ?? item.id} id={item.id} shader={byName.get(item.shader)} {...item.props} style={{ inlineSize: item.width ?? 240, blockSize: item.height ?? 160, flex: "none", ...item.style }} />
        ))}
      </div>,
    ));
  },
  clear() { flushSync(() => root.render(null)); },
  /** Unmounts the React root as an application would when it leaves the page. */
  restart() { root.unmount(); root = createRoot(mount); },
  ready: (ids) => (ids ?? [...document.querySelectorAll(".vds-shader")].map((element) => element.id)).every((id) => "ready" in document.querySelector("#" + id + " > .vds-shader__art").dataset),
  /** The picture the shader drew, without grain. */
  read(id) {
    const host = document.getElementById(id), canvas = host.querySelector("canvas");
    const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 16) sum += data[i] + 3 * data[i + 1] + 7 * data[i + 2];
    const under = rgbOf(host, "var(--shader-ground)", "var(--vds-canvas-bg, Canvas)");
    return { width: canvas.width, height: canvas.height, sum, under, ...range(data, under), fallback: getComputedStyle(host.querySelector(".vds-shader__art")).getPropertyValue("--shader-fallback") };
  },
  /** Loads a screenshot of the page, so that \`seen\` reads what is really on screen, grain included. */
  async load(base64) {
    const image = await createImageBitmap(await (await fetch("data:image/png;base64," + base64)).blob());
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    shot = canvas.getContext("2d", { willReadFrequently: true });
    shot.drawImage(image, 0, 0);
  },
  seen(id) {
    const box = document.getElementById(id).getBoundingClientRect();
    const x = Math.ceil(box.left + scrollX) + 1, y = Math.ceil(box.top + scrollY) + 1;
    return range(shot.getImageData(x, y, Math.floor(box.width) - 2, Math.floor(box.height) - 2).data, [0, 0, 0]);
  },
  /** Text colors and grounds of the current theme, and the strongest color of each palette at \`strength\` on each ground. */
  colors(strength) {
    const host = document.body;
    const grounds = { canvas: rgbOf(host, "var(--vds-canvas-bg, var(--vds-color-bg))"), surface: rgbOf(host, "var(--vds-surface-bg, var(--vds-canvas-bg))", "var(--vds-canvas-bg, Canvas)") };
    const brandHue = pack.hueOf(pack.rgbToLab(...rgbOf(host, "var(--vds-color-primary-9, #4866e0)").map((value) => value / 255)));
    const ends = {};
    for (const [name, rgb] of Object.entries(grounds)) {
      const ground = pack.rgbToLab(...rgb.map((value) => value / 255));
      ends[name] = { lightness: ground[0] };
      for (const palette of pack.SHADER_PALETTES) {
        const made = pack.createPalette(palette, { ground, brandHue, accentHue: 130, dark: ground[0] < 0.55 });
        const strongest = made.colors[3];
        ends[name][palette] = luminance(...labToRgb(ground.map((value, index) => value + (strongest[index] - value) * strength)));
        ends[name][palette + ":steps"] = [ground[0], ...made.colors.map((color) => color[0])];
      }
    }
    return {
      text: luminance(...rgbOf(host, "var(--vds-color-text)", "var(--vds-canvas-bg)")), muted: luminance(...rgbOf(host, "var(--vds-color-text-muted)", "var(--vds-canvas-bg)")),
      canvas: luminance(...grounds.canvas), surface: luminance(...grounds.surface), ends,
    };
  },
  /** Compiles the WebGL source on its own, to report the log of the driver. */
  compile(name) {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return { ok: false, log: "no WebGL" };
    const logs = [];
    for (const [type, text] of [[gl.VERTEX_SHADER, pack.VERTEX], [gl.FRAGMENT_SHADER, pack.toGlsl(byName.get(name))], [gl.FRAGMENT_SHADER, pack.ENLARGE]]) {
      const part = gl.createShader(type);
      gl.shaderSource(part, text);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) logs.push(gl.getShaderInfoLog(part));
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { ok: logs.length === 0, log: logs.join("\\n") };
  },
};
`;

/* Counts what the component does, from outside it. With `hardware`, the browser grants a fast context and does not name its renderer. */
const watch = ({ hardware, noWebgl }) => {
  const probe = (window.__probe = { contexts: 0, lost: 0, draws: 0, frames: 0, perCanvas: new Map() });
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attributes) {
    if (type !== "webgl") return getContext.call(this, type, attributes);
    if (noWebgl) return null;
    const settings = { ...attributes };
    if (hardware) delete settings.failIfMajorPerformanceCaveat;
    const context = getContext.call(this, type, settings);
    if (context && hardware) context.getExtension = (name) => (name === "WEBGL_debug_renderer_info" ? null : WebGLRenderingContext.prototype.getExtension.call(context, name));
    if (context && attributes?.powerPreference) {
      probe.contexts++;
      this.addEventListener("webglcontextlost", () => { probe.lost++; });
    }
    return context;
  };
  const drawImage = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...args) {
    if (this.canvas.classList?.contains("vds-shader__canvas")) {
      probe.draws++;
      const id = this.canvas.closest(".vds-shader")?.id ?? "";
      probe.perCanvas.set(id, (probe.perCanvas.get(id) ?? 0) + 1);
    }
    return drawImage.apply(this, args);
  };
  const request = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback) => { probe.frames++; return request(callback); };
};

const built = await esbuild.build({
  stdin: { contents: entry, resolveDir: path.join(root, "packages/react-shaders"), loader: "tsx" }, bundle: true, write: false, outdir: "out", jsx: "automatic", format: "iife",
  alias: {
    "@virtari-packages/utils": path.join(root, "packages/utils/src/index.ts"),
    "@virtari-packages/shaders-core": path.join(root, "packages/shaders-core/src/index.ts"),
  },
  define: { "process.env.NODE_ENV": '"production"' }, loader: { ".woff2": "empty" }, logLevel: "error",
});
const file = (extension) => built.outputFiles.find((output) => output.path.endsWith(extension)).text;

let failures = 0, passes = 0;
function check(name, ok, detail = "") {
  if (ok) passes++;
  else failures++;
  if (!ok || options.verbose) console.log(`${ok ? "  ok  " : "  FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** The lowest contrast of a text color against anything between the darkest and lightest pixel. */
const worst = (text, { low, high }) => Math.min(contrast(text, low), contrast(text, high));

const browser = await chromium.launch();
async function open({ hardware = false, noWebgl = false, theme = "light", width = 1100, height = 800, reducedMotion = "no-preference" } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // The software renderer complains about its own speed, and the readback is this script's.
  page.on("console", (message) => { if (["error", "warning"].includes(message.type()) && !/GL Driver Message|willReadFrequently/.test(message.text())) errors.push(message.text()); });
  await page.addInitScript(watch, { hardware, noWebgl });
  // Loaded from a URL and not with setContent, so that the script above runs first.
  await page.route("http://shaders.test/", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><html data-theme="${theme}"><style>${file(".css")}</style><style>body{margin:8px;background:var(--vds-canvas-bg);color:var(--vds-color-text)}</style><div id="root"></div><script>${file(".js").replaceAll("</script", "<\\/script")}</script>`,
  }));
  await page.goto("http://shaders.test/");
  const ready = (ids, timeout = 60000) => page.waitForFunction((list) => window.lab.ready(list), ids ?? null, { timeout }).then(() => true, () => false);
  /** What was drawn and how many animation frames were asked for during `ms`. */
  const during = async (ms, action) => {
    const before = await page.evaluate(() => ({ draws: window.__probe.draws, frames: window.__probe.frames }));
    await action?.();
    await page.waitForTimeout(ms);
    const after = await page.evaluate(() => ({ draws: window.__probe.draws, frames: window.__probe.frames }));
    return { draws: after.draws - before.draws, frames: after.frames - before.frames };
  };
  return { page, errors, ready, during, lab: (run, argument) => page.evaluate(run, argument) };
}

const first = await open();
const all = await first.lab(() => window.lab.names);
const names = options.shader ? options.shader.split(",") : all;
for (const name of names) if (!all.includes(name)) throw new Error(`No shader named ${name}`);
const { palettes, strengths, inputs, kinds, stills, limits } = await first.lab(() => ({ palettes: window.lab.palettes, strengths: window.lab.strengths, inputs: window.lab.inputs, kinds: window.lab.kinds, stills: window.lab.stills, limits: window.lab.limits }));
console.log(`Shaders: ${names.join(", ")}\nPalettes: ${palettes.join(", ")}\n`);

if (parts.includes("compile")) {
  console.log("Compile");
  const { page, errors, ready, lab } = first;
  for (const name of names) {
    const result = await lab((shader) => window.lab.compile(shader), name);
    check(`${name} compiles in WebGL 1`, result.ok, result.log);
  }
  // Each shader as the component draws it, at two moments. A few at a time, so that a slow processor keeps up.
  const frames = {};
  let drawn = true;
  for (let index = 0; index < names.length; index += 6) {
    const some = names.slice(index, index + 6);
    await lab((list) => window.lab.show(list.flatMap((shader) => [0, 9].map((offset) => ({ id: `${shader}-${offset}`, shader, props: { palette: "dusk", strength: "vivid", time: window.lab.stills[shader] + offset } })))), some);
    drawn = (await ready()) && drawn;
    Object.assign(frames, Object.fromEntries(await lab((list) => list.map((shader) => [shader, [window.lab.read(`${shader}-0`), window.lab.read(`${shader}-9`)]]), some)));
  }
  check("every shader draws its first frame", drawn);
  for (const name of names) {
    const [still, later] = frames[name];
    // One that only answers a touch is empty until then. The input part looks at it.
    if (inputs[name].length && still.alpha === 0 && still.high === still.low) continue;
    check(`${name} draws a picture`, still.high - still.low > 0.01, `luminance ${still.low.toFixed(3)} to ${still.high.toFixed(3)}`);
    let moves = still.sum !== later.sum;
    // Some shaders rest until their numbers are driven, such as a divider that is not being dragged. A wave has no time of its own, only its progress.
    const passes = new Set(["surge", "burst"]);
    for (const share of [1, 0.6, 0.2]) {
      if (moves) break;
      const [driven, drivenLater] = await lab(([shader, share]) => {
        const top = Object.fromEntries(Object.entries(window.lab.limitsOf(shader)).map(([key, param]) => [key, param.min + (param.max - param.min) * share]));
        window.lab.show([0, 9].map((offset) => ({ id: `${shader}-${share}-${offset}`, shader, props: { palette: "dusk", strength: "vivid", params: top, time: window.lab.stills[shader] + offset } })));
        return new Promise((resolve) => { const wait = () => (window.lab.ready() ? resolve([window.lab.read(`${shader}-${share}-0`), window.lab.read(`${shader}-${share}-9`)]) : setTimeout(wait, 50)); wait(); });
      }, [name, share]);
      moves = (passes.has(name) || driven.sum !== drivenLater.sum) && driven.sum !== still.sum;
    }
    check(`${name} moves with time, at its defaults or when its numbers are driven`, moves);
    check(`${name} fills the box as a field or leaves the surface open as a detail`, kinds[name] === "field" && !passes.has(name) ? still.alpha === 255 : true, `lowest alpha ${still.alpha}`);
  }
  check("no errors while compiling and drawing", errors.length === 0, errors.join(" | "));
  errors.length = 0;
  await lab(() => window.lab.clear());
}

if (parts.includes("component")) {
  console.log("Component");
  const { page, errors, ready, during, lab } = first;
  // Drawn at one canvas pixel per CSS pixel, which the sizes below count on.
  const name = "mesh";

  await lab((shader) => window.lab.show([{ id: "one", shader, width: 300, height: 200 }]), name);
  check("draws when mounted", await ready());
  const small = await lab(() => window.lab.read("one"));
  check("the canvas has the size of the box", small.width === 300 && small.height === 200, `${small.width}x${small.height}`);
  check("the plain gradient for the first frame is set", small.fallback.includes("linear-gradient"));
  const idle = await during(700);
  check("on the processor it draws a still and asks for no more frames", idle.draws === 0 && idle.frames === 0, `${idle.draws} draws, ${idle.frames} frames`);

  await lab((shader) => window.lab.show([{ id: "one", shader, width: 520, height: 140 }]), name);
  await page.waitForFunction(() => window.lab.read("one").width === 520, null, { timeout: 5000 }).catch(() => {});
  const resized = await lab(() => window.lab.read("one"));
  check("resizing redraws at the new size", resized.width === 520 && resized.height === 140 && resized.high - resized.low > 0.005, `${resized.width}x${resized.height}`);
  await lab(() => { document.getElementById("one").style.blockSize = "0px"; });
  await page.waitForTimeout(200);
  await lab(() => { document.getElementById("one").style.blockSize = "90px"; });
  await page.waitForFunction(() => window.lab.read("one").height === 90, null, { timeout: 5000 }).catch(() => {});
  check("a box that was empty for a while draws again", (await lab(() => window.lab.read("one"))).height === 90);
  await page.waitForTimeout(300);
  const settled = await during(500);
  check("resizing leaves no loop running", settled.frames === 0, `${settled.frames} frames`);

  const light = await lab(() => window.lab.read("one"));
  await lab(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForFunction((mean) => Math.abs(window.lab.read("one").mean - mean) > 0.2, light.mean, { timeout: 5000 }).catch(() => {});
  const dark = await lab(() => window.lab.read("one"));
  check("a theme change on the root redraws in the new colors", light.mean - dark.mean > 0.2, `mean luminance ${light.mean.toFixed(3)} to ${dark.mean.toFixed(3)}`);
  check("the ground follows the theme", light.under.join() !== dark.under.join());
  await lab(() => { document.documentElement.dataset.theme = "light"; document.getElementById("stage").dataset.theme = "dark"; });
  await page.waitForFunction((mean) => Math.abs(window.lab.read("one").mean - mean) < 0.02, dark.mean, { timeout: 5000 }).catch(() => {});
  check("a theme on a wrapper is followed as well", Math.abs((await lab(() => window.lab.read("one"))).mean - dark.mean) < 0.02);
  await lab(() => { delete document.getElementById("stage").dataset.theme; });
  await page.waitForFunction((mean) => Math.abs(window.lab.read("one").mean - mean) < 0.02, light.mean, { timeout: 5000 }).catch(() => {});

  const before = await lab(() => window.lab.read("one"));
  await lab((shader) => window.lab.show([{ id: "one", shader, width: 520, height: 90, props: { palette: "ember" } }]), name);
  await page.waitForFunction((sum) => window.lab.read("one").sum !== sum, before.sum, { timeout: 5000 }).catch(() => {});
  check("a new palette redraws", (await lab(() => window.lab.read("one"))).sum !== before.sum);
  const ember = await lab(() => window.lab.read("one"));
  await lab((shader) => window.lab.show([{ id: "one", shader, width: 520, height: 90, props: { palette: ["#fde68a", "#f97316", "#7c2d12"], strength: "vivid", seed: 3, scale: 1.4, angle: 30 } }]), name);
  await page.waitForFunction((sum) => window.lab.read("one").sum !== sum, ember.sum, { timeout: 5000 }).catch(() => {});
  check("your own colors, seed, scale and angle redraw", (await lab(() => window.lab.read("one"))).sum !== ember.sum);
  await lab(() => { document.documentElement.dir = "rtl"; });
  const ltr = await lab(() => window.lab.read("one"));
  await page.waitForFunction((sum) => window.lab.read("one").sum !== sum, ltr.sum, { timeout: 5000 }).catch(() => {});
  check("right-to-left mirrors the picture", (await lab(() => window.lab.read("one"))).sum !== ltr.sum);
  await lab(() => { document.documentElement.dir = "ltr"; });

  // Twenty at once, of every shader in turn, in different sizes. Not one that is empty until it is touched.
  const resting = names.filter((shader) => !(kinds[shader] === "detail" && inputs[shader].includes("trail")));
  const twenty = Array.from({ length: 20 }, (_, index) => ({ id: `many-${index}`, shader: resting[index % resting.length], width: 120 + (index % 5) * 30, height: 80 + (index % 3) * 30, props: { palette: palettes[index % palettes.length], seed: index } }));
  await lab((list) => window.lab.show(list), twenty);
  check("twenty at once all draw", await ready());
  const pictures = await lab((list) => list.map((item) => window.lab.read(item.id)), twenty);
  check("each of the twenty has its own size and a picture", pictures.every((picture, index) => Math.abs(picture.width / picture.height - twenty[index].width / twenty[index].height) < 0.02 && picture.width >= twenty[index].width && picture.high - picture.low > 0.002));
  check("twenty share one WebGL context", (await lab(() => window.__probe.contexts)) === 1, `${await lab(() => window.__probe.contexts)} contexts`);

  await lab(() => window.lab.clear());
  await lab((list) => window.lab.show(list), twenty);
  check("unmounting and mounting again draws again", await ready());
  check("a quick remount keeps the context", (await lab(() => window.__probe.contexts)) === 1 && (await lab(() => window.__probe.lost)) === 0);
  await lab(() => window.lab.restart());
  check("after unmount nothing is left in the page", (await lab(() => document.querySelectorAll(".vds-shader, canvas").length)) === 0);
  await page.waitForTimeout(4600);
  check("the context is freed a moment after the last shader leaves", (await lab(() => window.__probe.lost)) === 1);
  await lab((list) => window.lab.show(list), twenty);
  check("mounting after the context was freed draws with a new one", (await ready()) && (await lab(() => window.__probe.contexts)) === 2);
  const quiet = await during(500);
  check("twenty stills leave no loop running", quiet.frames === 0 && quiet.draws === 0, `${quiet.frames} frames`);
  check("no errors through resizing, themes, twenty instances and remounting", errors.length === 0, errors.join(" | "));
  errors.length = 0;

  // A shader that does not compile says so once, keeps the gradient and stops.
  await lab((shader) => window.lab.show([{ id: "bad", shader: "broken", props: { motion: "still" } }, { id: "good", shader, props: { motion: "still" } }]), name);
  check("a shader beside a broken one still draws", await ready(["good"]));
  await page.waitForTimeout(400);
  const stuck = await during(500);
  check("a broken shader is reported once", errors.length === 1 && errors[0].includes('"broken" did not compile'), `${errors.length} messages`);
  check("a broken shader keeps the plain gradient and asks for no more frames", stuck.frames === 0 && !(await lab(() => window.lab.ready(["bad"]))), `${stuck.frames} frames`);
  errors.length = 0;
  await lab(() => window.lab.clear());

  // No WebGL at all.
  const without = await open({ noWebgl: true });
  await without.lab((shader) => window.lab.show([{ id: "one", shader, props: { palette: "tide" } }]), name);
  await without.page.waitForTimeout(300);
  const plain = await without.lab(() => ({ fallback: getComputedStyle(document.querySelector(".vds-shader__art")).getPropertyValue("--shader-fallback"), ready: window.lab.ready() }));
  check("without WebGL the plain gradient is shown", plain.fallback.includes("linear-gradient") && !plain.ready, plain.fallback.slice(0, 60));
  await without.lab(() => { document.documentElement.dataset.theme = "dark"; });
  await without.page.waitForTimeout(200);
  check("without WebGL the gradient follows the theme", (await without.lab(() => getComputedStyle(document.querySelector(".vds-shader__art")).getPropertyValue("--shader-fallback"))) !== plain.fallback);
  await without.lab(() => window.lab.restart());
  check("no errors without WebGL", without.errors.length === 0, without.errors.join(" | "));
  await without.page.close();
}

if (parts.includes("loop")) {
  console.log("Animation loop");
  const { page, errors, ready, during, lab } = await open({ hardware: true });
  const name = names[0], item = (props = {}, more = {}) => ({ id: "one", shader: name, props, ...more });

  await lab((list) => window.lab.show(list), [item()]);
  check("draws when mounted", await ready());
  const moving = await during(2000);
  const most = (limits.fps * 2000) / 1000;
  check(`motion="auto" animates on screen`, moving.draws >= 10, `${moving.draws} draws in 2 s`);
  check(`it draws at most ${limits.fps} frames per second`, moving.draws <= most + 3, `${moving.draws} draws in 2 s`);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(300);
  const calm = await during(700);
  check("reduced motion stops the loop", calm.draws === 0 && calm.frames === 0, `${calm.draws} draws, ${calm.frames} frames`);
  await lab((list) => window.lab.show(list), [item({ palette: "moss" })]);
  await page.waitForTimeout(300);
  const recolored = await during(500);
  check("with reduced motion a change draws one frame and stops again", recolored.frames === 0, `${recolored.frames} frames`);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  check("it moves again when reduced motion is turned off", (await during(700)).draws >= 4);

  for (const [label, props] of [[`motion="still"`, { motion: "still" }], ["a fixed time", { time: 4 }], ["speed 0", { speed: 0 }]]) {
    await lab((list) => window.lab.show(list), [item(props)]);
    await page.waitForTimeout(300);
    const held = await during(700);
    check(`${label} stops the loop`, held.draws === 0 && held.frames === 0, `${held.draws} draws, ${held.frames} frames`);
  }
  await lab((list) => window.lab.show(list), [item({ motion: "auto" })]);
  check(`back to motion="auto" it moves again`, (await during(700)).draws >= 4);

  // Off screen: 3000 pixels below the window.
  await lab(() => window.lab.clear());
  await lab((list) => window.lab.show(list, { spacer: 3000 }), [item({}, { key: "below" })]);
  await page.waitForTimeout(300);
  const hidden = await during(700);
  check("a shader off screen does not draw", hidden.draws === 0 && hidden.frames === 0 && !(await lab(() => window.lab.ready())), `${hidden.draws} draws, ${hidden.frames} frames`);
  await lab(() => document.getElementById("one").scrollIntoView());
  check("it draws when scrolled into view", (await ready(null, 5000)) && (await during(700)).draws >= 4);
  await lab(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const left = await during(700);
  check("it stops when scrolled away", left.draws === 0 && left.frames === 0, `${left.draws} draws, ${left.frames} frames`);

  await lab(() => window.lab.clear());
  await page.mouse.move(900, 700);
  await lab((list) => window.lab.show(list), [item({ motion: "hover" })]);
  check(`motion="hover" draws its still`, await ready());
  await page.waitForTimeout(300);
  const resting = await during(600);
  check(`motion="hover" rests without the pointer`, resting.draws === 0 && resting.frames === 0, `${resting.draws} draws`);
  const pointed = await during(800, () => page.mouse.move(100, 80, { steps: 3 }));
  check(`motion="hover" moves under the pointer`, pointed.draws >= 5, `${pointed.draws} draws`);
  await page.mouse.move(900, 700, { steps: 3 });
  await page.waitForTimeout(300);
  const gone = await during(600);
  check(`motion="hover" rests again when the pointer leaves`, gone.draws === 0 && gone.frames === 0, `${gone.draws} draws`);

  // Every shader in its own loop, one after the other.
  for (const shader of names) {
    await lab((list) => window.lab.show(list), [{ id: "one", key: shader, shader }]);
    const drew = (await ready()) && (await during(600)).draws >= 3;
    check(`${shader} animates`, drew);
  }

  const twenty = Array.from({ length: 20 }, (_, index) => ({ id: `many-${index}`, shader: names[index % names.length], width: 150, height: 100, props: { seed: index } }));
  await lab((list) => window.lab.show(list), twenty);
  check("twenty moving at once all draw", await ready());
  const together = await during(1500);
  const each = await lab(() => [...window.__probe.perCanvas].filter(([id]) => id.startsWith("many-")).map(([, count]) => count));
  check("twenty moving at once all keep drawing or give way by holding still", each.length === 20 && each.every((count) => count >= 1), `${together.draws} draws in 1.5 s`);
  check("twenty moving share one context and one loop", (await lab(() => window.__probe.contexts)) === 1 && together.frames <= 1500 / 1000 * 125, `${together.frames} frames asked`);
  await lab(() => window.lab.restart());
  const after = await during(500);
  check("unmounting stops the loop", after.draws === 0 && after.frames === 0, `${after.draws} draws, ${after.frames} frames`);
  check("no errors while animating", errors.length === 0, errors.join(" | "));
  await page.close();
}

if (parts.includes("input")) {
  const reactive = names.filter((name) => inputs[name].length);
  if (reactive.length) console.log("Input");
  for (const reducedMotion of reactive.length ? ["no-preference", "reduce"] : []) {
    const { page, errors, ready, during, lab } = await open({ hardware: true, reducedMotion });
    for (const name of reactive) {
      const scrolls = inputs[name].includes("scroll");
      // Time is held, so only the input can change the picture.
      await lab(([shader, spacer]) => { scrollTo(0, 0); window.lab.show([{ id: "one", key: shader, shader, width: 200, height: 160, props: { palette: "dusk", strength: "vivid", time: 9 }, style: { marginBlockEnd: 1200 } }], { spacer }); }, [name, scrolls ? 500 : 0]);
      await ready();
      await page.waitForTimeout(100);
      const rest = (await lab(() => window.lab.read("one"))).sum;
      if (scrolls) {
        await page.mouse.move(600, 300);
        await page.mouse.wheel(0, 260);
        await page.waitForTimeout(150);
      } else {
        const box = await page.locator("#one").boundingBox();
        await page.mouse.move(box.x + 50, box.y + 60);
        await page.mouse.down();
        await page.mouse.move(box.x + 130, box.y + 100, { steps: 8 });
        await page.waitForTimeout(100);
      }
      const held = await lab(() => window.lab.read("one"));
      if (reducedMotion === "reduce") {
        check(`${name} holds still under reduced motion`, held.sum === rest);
        await page.mouse.up();
        continue;
      }
      check(`${name} answers ${scrolls ? "scrolling" : "a press and drag"}`, held.sum !== rest && held.high - held.low > 0.005);
      await page.mouse.up();
      await page.mouse.move(900, 700);
      // Springs rest in three seconds. Water runs out in five, and ink finds its way back in fifteen, both longer on a slow machine.
      let after = null;
      for (let waited = 0; waited < 60 && (!after || after.draws); waited++) {
        await page.waitForTimeout(waited ? 600 : 3000);
        after = await during(400);
      }
      check(`${name} rests again`, after.draws === 0 && after.frames === 0, `${after.draws} draws, ${after.frames} frames`);
      if (!scrolls) check(`${name} returns to its picture at rest`, (await lab(() => window.lab.read("one"))).sum === rest);
    }
    if (reducedMotion === "reduce") {
      // The state of a control is not decoration: it shows without movement too.
      await lab(() => { window.level = 0.2; window.lab.show([{ id: "one", key: "level", shader: "level", width: 200, height: 30, props: { strength: "vivid", params: () => ({ value: window.level }) } }]); });
      await ready();
      const low = (await lab(() => window.lab.read("one"))).sum;
      await lab(() => { window.level = 0.9; });
      await page.waitForTimeout(250);
      check("driven numbers show under reduced motion", (await lab(() => window.lab.read("one"))).sum !== low);
      check("driven numbers that do not change draw nothing", (await during(400)).draws === 0);
    }
    check("no errors while reacting", errors.length === 0, errors.join(" | "));
    await page.close();
  }
}

if (parts.includes("contrast")) {
  console.log(`Text contrast on strength="quiet" (${strengths.quiet})`);
  const rows = [], size = { width: 640, height: 300 }, offsets = [0, 7, 19];
  const grounds = { canvas: "var(--vds-canvas-bg, var(--vds-color-bg))", surface: "var(--vds-surface-bg, var(--vds-canvas-bg))" };
  for (const theme of themes) {
    // Tall enough to hold every box: a shader off screen is not drawn.
    const { page, errors, ready, lab } = await open({ theme, width: 2 * (size.width + 8) + 16, height: Math.ceil((Math.max(palettes.length, strengths.quiet / 0.02) * offsets.length) / 2) * (size.height + 8) + 16 });
    const colors = await lab((strength) => window.lab.colors(strength), strengths.quiet);
    for (const [ground, value] of Object.entries(grounds)) {
      console.log(`  ${theme}, on the ${ground}: text ${contrast(colors.text, colors[ground]).toFixed(2)}:1 and muted ${contrast(colors.muted, colors[ground]).toFixed(2)}:1 on the plain ground (lightness ${colors.ends[ground].lightness.toFixed(3)})`);
      for (const palette of palettes) {
        const steps = colors.ends[ground][`${palette}:steps`];
        const oneWay = steps.every((step, index) => index === 0 || (theme === "light" ? step < steps[index - 1] : step > steps[index - 1]));
        check(`${palette} keeps lightness moving one way from the real ${theme} ${ground}`, oneWay, steps.map((step) => step.toFixed(3)).join(" "));
      }
      /*
       * Draws each entry of the list at every moment and returns the darkest and lightest pixel of each.
       * The key holds the ground: the component reads its colors when it mounts, not when a style changes.
       */
      const measure = async (list) => {
        await lab(({ list, size, value, stills, offsets }) => window.lab.show(list.flatMap(({ shader, palette, strength }, index) => offsets.map((offset) => ({
          id: `c-${index}-${offset}`, key: `${value}-${shader}-${palette}-${strength}-${offset}`, shader, ...size, props: { palette, strength, time: stills[shader] + offset }, style: { "--shader-ground": value },
        })))), { list, size, value, stills, offsets });
        if (!(await ready())) throw new Error("Some shaders were not drawn");
        // The canvas fades in over the gradient. Wait until it is fully there.
        await page.waitForTimeout(700);
        await lab((image) => window.lab.load(image), (await page.screenshot({ fullPage: true })).toString("base64"));
        return lab(({ list, offsets }) => list.map((_, index) => {
          const frames = offsets.map((offset) => ({ drawn: window.lab.read(`c-${index}-${offset}`), seen: window.lab.seen(`c-${index}-${offset}`) }));
          const span = (key) => ({ low: Math.min(...frames.map((frame) => frame[key].low)), high: Math.max(...frames.map((frame) => frame[key].high)) });
          return { drawn: span("drawn"), seen: span("seen") };
        }), { list, offsets });
      };
      for (const shader of names) {
        const list = palettes.map((palette) => ({ shader, palette, strength: "quiet" }));
        const results = await measure(list);
        for (const [index, { palette }] of list.entries()) {
          const { drawn, seen } = results[index];
          const row = {
            theme, ground, shader, palette,
            text: worst(colors.text, seen), muted: worst(colors.muted, seen), textDrawn: worst(colors.text, drawn), mutedDrawn: worst(colors.muted, drawn),
            mutedLimit: contrast(colors.muted, colors.ends[ground][palette]),
          };
          rows.push(row);
          check(`${theme} ${ground} ${shader} ${palette}: --vds-color-text reaches ${AA}:1`, row.text >= AA, `${row.text.toFixed(2)}:1`);
        }
        // Where muted text fails, find the strongest strength that passes, in steps of 0.02.
        for (const row of rows.filter((entry) => entry.theme === theme && entry.ground === ground && entry.shader === shader && entry.muted < AA)) {
          const tries = Array.from({ length: Math.round(strengths.quiet / 0.02) }, (_, index) => +(index * 0.02).toFixed(2));
          const found = await measure(tries.map((strength) => ({ shader, palette: row.palette, strength })));
          const passing = tries.filter((_, index) => worst(colors.muted, found[index].seen) >= AA);
          row.passes = passing.length ? Math.max(...passing) : null;
        }
      }
    }
    check(`no errors while measuring in ${theme}`, errors.length === 0, errors.join(" | "));
    await page.close();
  }

  const cell = (value) => value.toFixed(2).padStart(5);
  console.log(`\n  Worst pixel over ${offsets.length} moments of a ${size.width}x${size.height} box, as seen on screen with grain. In brackets: the picture alone, without grain.`);
  console.log("  Limit: muted text against the strongest color of the palette at this strength, which a picture may reach in another moment or arrangement.");
  console.log("  theme  ground   shader    palette    text            muted           limit   muted passes at");
  for (const row of rows) {
    console.log(`  ${row.theme.padEnd(6)} ${row.ground.padEnd(8)} ${row.shader.padEnd(9)} ${row.palette.padEnd(9)} ${cell(row.text)} (${cell(row.textDrawn)})   ${cell(row.muted)} (${cell(row.mutedDrawn)})   ${cell(row.mutedLimit)}${row.muted < AA ? `   ${row.passes === null ? "no strength" : `strength ${row.passes}`}` : ""}`);
  }
  const failing = rows.filter((row) => row.muted < AA);
  console.log(`\n  --vds-color-text: lowest ${Math.min(...rows.map((row) => row.text)).toFixed(2)}:1.`);
  console.log(`  --vds-color-text-muted: lowest ${Math.min(...rows.map((row) => row.muted)).toFixed(2)}:1; ${failing.length} of ${rows.length} are under ${AA}:1.`);
  if (failing.length) {
    const known = failing.map((row) => row.passes).filter((value) => value !== null);
    console.log(`  Muted text passes everywhere at strength ${known.length === failing.length ? Math.min(...known) : "0 only: it fails on the plain ground"} or lower.`);
    if (!options["allow-muted"]) failures += failing.length;
  }
  if (options.json) writeFileSync(path.resolve(options.json), JSON.stringify({ strength: strengths.quiet, rows }, null, 2));
}

await browser.close();
console.log(`\n${passes} checks passed, ${failures} failed.`);
process.exitCode = failures ? 1 : 0;
