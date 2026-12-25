import { buttonGlass } from "@virtari-packages/native-button";
import { GLASS_MUTED_INK, glassSelection } from "@virtari-packages/native-core";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createTheme } from "@virtari-packages/native-core";
import { liquidGlass } from "../src";
import { ANDROID_GLASS_COVER, ANDROID_GLASS_FROST, ANDROID_GLASS_OVER_TEXT, GLASS_TONE, glassOver, glassTone, glassUnderBlur } from "../src/AndroidGlass";

type Rgb = [number, number, number];
const rgb = (color: string): Rgb => {
  const hex = color.match(/^#([0-9a-f]{6})/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1]!.slice(i, i + 2), 16) / 255) as Rgb;
  return color.match(/[\d.]+/g)!.slice(0, 3).map((v) => Number(v) / 255) as Rgb;
};
// WCAG 2: the true sRGB curve, not the lens's 2.2, and the 8 bits a screen shows.
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((c) => Math.round(c * 255) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

// Every corner and edge of the color cube in steps, greys, and a deterministic scatter.
const backdrops: Rgb[] = [];
for (let r = 0; r <= 1; r += 0.125) for (let g = 0; g <= 1; g += 0.125) for (let b = 0; b <= 1; b += 0.125) backdrops.push([r, g, b]);
let seed = 7;
const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 2000; i++) backdrops.push([next(), next(), next()]);

const schemes = ["light", "dark"] as const;
const pieces = ["control", "card", "pane", "notice", "sheet"] as const;
const dyes: (readonly [number, number, number, number] | undefined)[] = [undefined, [119 / 255, 34 / 255, 242 / 255, 0.3], [0, 0, 0, 0.12], [1, 1, 1, 0.12]];

describe.each(schemes)("%s glass", (scheme) => {
  const theme = createTheme({ scheme, surfaceStyle: liquidGlass });
  const dark = scheme === "dark";
  const ink = rgb(theme.color.text);
  const read = (ground: readonly number[]) => contrast(ink.map((c, i) => ground[i]! + (c - ground[i]!) * GLASS_MUTED_INK) as [number, number, number], ground as [number, number, number]);
  const surfaces = [theme.surface.surface.solid, theme.surface.navigation.solid, theme.surface.overlay.solid].map(rgb);

  test.each(pieces)("muted ink, the weakest text, keeps 4.5:1 on a %s over any backdrop, with or without a dye", (piece) => {
    let worst = Infinity;
    for (const surface of surfaces) for (const dye of dyes) for (const back of backdrops) worst = Math.min(worst, read(glassOver(back, surface, dark, piece, dye)));
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  test.each(["control", "card"] as const)("and on a %s frosted over text", (piece) => {
    let worst = Infinity;
    for (const surface of surfaces) for (const dye of dyes) for (const back of backdrops) worst = Math.min(worst, read(glassOver(back, surface, dark, piece, dye, true)));
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  test("the label of a clear button, in every color, holds it on a control", () => {
    let worst = Infinity;
    for (const name of ["primary", "danger", "warning", "success", "info", "accent", "contrast"] as const) {
      const label = rgb(buttonGlass(theme, name, "outline")!.ink);
      const dye = buttonGlass(theme, name, "soft")!.dye!.match(/[\d.]+/g)!.map((v, i) => (i < 3 ? Number(v) / 255 : Number(v))) as unknown as readonly [number, number, number, number];
      for (const surface of surfaces) for (const back of backdrops) for (const laid of [undefined, dye]) for (const overText of [false, true]) worst = Math.min(worst, contrast(label, glassOver(back, surface, dark, "control", laid, overText)));
    }
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  test("a selection on a track and the labels beside it hold it, and the selection is the lighter", () => {
    const { fill, ink: label, accentInk, track } = glassSelection(theme), part = fill.match(/[\d.]+/g)!.map(Number);
    const dye = track?.match(/[\d.]+/g)!.map((v, i) => (i < 3 ? Number(v) / 255 : Number(v))) as unknown as readonly [number, number, number, number] | undefined;
    let quiet = Infinity, chosen = Infinity, lighter = Infinity;
    for (const surface of surfaces) for (const back of backdrops) for (const overText of [false, true]) {
      const ground = glassOver(back, surface, dark, "control", dye, overText) as Rgb;
      const raised = ground.map((c, i) => c + (part[i]! / 255 - c) * part[3]!) as Rgb;
      quiet = Math.min(quiet, read(ground));
      chosen = Math.min(chosen, contrast(rgb(label), raised), contrast(rgb(accentInk), raised));
      lighter = Math.min(lighter, luminance(raised) - luminance(ground));
    }
    expect(Math.min(quiet, chosen)).toBeGreaterThanOrEqual(4.5);
    expect(lighter).toBeGreaterThan(0);
  });

  test("Android 12, without the curve, holds it with the share of the surface color over the blur", () => {
    let worst = Infinity;
    for (const surface of surfaces) for (const back of backdrops) worst = Math.min(worst, read(glassUnderBlur(back, surface, dark)));
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  test("a page of its own scheme passes untouched: the glass stays clear", () => {
    const page = rgb(theme.surface.canvas);
    glassTone(page, dark).forEach((c, i) => expect(c).toBeCloseTo(page[i]!, 5));
    const photo: Rgb = dark ? [0.2, 0.1, 0.3] : [0.75, 0.85, 0.95];
    glassTone(photo, dark).forEach((c, i) => expect(c).toBeCloseTo(photo[i]!, 5));
  });

  test("the curve is smooth and never crosses: a brighter point stays brighter", () => {
    let last = -1;
    for (let v = 0; v <= 1; v += 1 / 512) {
      const out = luminance(glassTone([v, v, v], dark));
      expect(out).toBeGreaterThanOrEqual(last - 1e-3);
      expect(Math.abs(out - last)).toBeLessThan(last < 0 ? 2 : 0.02);
      last = out;
    }
  });
});

test("the lens is given the same numbers", () => {
  const kotlin = ["GlassShaders.kt", "GlassLayer.kt"].map((file) => readFileSync(join(__dirname, "../android/src/main/java/com/virtari/liquidglass", file), "utf8")).join("\n");
  const constant = (name: string) => Number(kotlin.match(new RegExp(`const val ${name} = ([\\d.]+)f`))![1]);
  expect({
    gamma: constant("GAMMA"), lightFloor: constant("LIGHT_FLOOR"), darkCeiling: constant("DARK_CEILING"), lightKnee: constant("LIGHT_KNEE"), darkKnee: constant("DARK_KNEE"),
    blurLight: constant("COVER_LIGHT"), blurDark: constant("COVER_DARK"),
  }).toEqual(GLASS_TONE);
  expect({ control: constant("CONTROL"), card: constant("CARD"), pane: constant("PANE"), notice: constant("NOTICE"), sheet: constant("SHEET") }).toEqual(ANDROID_GLASS_COVER);
  expect({ pane: constant("PANE_BLUR"), notice: constant("NOTICE_BLUR"), sheet: constant("SHEET_BLUR") }).toEqual(ANDROID_GLASS_FROST);
  expect({
    control: { cover: constant("CONTROL_TEXT"), blur: constant("CONTROL_TEXT_BLUR") },
    card: { cover: constant("CARD_TEXT"), blur: constant("CARD_TEXT_BLUR") },
  }).toEqual(ANDROID_GLASS_OVER_TEXT);
  // Over text the cover moves between the two, and the travelling lens carries none.
  expect(kotlin).toContain("GlassCover.CONTROL + (GlassCover.CONTROL_TEXT - GlassCover.CONTROL) * o");
  expect(kotlin).toContain("GlassCover.CARD + (GlassCover.CARD_TEXT - GlassCover.CARD) * o");
  // The curve in the shader is written from those constants, in the order `glassTone` applies them.
  expect(kotlin).toContain("float3(${GlassTone.GAMMA})");
  expect(kotlin).toContain("float s = d >= w ? d : (d <= -w ? 0.0 : (d + w) * (d + w) / (4.0 * w));");
  expect(kotlin).toContain("GlassTone.DARK_CEILING, GlassTone.DARK_KNEE, 1f");
  expect(kotlin).toContain("GlassTone.LIGHT_FLOOR, GlassTone.LIGHT_KNEE, 0f");
});
