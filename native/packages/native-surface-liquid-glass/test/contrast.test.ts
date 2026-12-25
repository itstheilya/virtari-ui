import { createTheme, type SurfaceRole } from "@virtari-packages/native-tokens";
import { buttonGlass } from "@virtari-packages/native-button";
import { GLASS_MUTED_INK, glassSelection } from "@virtari-packages/native-core";
import { LIQUID_FLOOR, LIQUID_OPTICS, liquidGlass } from "../src";
import { glassTint, parseColor } from "../src/color";

type Rgb = [number, number, number];
const parse = (color: string) => parseColor(color)!;
const over = (top: readonly number[], under: Rgb): Rgb => [0, 1, 2].map((i) => top[i]! * top[3]! + under[i]! * (1 - top[3]!)) as Rgb;
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (ink: Rgb, ground: Rgb) => {
  const [light, dark] = [luminance(ink), luminance(ground)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
};

const clamp = (v: number) => Math.min(255, Math.max(0, v));
/** What the web's backdrop filter makes of a color: `saturate()`, then `contrast()` and `brightness()`, each clamped. */
function toned([r, g, b]: Rgb, dark: boolean, s: number): Rgb {
  const [k, bright] = dark ? [0.35, 0.3] : [0.22, 1.7];
  return [
    (0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * b,
    (0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * b,
    (0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * b,
  ].map((v) => clamp(clamp((clamp(v) - 127.5) * k + 127.5) * bright)) as Rgb;
}

const STRONG = ["#000000", "#ffffff", "#808080", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff"];
const PIECES = { surface: "card", navigation: "control", overlay: "pane" } as const satisfies Record<SurfaceRole, string>;

describe.each(["light", "dark", "dark-oled"] as const)("muted ink, the weakest text, on liquid glass in %s", (scheme) => {
  const theme = createTheme({ scheme, surfaceStyle: liquidGlass }), dark = scheme !== "light";
  const ink = parse(theme.color.text).slice(0, 3) as Rgb;
  const backdrops = [...STRONG, theme.color.primarySolid, theme.color.dangerSolid, theme.surface.canvas].map((color) => parse(color).slice(0, 3) as Rgb);
  // The glow inside the rim is strongest at the edge, where it has half its color. No text is nearer than that,
  // and most of it has no glow under it at all.
  const glow = [255, 255, 255, LIQUID_OPTICS.rim[dark ? "dark" : "light"] * 0.2 * 0.5];
  // A strong dye: 30% of the primary.
  const dye = `rgba(${parse(theme.color.primarySolid).slice(0, 3).join(", ")}, 0.3)`;
  const read = (ground: Rgb) => contrast(over([...ink, GLASS_MUTED_INK], ground), ground);
  const worst = (ground: (backdrop: Rgb) => Rgb) => Math.min(...backdrops.flatMap((backdrop) => [read(ground(backdrop)), read(over(glow, ground(backdrop)))]));

  test.each(Object.keys(PIECES) as SurfaceRole[])("%s holds 4.5:1 under the tint alone, as iOS before 26 blends it", (role) => {
    const fill = parse(theme.surface[role].fill);
    expect(fill[3]).toBe(LIQUID_FLOOR[dark ? "dark" : "light"]);
    expect(worst((backdrop) => over(fill, backdrop))).toBeGreaterThanOrEqual(4.5);
  });

  test("the label of a clear button, in every color, holds 4.5:1 under the tint alone and on the web", () => {
    for (const name of ["primary", "danger", "warning", "success", "info", "accent", "contrast"] as const) for (const variant of ["outline", "soft"] as const) {
      const glass = buttonGlass(theme, name, variant)!, label = parse(glass.ink).slice(0, 3) as Rgb, base = theme.surface.navigation.fill, { saturate, tint } = LIQUID_OPTICS.web.control;
      const grounds = backdrops.flatMap((backdrop) => [over(parse(glassTint(base, null, glass.dye)), backdrop), over(parse(glassTint(base, tint, glass.dye)), toned(backdrop, dark, saturate))]);
      expect(Math.min(...grounds.map((ground) => contrast(label, ground)))).toBeGreaterThanOrEqual(4.5);
    }
  });

  test.each(Object.entries(PIECES))("%s holds 4.5:1 on the web's toned backdrop, with and without a dye", (role, piece) => {
    const { saturate, tint } = LIQUID_OPTICS.web[piece];
    for (const laid of [undefined, dye]) {
      const fill = parse(glassTint(theme.surface[role as SurfaceRole].fill, tint, laid));
      expect(worst((backdrop) => over(fill, toned(backdrop, dark, saturate)))).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("the tint Android draws without a lens or a blur is nearly opaque", () => {
    const fill = parse(glassTint(theme.surface.navigation.fill, 0.94));
    expect(worst((backdrop) => over(fill, backdrop))).toBeGreaterThanOrEqual(7);
  });

  test("the floor is not higher than it has to be", () => {
    const fill = parse(glassTint(theme.surface.navigation.fill, LIQUID_FLOOR[dark ? "dark" : "light"] - 0.1));
    expect(worst((backdrop) => over(fill, backdrop))).toBeLessThan(4.5);
  });

  test("a selection on a track: its label and the others hold 4.5:1, and it is told from the track by its fill and by its label", () => {
    const { fill, ink: label, accentInk, quietInk, shadow, track } = glassSelection(theme), base = theme.surface.navigation.fill;
    const { saturate, tint } = LIQUID_OPTICS.web.control, quiet = parse(quietInk);
    const grounds = backdrops.flatMap((backdrop) => [over(parse(glassTint(base, null, track)), backdrop), over(parse(glassTint(base, tint, track)), toned(backdrop, dark, saturate))]);
    for (const ground of grounds) {
      const raised = over(parse(fill), ground);
      for (const color of [label, accentInk]) expect(contrast(parse(color).slice(0, 3) as Rgb, raised)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(over(quiet, ground), ground)).toBeGreaterThanOrEqual(4.5);
      // It is the lighter of the two over every page.
      expect(luminance(raised)).toBeGreaterThan(luminance(ground));
    }
    // On the page of the theme. White on light glass cannot reach 3:1, so there a shadow and a stronger label mark it as well.
    const page = over(parse(glassTint(base, null, track)), parse(theme.surface.canvas).slice(0, 3) as Rgb);
    expect(contrast(over(parse(fill), page), page)).toBeGreaterThanOrEqual(dark ? 3 : 1.38);
    expect(shadow).toBeTruthy();
    expect(label).not.toBe(quietInk);
  });

  test("reduced transparency and high contrast give the opaque look", () => {
    for (const plain of [{ reduceTransparency: true }, { highContrast: true }]) {
      const { surface } = createTheme({ scheme, surfaceStyle: liquidGlass, ...plain });
      expect([surface.surface.kind, surface.navigation.kind, surface.overlay.kind]).toEqual(["solid", "solid", "solid"]);
    }
  });
});

test("a dye is laid into the tint as one color", () => {
  expect(glassTint("rgba(252, 251, 253, 0.54)", 0.2)).toBe("rgba(252, 251, 253, 0.2)");
  expect(glassTint("rgba(255, 255, 255, 0.5)", null, "rgba(0, 0, 0, 0.5)")).toBe("rgba(85, 85, 85, 0.75)");
  expect(glassTint("#ffffff80", 1, "#00000000")).toBe("rgba(255, 255, 255, 1)");
  // A color that cannot be read is left alone.
  expect(glassTint("papayawhip", 0.2)).toBe("papayawhip");
});
