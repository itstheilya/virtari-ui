#!/usr/bin/env node
/*
 * Resolves the web tokens (packages/tokens/src) to concrete React Native values.
 * CSS decides every color, so this loads the real stylesheets in Chromium and
 * reads computed values instead of reimplementing color-mix() and oklch().
 *
 *   node scripts/build-tokens.mjs                 read ../packages/tokens
 *   node scripts/build-tokens.mjs --web <path>    read another checkout
 *   node scripts/build-tokens.mjs --check         fail when the output is stale
 *   node scripts/build-tokens.mjs --rewrite       write the values already generated again, after a change to how they are written. Needs no browser.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { emitTokens, readGenerated } from "./lib/tokens-emit.mjs";
import { loadTypeScript } from "./virtari-native-check.mjs";

const native = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const web = path.resolve(args.includes("--web") ? args[args.indexOf("--web") + 1] : path.join(native, ".."));
const out = path.join(native, "packages/native-tokens/src/generated.ts");

if (args.includes("--rewrite")) {
  fs.writeFileSync(out, emitTokens(readGenerated(loadTypeScript(native), out)));
  console.log(`Wrote ${path.relative(native, out)} again from its own values`);
  process.exit(0);
}

const inline = (file) =>
  fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import\s+(?:url\()?["']([^"')]+)["']\)?[^;]*;/g, (_, id) =>
    id.startsWith("http") ? "" : inline(path.resolve(path.dirname(file), id)));
const css = inline(path.join(web, "packages/tokens/src/index.css"));
const names = [...new Set([...css.matchAll(/(--vds-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))];

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { throw new Error("Building tokens needs Playwright with Chromium. The generated file is checked in, so only token changes need it."); }

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body></body></html>`);
const data = await page.evaluate(({ names }) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const host = document.createElement("div");
  document.body.append(host);
  const probe = document.createElement("i");
  host.append(probe);
  const scope = (attrs) => {
    for (const { name } of [...host.attributes]) host.removeAttribute(name);
    for (const [k, v] of Object.entries(attrs)) host.setAttribute(k, v);
  };
  const hex = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    // Canvas pixels are premultiplied, so read translucent colors over two backdrops.
    if (a === 255) return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
    if (a === 0) return "transparent";
    const over = (back) => { ctx.fillStyle = back; ctx.fillRect(0, 0, 1, 1); ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data; };
    const k = over("#000"), w = over("#fff");
    const alpha = 1 - (w[1] - k[1]) / 255;
    const c = [k[0], k[1], k[2]].map((n) => Math.min(255, Math.round(n / alpha)));
    return `rgba(${c.join(", ")}, ${Number(alpha.toFixed(3))})`;
  };
  const color = (name) => {
    probe.style.cssText = "";
    probe.style.color = `var(${name})`;
    // An unresolvable var() inherits; two different parents tell that apart.
    host.style.color = "rgb(1, 2, 3)"; const a = getComputedStyle(probe).color;
    host.style.color = "rgb(3, 2, 1)"; const b = getComputedStyle(probe).color;
    host.style.color = "";
    return a === b ? hex(a) : null;
  };
  const px = (name) => {
    probe.style.cssText = `position:absolute;margin-left:calc(var(${name}) + 0px)`;
    const v = getComputedStyle(probe).marginLeft;
    return Number(parseFloat(v).toFixed(3));
  };
  const raw = (name) => getComputedStyle(host).getPropertyValue(name).trim();
  const shadow = (name) => {
    probe.style.cssText = `box-shadow:var(${name})`;
    const value = getComputedStyle(probe).boxShadow;
    const parts = value.split(/,(?![^(]*\))/).map((s) => s.trim());
    const list = parts.map((s) => {
      const m = s.match(/^((?:rgba?|oklch|oklab|color|lab|lch)\([^)]*\)|#\w+|transparent)\s+(.*)$/);
      if (!m) return null;
      const c = hex(m[1]);
      return c === "transparent" ? null : `${m[2].replace(" inset", "").replace(/^/, m[2].includes("inset") ? "inset " : "")} ${c}`;
    }).filter(Boolean);
    return list.length ? list.join(", ") : "none";
  };
  const schemes = ["light", "dark", "dark-oled"], radii = ["sharp", "soft", "round", "pill"];
  const colorNames = names.filter((n) => n.startsWith("--vds-color-"));
  const result = { colors: {}, radii: {}, lengths: {}, raws: {}, shadows: {} };
  for (const s of schemes) {
    scope({ "data-theme": s, "data-brand": "virtari", "data-surface-style": "tonal", "data-field-tone": "default" });
    result.colors[s] = Object.fromEntries(colorNames.map((n) => [n, color(n)]).filter(([, v]) => v));
  }
  for (const r of radii) {
    scope({ "data-radius": r, "data-theme": "light" });
    result.radii[r] = Object.fromEntries(names.filter((n) => /^--vds-radius-/.test(n) && !/-host-|-inset$|-flush$|-fit$/.test(n)).map((n) => [n, px(n)]));
  }
  scope({ "data-theme": "light", "data-radius": "soft", "data-surface-style": "tonal" });
  for (const n of names) {
    if (/^--vds-(color|radius)-/.test(n)) continue;
    if (/^--vds-(shadow|elevation)-/.test(n)) result.shadows[n] = shadow(n);
    else if (/^--vds-(space|size|surface-width|surface-padding|gap|inset|slot|stack|cluster|label|control-padding|text|container|section|row|sidebar|focus-ring|breakpoint|app-chrome)/.test(n)) {
      const v = raw(n);
      if (/%$|ch$/.test(v)) result.raws[n] = v; else result.lengths[n] = /^\d+$/.test(v) ? Number(v) : px(n);
    } else result.raws[n] = raw(n);
  }
  return result;
}, { names });
await browser.close();

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const strip = (map, prefix) => Object.fromEntries(Object.entries(map).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));
const keyed = (map, key = camel) => Object.fromEntries(Object.entries(map).map(([k, v]) => [key(k), v]));

const ramp = /^(neutral|primary|success|warning|danger|info|accent|black|white)-(a?\d+)$/;
const colors = {}, palettes = {};
for (const [scheme, map] of Object.entries(data.colors)) {
  colors[scheme] = {}; palettes[scheme] = {};
  for (const [name, value] of Object.entries(strip(map, "--vds-color-"))) {
    if (/^(mode|glass)(-|$)/.test(name)) continue; // surfaces.ts resolves the surface modes
    const m = name.match(ramp);
    if (m) { if (/^a?([1-9]|1[0-2])$/.test(m[2])) (palettes[scheme][m[1]] ??= {})[m[2]] = value; }
    else colors[scheme][camel(name)] = value;
  }
}
const lengths = data.lengths, raws = data.raws;
const pick = (map, re, key = camel) => Object.fromEntries(Object.entries(map).filter(([k]) => re.test(k)).map(([k, v]) => [key(k.replace("--vds-", "")), v]));
const num = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v)]));
const space = Object.fromEntries(Object.entries(strip(lengths, "--vds-space-")).map(([k, v]) => [k.replace(/^(\d)-5$/, "$1.5"), v]));
const bezier = (v) => v.match(/cubic-bezier\(([^)]+)\)/)?.[1].split(",").map(Number);
const easings = Object.fromEntries(Object.entries(strip(raws, "--vds-ease-")).map(([k, v]) => [camel(k), bezier(v)]).filter(([, v]) => v));
const ms = (v) => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);

// Spring laws live in the web utils because the CSS only holds sampled curves.
const springFile = path.join(web, "packages/utils/src/spring.ts");
let springs = null;
if (fs.existsSync(springFile)) {
  springs = {};
  for (const m of fs.readFileSync(springFile, "utf8").matchAll(/^\s{2}(\w+): \{ omega: ([^,]+), zeta: ([\d.]+) \}/gm)) {
    const omega = Function(`"use strict"; return (${m[2]})`)();
    springs[m[1]] = { omega: Number(omega.toFixed(3)), zeta: Number(m[3]) };
  }
}
if (!springs || !Object.keys(springs).length) {
  // The web motion change has not landed in this checkout: keep the values already generated.
  const previous = fs.existsSync(out) && fs.readFileSync(out, "utf8").match(/export const springLaws = (\{[\s\S]*?\}) as const;/);
  if (!previous) throw new Error(`No springs in ${springFile} and none generated before.`);
  springs = JSON.parse(previous[1]);
}

const blocks = {
  colors, palettes,
  radii: Object.fromEntries(Object.entries(data.radii).map(([m, map]) => [m, keyed(strip(map, "--vds-radius-"))])),
  space,
  spacing: pick(lengths, /^--vds-(gap|inset|slot|stack|cluster|label|control-padding|surface-padding)-/),
  pointerSizes: strip(lengths, "--vds-size-"),
  layout: pick(lengths, /^--vds-(container|section|row|sidebar|surface-width|app-chrome)/),
  breakpoints: strip(lengths, "--vds-breakpoint-"),
  focusRing: { width: lengths["--vds-focus-ring-width"], offset: lengths["--vds-focus-ring-offset"] },
  fontSizes: Object.fromEntries(Object.entries(strip(lengths, "--vds-text-")).filter(([k]) => /^(\dxl|xs|sm|base|lg|xl|2xs)$/.test(k))),
  leading: num(strip(raws, "--vds-leading-")),
  fontWeights: strip(raws, "--vds-font-weight-"),
  tracking: Object.fromEntries(Object.entries(strip(raws, "--vds-tracking-")).map(([k, v]) => [k, parseFloat(v)])),
  shadows: strip(data.shadows, "--vds-shadow-"),
  elevation: strip(data.shadows, "--vds-elevation-"),
  layers: num(strip(raws, "--vds-z-")),
  opacity: num(strip(raws, "--vds-opacity-")),
  stateOpacity: num(pick(raws, /^--vds-state-/, (k) => camel(k.replace("state-", "").replace("-opacity", "")))),
  durations: Object.fromEntries(Object.entries(strip(raws, "--vds-duration-")).map(([k, v]) => [k, ms(v)])),
  easings,
  springLaws: springs,
};
const text = emitTokens(blocks);
if (args.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== text) { console.error("native-tokens is stale. Run pnpm tokens:build."); process.exit(1); }
  console.log("native-tokens is current.");
} else { fs.writeFileSync(out, text); console.log(`Wrote ${path.relative(native, out)} from ${web}`); }
