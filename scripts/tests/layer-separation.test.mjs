import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

/*
 * Where tone is the only thing between two layers, they must be far enough
 * apart to see. The rule is in docs/color-system.md ("Layer separation"):
 * 1.10:1 between a canvas and what sits on it, 1.05:1 between a surface and a
 * fill inside it. Adjacent gray steps measure 1.04 to 1.06, which is why a
 * step 1 canvas under step 2 cards read as one sheet.
 */
const LAYER = 1.1;
const FILL = 1.05;
const TEXT = 4.5;

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const THEMES = ["light", "dark", "oled"];

/** Declarations of one file by theme. A block is dark when its selector names a dark theme and no light one. */
function declarations(path) {
  const found = { light: {}, dark: {}, oled: {} };
  for (const [, selector, body] of read(path).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const dark = /data-theme="dark"/.test(selector);
    const oled = /data-theme="dark-oled"/.test(selector);
    const light = !dark && !oled;
    for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      if (light) found.light[name] = value.trim();
      if (dark) found.dark[name] = value.trim();
      if (oled) found.oled[name] = value.trim();
    }
  }
  return found;
}

const sources = [
  "packages/tokens/src/colors/primitives/neutral.css",
  "packages/tokens/src/colors/primitives/alphas.css",
  "packages/tokens/src/colors/primitives/intents.css",
  "packages/tokens/src/colors/semantic/background.css",
  "packages/tokens/src/colors/semantic/text.css",
  "packages/tokens/src/colors/semantic/interactive.css",
  "packages/tokens/src/colors/aliases.css",
  "packages/surface-elevated/src/index.css",
].map(declarations);

/** A token's value in a theme: dark falls back to light, OLED to dark, as the cascade does. */
function raw(theme, name) {
  const order = theme === "oled" ? ["oled", "dark", "light"] : theme === "dark" ? ["dark", "light"] : ["light"];
  for (const key of order) for (const file of [...sources].reverse()) if (name in file[key]) return file[key][name];
  throw new Error(`${name} is not declared for ${theme}`);
}

/** Replaces var() and one-level calc(a * b) until a plain oklch() is left. */
function resolve(theme, value) {
  let text = value;
  for (let pass = 0; pass < 12 && text.includes("var("); pass += 1) {
    text = text.replace(/var\((--[\w-]+)\)/g, (_, name) => raw(theme, name));
  }
  text = text.replace(/calc\(\s*([\d.]+)\s*\*\s*([\d.]+)\s*\)/g, (_, a, b) => String(Number(a) * Number(b)));
  const match = text.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)$/);
  assert.ok(match, `${value} resolved to ${text}, which is not a plain oklch() color`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]), alpha: match[4] === undefined ? 1 : Number(match[4]) };
}

const clamp = (value) => Math.min(1, Math.max(0, value));
function linear({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
    clamp(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
    clamp(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  ];
}
const encode = (value) => (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055);
const decode = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

/** Linear sRGB of a token, laid over `under` when it is translucent (browsers blend in encoded sRGB). */
function paint(theme, name, under) {
  const color = resolve(theme, raw(theme, name));
  const top = linear(color);
  if (color.alpha === 1) return top;
  assert.ok(under, `${name} is translucent and needs a layer under it`);
  return top.map((channel, index) => decode(encode(channel) * color.alpha + encode(under[index]) * (1 - color.alpha)));
}
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
function ratio(one, two) {
  const [high, low] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}
const shown = (value) => value.toFixed(2);

test("tonal: canvas, surfaces and navigation are far enough apart to see", () => {
  for (const theme of THEMES) {
    const canvas = paint(theme, "--vds-color-mode-canvas-tonal");
    for (const layer of ["--vds-color-mode-surface-tonal", "--vds-color-mode-nav-tonal"]) {
      const measured = ratio(canvas, paint(theme, layer));
      assert.ok(measured >= LAYER, `${theme}: ${layer} is ${shown(measured)}:1 from the tonal canvas, below ${LAYER}`);
    }
  }
});

test("tonal: a field, a hover and a neutral tint show on a surface and on the bare canvas", () => {
  for (const theme of THEMES) {
    for (const parent of ["--vds-color-mode-surface-tonal", "--vds-color-mode-canvas-tonal"]) {
      const under = paint(theme, parent);
      for (const fill of ["--vds-color-surface-field", "--vds-color-surface-hover", "--vds-color-neutral-bg"]) {
        const measured = ratio(under, paint(theme, fill, under));
        assert.ok(measured >= FILL, `${theme}: ${fill} is ${shown(measured)}:1 from ${parent}, below ${FILL}`);
      }
    }
  }
});

test("muted fills and skeletons show on every tonal and elevated layer", () => {
  for (const theme of THEMES) {
    for (const parent of ["--vds-color-mode-surface-tonal", "--vds-color-mode-canvas-tonal", "--vds-color-mode-surface-elevated", "--vds-color-mode-canvas-elevated"]) {
      const under = paint(theme, parent);
      for (const fill of ["--vds-color-bg-muted", "--vds-color-bg-disabled", "--vds-color-skeleton"]) {
        const measured = ratio(under, paint(theme, fill, under));
        assert.ok(measured >= FILL, `${theme}: ${fill} is ${shown(measured)}:1 from ${parent}, below ${FILL}`);
      }
    }
  }
});

test("elevated: where the shadow cannot be seen, tone separates instead", () => {
  /* Light elevated separates by its shadow, so only its field is checked there. */
  for (const theme of ["dark", "oled"]) {
    const measured = ratio(paint(theme, "--vds-color-mode-canvas-elevated"), paint(theme, "--vds-color-mode-surface-elevated"));
    assert.ok(measured >= LAYER, `${theme}: the elevated surface is ${shown(measured)}:1 from its canvas, below ${LAYER}`);
  }
  for (const theme of THEMES) {
    const surface = paint(theme, "--vds-color-mode-surface-elevated");
    const measured = ratio(surface, paint(theme, "--vds-color-mode-field-elevated", surface));
    assert.ok(measured >= FILL, `${theme}: the elevated field is ${shown(measured)}:1 from its surface, below ${FILL}`);
  }
});

test("text stays readable on every tonal layer and on a filled field", () => {
  for (const theme of THEMES) {
    for (const parent of ["--vds-color-mode-canvas-tonal", "--vds-color-mode-surface-tonal"]) {
      const under = paint(theme, parent);
      const field = paint(theme, "--vds-color-surface-field", under);
      for (const text of ["--vds-color-text", "--vds-color-text-muted"]) {
        for (const [where, ground] of [[parent, under], [`a field on ${parent}`, field]]) {
          const measured = ratio(paint(theme, text), ground);
          assert.ok(measured >= TEXT, `${theme}: ${text} is ${shown(measured)}:1 on ${where}, below ${TEXT}`);
        }
      }
    }
  }
});

test("the brand solid carries its ink, and brand text reads on the tonal layers", () => {
  for (const theme of THEMES) {
    const solid = paint(theme, "--vds-color-primary-9");
    const onSolid = ratio(solid, [1, 1, 1]);
    assert.ok(onSolid >= TEXT, `${theme}: white on primary-9 is ${shown(onSolid)}:1, below ${TEXT}`);
    for (const parent of ["--vds-color-mode-canvas-tonal", "--vds-color-mode-surface-tonal"]) {
      const measured = ratio(paint(theme, "--vds-color-primary-11"), paint(theme, parent));
      assert.ok(measured >= TEXT, `${theme}: primary-11 is ${shown(measured)}:1 on ${parent}, below ${TEXT}`);
    }
  }
});
