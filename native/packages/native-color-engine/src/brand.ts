import { createTheme, type ColorOverrides, type ColorScheme, type ThemeColors } from "@virtari-packages/native-tokens";
import {
  chooseForeground, contrastRatio, gamutMap, generateColorScale, oklchToRgb, parseOklch, rgbToHex, rgbToOklch, parseHex, suggestAccents,
  type AccentStrategy, type ColorStep, type Oklch, type ThemeName,
} from "./engine";

export interface CreateBrandOptions {
  /** Hex. Its hue and chroma are kept, its lightness follows the scale, so every role stays readable. */
  primary: string;
  /** Hex. Without it, and without a strategy, the accent roles keep Virtari's own color. */
  accent?: string;
  /** Picks an accent that goes with the primary. */
  accentStrategy?: AccentStrategy;
}
export type Brand = Record<ColorScheme, ColorOverrides>;

const hex = (color: Oklch) => rgbToHex(oklchToRgb(gamutMap(color))).toLowerCase();
const oklch = (color: string) => rgbToOklch(parseHex(color));
/** `color-mix(in oklch, color, black|white amount)`: the hue stays, because black and white have none. */
const mix = (color: string, pole: "black" | "white", amount: number) => {
  const { l, c, h } = oklch(color);
  return hex({ l: l * (1 - amount) + (pole === "white" ? amount : 0), c: c * (1 - amount), h });
};
const fade = (color: string, alpha: number) => {
  const { r, g, b } = parseHex(color);
  return `rgba(${[r, g, b].map((n) => Math.round(n * 255)).join(", ")}, ${alpha})`;
};
/** Moves a color away from its backgrounds, a hair at a time, until it reaches the ratio on all of them. */
const readable = (color: string, backgrounds: string[], ratio: number, darker: boolean) => {
  let result = color;
  const { l, c, h } = oklch(color);
  for (let step = 1; step <= 200 && backgrounds.some((background) => contrastRatio(result, background) < ratio); step += 1) {
    result = hex({ l: l + (darker ? -0.005 : 0.005) * step, c, h });
  }
  return result;
};

function family(role: "primary" | "accent", seed: string, name: ThemeName, base: ThemeColors) {
  const scale = generateColorScale(seed, name, role);
  const step = (n: ColorStep) => rgbToHex(oklchToRgb(parseOklch(scale[n]))).toLowerCase();
  const light = name === "light";
  const canvas = [base.bg, base.bgSubtle, base.bgMuted];
  const tints = [step("2"), step("3"), step("4"), step("5")];
  const solid = readable(step("9"), canvas, 3, light);
  const on = chooseForeground(solid).color.toLowerCase();
  // Pressing moves the fill away from its ink, so the label never loses contrast.
  const white = on === "#ffffff";
  const hover = white ? (light ? readable(step("10"), [on], 4.5, true) : mix(solid, "black", 0.08)) : mix(solid, "white", 0.08);
  const active = white ? (light ? readable(step("11"), [on], 4.5, true) : mix(solid, "black", 0.16)) : mix(solid, "white", 0.16);
  const text = readable(step("11"), [...canvas, ...tints], 4.5, light);
  return {
    step, solid, on, hover, active, text,
    linkHover: readable(step("10"), canvas, 4.5, light),
    onContainer: readable(step("12"), [step("4")], 4.5, light),
  };
}

function overrides(options: CreateBrandOptions, scheme: ColorScheme): ColorOverrides {
  const name: ThemeName = scheme === "light" ? "light" : "dark";
  const base = createTheme({ scheme }).color;
  const strong = (color: string) => mix(color, name === "light" ? "black" : "white", 0.15);
  const p = family("primary", options.primary, name, base);
  const accent = options.accent ?? (options.accentStrategy && suggestAccents(options.primary).find((item) => item.strategy === options.accentStrategy)?.color);
  const a = accent ? family("accent", accent, name, base) : null;
  const chart = name === "light" ? p.solid : p.step("10");
  return {
    primary: p.solid, primarySolid: p.solid, primaryEmphasis: p.solid, iconPrimary: p.solid, borderPrimaryStrong: p.solid,
    ring: p.solid, borderFocus: p.solid, borderInputFocus: p.solid,
    primarySolidHover: p.hover, primarySolidHoverTone: p.hover,
    primarySolidActive: p.active, primarySolidActiveTone: p.active,
    onPrimary: p.on, iconOnPrimary: p.on, primaryOnEmphasis: p.on, primaryContrast: p.on,
    primaryBgSubtle: p.step("2"),
    primaryBg: p.step("3"), primaryMuted: p.step("3"), primarySubtle: p.step("3"), surfaceSelected: p.step("3"),
    primaryBgHover: p.step("4"), primaryContainer: p.step("4"),
    primaryBgActive: p.step("5"),
    borderPrimary: p.step("7"), primaryBorder: p.step("7"),
    primaryText: p.text, primaryTextMuted: p.text, primaryMutedText: p.text, textLink: p.text,
    textLinkHover: p.linkHover,
    onPrimaryContainer: p.onContainer, textLinkVisited: p.onContainer,
    selectionBg: fade(p.solid, name === "light" ? 0.12 : 0.16),
    chart1: chart, chart1Muted: fade(chart, 0.3), chart1Strong: strong(chart),
    chartScale1: p.step(name === "light" ? "5" : "6"), chartScale2: p.step("7"), chartScale3: p.step("8"), chartScale4: chart, chartScale5: p.step("11"),
    ...(a ? {
      accent: a.solid, accentSolid: a.solid, accentEmphasis: a.solid, iconAccent: a.solid, borderAccentStrong: a.solid,
      accentSolidHover: a.hover, accentSolidHoverTone: a.hover,
      accentSolidActive: a.active, accentSolidActiveTone: a.active,
      onAccent: a.on, iconOnAccent: a.on, accentOnEmphasis: a.on,
      accentBgSubtle: a.step("2"),
      accentBg: a.step("3"), accentMuted: a.step("3"), accentSubtle: a.step("3"),
      accentBgHover: a.step("4"), accentBgActive: a.step("5"),
      borderAccent: a.step("7"),
      accentText: a.text, accentTextMuted: a.text, accentMutedText: a.text,
    } : null),
  };
}

/**
 * Every color role that follows a brand, for all three schemes. Hand it to the provider:
 *
 *   const brand = createBrand({ primary: "#7c3aed" });
 *   <VirtariProvider colors={brand}>
 *
 * Text reaches 4.5:1 on the canvas and on the brand's own tints, ink 4.5:1 on the solid in every state,
 * and the solid, ring and icon 3:1 on the canvas. Throws when a color is not hex.
 */
export function createBrand(options: CreateBrandOptions): Brand {
  return { light: overrides(options, "light"), dark: overrides(options, "dark"), "dark-oled": overrides(options, "dark-oled") };
}
