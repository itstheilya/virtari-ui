/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition, ShaderPalette } from "./types";

/** How far a shader moves from the ground. `quiet` is the most it can be; see `strengthOf`. */
export const SHADER_STRENGTH = { quiet: 0.28, soft: 0.6, vivid: 1 } as const;
export type ShaderStrength = keyof typeof SHADER_STRENGTH;

/** What bounds the cost, on phones first. */
export const SHADER_LIMITS = {
  /** Frames per second. Slow movement looks the same at 30 as at 60. */
  fps: 30,
  /** While it follows a finger or a scroll. At 30 a drag would look late. */
  liveFps: 60,
  /** Pixels per CSS pixel for `detail` shaders. */
  density: 2,
  /** Most pixels one shader fills per frame. Beyond it the density drops. */
  pixels: { phone: 900_000, desktop: 2_600_000 },
} as const;

/** The largest step in lightness that keeps muted text on the ground at 4.5:1. */
const QUIET_LIGHTNESS = 0.11;

/** The strength as a number. `quiet` depends on the palette: one that reaches further from the ground is held back more, so text stays readable on all of them. */
export function strengthOf(value: ShaderStrength | number, palette?: ShaderPalette): number {
  if (typeof value === "number") return Math.min(1, Math.max(0, value));
  if (value !== "quiet" || !palette) return SHADER_STRENGTH[value];
  const reach = Math.max(...palette.colors.map((color) => Math.abs(color[0] - palette.ground[0])));
  return Math.min(SHADER_STRENGTH.quiet, QUIET_LIGHTNESS / Math.max(reach, 0.01));
}

/** The four numbers of `u_param`, in the order the definition lists them, inside their limits. */
export function paramsOf(shader: ShaderDefinition, values: Partial<Record<string, number>> = {}): [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0];
  Object.entries(shader.params).forEach(([key, { default: base, min, max }], index) => {
    out[index] = Math.min(max, Math.max(min, values[key] ?? base));
  });
  return out;
}

/** Pixel density for a box: the wanted one, or less when the box is too large for the budget. */
export function densityFor(width: number, height: number, wanted: number, budget: number): number {
  return Math.min(wanted, Math.sqrt(budget / Math.max(1, width * height)));
}
