import type { Theme } from "@virtari-packages/native-core";
import {
  SHADER_LIMITS, createPalette, densityFor, hueOf, paletteFrom, rgbToLab,
  type Lab, type ShaderDefinition, type ShaderPalette, type ShaderPaletteName,
} from "@virtari-packages/native-shaders-core";
import { Skia } from "react-native-skia";

/** Drawing choices that are not in the theme. The web keeps the same numbers in Shader.css and Shader.tsx. */
export const SHADER = {
  /** How far a fade reaches into the box, and into each side for `edges`. */
  fade: 0.45,
  fadeEdges: 0.25,
  /** Opacity of the grain layer at `grain={1}`. */
  grainOpacity: 0.35,
  /** Side of the grain tile in screen pixels. */
  grainTile: 128,
  /** Milliseconds between frames that count as late, and how many late frames in a row before the image gives way. */
  lateFrame: 58,
  patience: 45,
  /** Share of the full density that is left after giving way once. */
  reducedQuality: 0.6,
  /** Where the middle color of the plain gradient sits. */
  gradientStop: 0.55,
  /** Below this lightness the ground is dark. */
  darkBelow: 0.55,
  /** Milliseconds between two looks at where the box is in the window, while nothing moves. */
  poll: 250,
  /** How far outside the window the box still counts as inside, in points. */
  margin: 64,
} as const;

/** A named palette, which follows the theme, or one to four theme colors from faint to strong. */
export type ShaderPaletteInput = ShaderPaletteName | readonly string[];

type Rgba = readonly [number, number, number, number];
const rgba = (color: string): Rgba => { const [r = 0, g = 0, b = 0, a = 1] = Array.from(Skia.Color(color)); return [r, g, b, a]; };
/** A theme color as OKLab, laid on `under` when it is translucent. */
function toLab(color: string, under?: string): Lab {
  const [r, g, b, a] = rgba(color);
  const [ur, ug, ub] = under ? rgba(under) : [0, 0, 0];
  return rgbToLab(r * a + ur * (1 - a), g * a + ug * (1 - a), b * a + ub * (1 - a));
}

/** Colors that `readPalette` has read from a theme. */
export interface ShaderColors { palette: ShaderPalette; dark: boolean }

/**
 * The colors a shader draws with, from the theme: the ground is the canvas, or the panel
 * for a shader that fills one, and named palettes turn to the hues of the primary and accent colors.
 */
export function readPalette(theme: Theme, palette: ShaderPaletteInput, fill: boolean, ground?: string): ShaderColors {
  const base = toLab(ground ?? (fill ? theme.surface.surface.fill : theme.surface.canvas), theme.surface.canvas);
  const dark = base[0] < SHADER.darkBelow;
  if (typeof palette !== "string") return { palette: paletteFrom(palette.map((color) => toLab(color)), base), dark };
  return { palette: createPalette(palette, { ground: base, brandHue: hueOf(toLab(theme.color.primarySolid)), accentHue: hueOf(toLab(theme.color.accentSolid)), dark }), dark };
}

/** An OKLab color as a color string, moved towards the ground the way the shader does it. For the plain gradient. */
export function labToColor(color: Lab, ground: Lab, strength: number): string {
  const [L, A, B] = [0, 1, 2].map((i) => ground[i]! + (color[i]! - ground[i]!) * strength) as [number, number, number];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const encoded = (c: number) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));
  return `rgb(${encoded(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)}, ${encoded(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)}, ${encoded(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)})`;
}

export interface CanvasPlan {
  /** Canvas size in screen pixels. */
  width: number;
  height: number;
  /** Canvas pixels per point, which the shader reads as `u_density`. */
  density: number;
}

/**
 * How large to draw. A `field` is smooth, so it takes the few pixels its `resolution` asks for.
 * A `detail` takes the density of the screen up to the limit. Both drop further when the box is
 * larger than the pixel budget, and `quality` below 1 is what is left after the device fell behind.
 */
export function canvasPlan(width: number, height: number, shader: Pick<ShaderDefinition, "kind" | "resolution">, { pixelRatio, phone = true, quality = 1 }: { pixelRatio: number; phone?: boolean; quality?: number }): CanvasPlan {
  const wanted = Math.min(pixelRatio, shader.kind === "field" ? shader.resolution ?? 0.5 : SHADER_LIMITS.density);
  const density = densityFor(width, height, wanted, phone ? SHADER_LIMITS.pixels.phone : SHADER_LIMITS.pixels.desktop) * quality;
  const w = Math.max(1, Math.round(width * density)), h = Math.max(1, Math.round(height * density));
  return { width: w, height: h, density: w / width };
}
