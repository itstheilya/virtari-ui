/* Generated from packages/shaders-core/src. Do not edit. */
import type { Lab, ShaderPalette } from "./types";

/** With `accent`, the hue is an offset from the accent hue instead. */
type Step = readonly [lightness: number, chroma: number, hue: number, from?: "accent"];
type Steps = readonly [Step, Step, Step, Step];
interface Recipe {
  /** Hues are offsets from the brand hue. Without it they are absolute. */
  brand?: boolean;
  light: Steps;
  dark: Steps;
}

/*
 * What keeps these clean:
 * - Lightness only moves one way, away from the ground: down in light, up in dark.
 * - Neighbors are at most 75 degrees of hue apart, so a blend never crosses gray.
 *   `spark` joins two distant hues on purpose, through a pale step in between.
 * - Chroma peaks where sRGB has room for that hue and drops at both ends.
 *   A brand hue can turn a color to where sRGB has less room (cyan and green);
 *   `fit` then lowers its chroma, because clipping in the shader would bend the hue.
 */
const RECIPES = {
  brand: {
    brand: true,
    light: [[0.93, 0.035, -24], [0.82, 0.095, -12], [0.68, 0.18, 0], [0.52, 0.26, 4]],
    dark: [[0.24, 0.07, -8], [0.38, 0.18, -2], [0.58, 0.24, 0], [0.8, 0.11, -20]],
  },
  spark: {
    brand: true,
    light: [[0.96, 0.065, 0, "accent"], [0.9, 0.035, 0], [0.7, 0.16, 0], [0.5, 0.25, 0]],
    dark: [[0.25, 0.1, 0], [0.45, 0.22, 0], [0.8, 0.09, 0], [0.9, 0.19, 0, "accent"]],
  },
  neutral: {
    brand: true,
    light: [[0.955, 0.005, 0], [0.89, 0.01, 0], [0.78, 0.014, 0], [0.6, 0.018, 0]],
    dark: [[0.23, 0.01, 0], [0.31, 0.012, 0], [0.44, 0.014, 0], [0.7, 0.012, 0]],
  },
  ink: {
    brand: true,
    light: [[0.93, 0.012, 0], [0.72, 0.04, 0], [0.42, 0.07, 0], [0.2, 0.05, 0]],
    // The first step stays above a dark card (lightness 0.21), or it would be a dark stain on it.
    dark: [[0.22, 0.02, 0], [0.27, 0.04, 0], [0.38, 0.1, 0], [0.66, 0.16, 0]],
  },
  pearl: {
    brand: true,
    light: [[0.97, 0.02, -60], [0.92, 0.045, -30], [0.88, 0.06, 30], [0.85, 0.07, 85]],
    dark: [[0.25, 0.03, -40], [0.4, 0.06, -20], [0.6, 0.085, 35], [0.84, 0.07, 90]],
  },
  dusk: {
    light: [[0.94, 0.035, 60], [0.84, 0.1, 30], [0.7, 0.16, -10], [0.5, 0.19, -65]],
    dark: [[0.23, 0.07, -70], [0.38, 0.15, -55], [0.6, 0.19, -5], [0.84, 0.1, 50]],
  },
  tide: {
    light: [[0.95, 0.03, 190], [0.84, 0.085, 200], [0.68, 0.125, 225], [0.48, 0.15, 255]],
    dark: [[0.23, 0.045, 250], [0.38, 0.1, 240], [0.6, 0.125, 215], [0.86, 0.09, 185]],
  },
  ember: {
    light: [[0.95, 0.035, 80], [0.85, 0.11, 65], [0.72, 0.175, 45], [0.54, 0.19, 28]],
    dark: [[0.22, 0.05, 25], [0.38, 0.13, 28], [0.62, 0.19, 42], [0.86, 0.12, 75]],
  },
  moss: {
    light: [[0.95, 0.03, 120], [0.85, 0.09, 135], [0.66, 0.13, 150], [0.42, 0.09, 165]],
    dark: [[0.22, 0.035, 165], [0.36, 0.08, 158], [0.58, 0.13, 148], [0.86, 0.11, 120]],
  },
} satisfies Record<string, Recipe>;

export type ShaderPaletteName = keyof typeof RECIPES;
export const SHADER_PALETTES = Object.keys(RECIPES) as ShaderPaletteName[];

const toLab = ([l, c, h]: Step, turn: number): Lab => {
  const angle = ((h + turn) * Math.PI) / 180;
  return [l, c * Math.cos(angle), c * Math.sin(angle)];
};

/** How far a linear sRGB channel may leave 0 to 1 before a brand-turned color is pulled in. */
const GAMUT_SLACK = 0.06;

const overshoot = ([l, a, b]: Lab): number => {
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
  return Math.max(...channels.map((value) => Math.max(-value, value - 1)));
};

/** The same lightness and hue with as much chroma as sRGB can show. */
function fit(color: Lab): Lab {
  if (overshoot(color) <= GAMUT_SLACK) return color;
  let low = 0, high = 1;
  for (let step = 0; step < 12; step++) {
    const middle = (low + high) / 2;
    if (overshoot([color[0], color[1] * middle, color[2] * middle]) <= GAMUT_SLACK) low = middle;
    else high = middle;
  }
  return [color[0], color[1] * low, color[2] * low];
}

/** sRGB channels 0 to 1 as OKLab. */
export function rgbToLab(r: number, g: number, b: number): Lab {
  const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [x, y, z] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z);
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z);
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Hue of a color in degrees. */
export const hueOf = ([, a, b]: Lab): number => (Math.atan2(b, a) * 180) / Math.PI;

/** A named palette on a given ground, turned to the brand and accent hues. */
export function createPalette(name: ShaderPaletteName, { ground, brandHue, accentHue, dark }: { ground: Lab; brandHue: number; accentHue: number; dark: boolean }): ShaderPalette {
  const recipe: Recipe = RECIPES[name];
  const steps = dark ? recipe.dark : recipe.light;
  const place = (step: Step): Lab => (recipe.brand ? fit(toLab(step, step[3] ? accentHue : brandHue)) : toLab(step, 0));
  return { ground, colors: [place(steps[0]), place(steps[1]), place(steps[2]), place(steps[3])] };
}

/** One to four colors of your own, spread over the four places. The order is kept: tint first. */
export function paletteFrom(colors: readonly Lab[], ground: Lab): ShaderPalette {
  if (!colors.length) throw new Error("A shader palette needs at least one color");
  const at = (x: number): Lab => {
    const place = x * (colors.length - 1);
    const from = colors[Math.floor(place)]!, to = colors[Math.ceil(place)]!, k = place - Math.floor(place);
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
  };
  return { ground, colors: [at(0), at(1 / 3), at(2 / 3), at(1)] };
}
