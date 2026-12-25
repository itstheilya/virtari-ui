import test from "node:test";
import assert from "node:assert/strict";
import {
  NEUTRAL_PALETTE_PRESETS,
  chooseForeground,
  contrastRatio,
  formatOklch,
  generateColorScale,
  generateNeutralScale,
  generateVirtariTheme,
  isInSrgbGamut,
  oklchToRgb,
  parseOklch,
  parseNeutralImport,
  recommendNeutralPalette,
  suggestAccents,
  themeToCss,
} from "../dist/index.js";

test("ships a broad named neutral palette library", () => {
  assert.ok(NEUTRAL_PALETTE_PRESETS.length >= 20);
  assert.equal(new Set(NEUTRAL_PALETTE_PRESETS.map(item => item.id)).size, NEUTRAL_PALETTE_PRESETS.length);
});

test("generates complete 12-step neutral scales", () => {
  const scale = generateNeutralScale("light", { hue: 250, chroma: 0.01 });
  assert.equal(Object.keys(scale).length, 12);
  assert.match(scale["1"], /^oklch\(/);
});

test("chooses the higher contrast black or white foreground", () => {
  assert.equal(chooseForeground("#111111").color, "#FFFFFF");
  assert.equal(chooseForeground("#FAFAFA").color, "#000000");
  assert.ok(contrastRatio("#000000", "#FFFFFF") > 20);
  assert.equal(contrastRatio("#777777", "#FFFFFF").toFixed(2), "4.48");
});

test("suggests deterministic accent harmonies", () => {
  const suggestions = suggestAccents("#4F46E5");
  assert.deepEqual(suggestions.map(item => item.strategy), ["complementary", "analogous", "triadic", "split-complementary"]);
  assert.ok(suggestions.every(item => /^#[0-9A-F]{6}$/.test(item.color)));
});

test("recommends brand-aware neutral settings", () => {
  const solo = recommendNeutralPalette("#4F46E5");
  const analogous = recommendNeutralPalette("#4F46E5", "#6246EA");
  const opposed = recommendNeutralPalette("#4F46E5", "#D6B100");
  for (const result of [solo, analogous, opposed]) {
    assert.ok(result.hue >= 0 && result.hue < 360);
    assert.ok(result.chroma >= 0 && result.chroma <= 0.04);
  }
  assert.equal(solo.relationship, "single-brand");
  assert.notEqual(analogous.relationship, "single-brand");
});

test("exports Virtari-compatible JSON and CSS", () => {
  const theme = generateVirtariTheme({ primary: "#4F46E5", accentStrategy: "triadic" });
  assert.equal(theme.themes.light.foreground.primary.aa, true);
  const css = themeToCss(theme);
  assert.match(css, /--vds-color-primary-9:/);
  assert.match(css, /--vds-color-on-primary: #[0-9A-F]{6};/);
  assert.match(css, /--vds-color-on-accent: #[0-9A-F]{6};/);
  assert.match(css, /data-theme="dark-oled"/);
  assert.match(css, /\[data-theme="dark"\] \[data-brand="custom"\]/);
  assert.equal(parseNeutralImport(JSON.stringify(theme)).light?.["12"], theme.themes.light.neutral["12"]);
});

test("maps accent roles to neutral when No Accent is selected", () => {
  const theme = generateVirtariTheme({ primary: "#4F46E5", neutralAccent: true, neutral: recommendNeutralPalette("#4F46E5") });
  assert.equal(theme.source.accent, "NEUTRAL");
  assert.deepEqual(theme.themes.light.accent, theme.themes.light.neutral);
  assert.deepEqual(theme.themes.dark.accent, theme.themes.dark.neutral);
});

test("uses the Virtari accent role curve", () => {
  const primary = generateColorScale("#E85D04", "light", "primary");
  const accent = generateColorScale("#E85D04", "light", "accent");
  assert.notEqual(primary["9"], accent["9"]);
  assert.equal(parseOklch(accent["9"]).l, 0.58);
});

test("serializes generated colors inside the sRGB gamut", () => {
  for (const seed of ["#FF0000", "#00FF00", "#0000FF", "#FF00FF", "#00FFFF"]) {
    const scale = generateColorScale(seed);
    for (const value of Object.values(scale)) assert.equal(isInSrgbGamut(oklchToRgb(parseOklch(value))), true, `${seed}: ${value}`);
  }
});

test("rejects unsafe or incomplete imported neutral scales", () => {
  const valid = generateNeutralScale();
  assert.throws(() => parseNeutralImport(JSON.stringify({ light: { ...valid, 4: "red; } body { color: red" } })), /step 4/);
  const { 12: _missing, ...incomplete } = valid;
  assert.throws(() => parseNeutralImport(JSON.stringify({ light: incomplete })), /steps 1–12/);
  assert.throws(() => themeToCss(generateVirtariTheme({ primary: "#4F46E5" }), { brand: 'bad"] body' }), /brand names/);
});

test("reformatting a serialized color does not change it", () => {
  for (let step = 0; step <= 400; step += 1) {
    const value = formatOklch({ l: 0.6, c: step / 10_000, h: 270 });
    assert.equal(parseOklch(value).c, step / 10_000);
    assert.equal(formatOklch(parseOklch(value)), value);
  }
});

test("keeps gray brand colors neutral", () => {
  for (const seed of ["#000000", "#808080", "#FFFFFF"]) {
    for (const theme of ["light", "dark"]) {
      for (const value of Object.values(generateColorScale(seed, theme))) assert.equal(parseOklch(value).c, 0, `${seed}: ${value}`);
    }
    assert.equal(recommendNeutralPalette(seed).chroma, 0);
  }
});

/* The surface modes place a canvas and the surfaces on it two gray steps apart (steps 1 and 3), and
   text on steps 1 to 4. A generated or ready-made gray has to keep those distances, or a mode that
   separates by tone goes flat. The same numbers are checked for the shipped tokens in
   scripts/tests/layer-separation.test.mjs. */
const toHex = (value) => {
  const { l, c, h } = parseOklch(value);
  const channel = (n) => Math.round(Math.min(1, Math.max(0, n)) * 255).toString(16).padStart(2, "0");
  const { r, g, b } = oklchToRgb({ l, c, h });
  return `#${channel(r)}${channel(g)}${channel(b)}`;
};
const between = (one, two) => contrastRatio(toHex(one), toHex(two));
const GRAYS = [
  ...NEUTRAL_PALETTE_PRESETS.map(({ id, hue, chroma }) => ({ id, hue, chroma })),
  ...[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].flatMap((hue) => [0, 0.012, 0.03].map((chroma) => ({ id: `hue ${hue}, chroma ${chroma}`, hue, chroma }))),
];
const GRAY_THEMES = [["light", {}], ["dark", {}], ["dark", { oled: true }]];

test("every gray keeps canvas and surfaces apart in each theme", () => {
  for (const gray of GRAYS) for (const [theme, extra] of GRAY_THEMES) {
    const scale = generateNeutralScale(theme, { hue: gray.hue, chroma: gray.chroma, ...extra });
    const measured = between(scale["1"], scale["3"]);
    assert.ok(measured >= 1.1, `${gray.id}, ${theme}${extra.oled ? " OLED" : ""}: steps 1 and 3 are ${measured.toFixed(2)}:1 apart, below 1.1`);
  }
});

test("every gray keeps its text readable on the steps a surface can take", () => {
  for (const gray of GRAYS) for (const [theme, extra] of GRAY_THEMES) {
    const scale = generateNeutralScale(theme, { hue: gray.hue, chroma: gray.chroma, ...extra });
    for (const ground of ["1", "2", "3", "4"]) {
      const measured = between(scale["11"], scale[ground]);
      assert.ok(measured >= 4.5, `${gray.id}, ${theme}${extra.oled ? " OLED" : ""}: step 11 on step ${ground} is ${measured.toFixed(2)}:1, below 4.5`);
    }
  }
});

test("every brand color gets a readable solid and readable brand text", () => {
  const seeds = ["#7722F2", "#A2EB3C", "#EA580C", "#DC2626", "#000000", "#FFFFFF", "#808080"];
  for (let hue = 0; hue < 360; hue += 15) {
    for (const [l, c] of [[0.55, 0.2], [0.7, 0.18], [0.4, 0.15], [0.85, 0.2], [0.6, 0.05]]) {
      const { r, g, b } = oklchToRgb({ l, c, h: hue });
      const channel = (n) => Math.round(Math.min(1, Math.max(0, n)) * 255).toString(16).padStart(2, "0");
      seeds.push(`#${channel(r)}${channel(g)}${channel(b)}`);
    }
  }
  for (const seed of seeds) for (const theme of ["light", "dark"]) {
    const brand = generateColorScale(seed, theme);
    const gray = generateNeutralScale(theme);
    const ink = chooseForeground(toHex(brand["9"]));
    assert.ok(ink.ratio >= 4.5, `${seed}, ${theme}: ${ink.color} on step 9 is ${ink.ratio}:1, below 4.5`);
    for (const ground of [gray["1"], gray["3"], brand["3"]]) {
      const measured = between(brand["11"], ground);
      assert.ok(measured >= 4.5, `${seed}, ${theme}: brand step 11 is ${measured.toFixed(2)}:1 on ${ground}, below 4.5`);
    }
  }
});
