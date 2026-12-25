/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "./types";

/** How far a shader moves from the ground. `quiet` keeps body text on it readable. */
export const SHADER_STRENGTH = { quiet: 0.28, soft: 0.6, vivid: 1 } as const;
export type ShaderStrength = keyof typeof SHADER_STRENGTH;

/** What bounds the cost, on phones first. */
export const SHADER_LIMITS = {
  /** Frames per second. Slow movement looks the same at 30 as at 60. */
  fps: 30,
  /** Pixels per CSS pixel for `detail` shaders. */
  density: 2,
  /** Most pixels one shader fills per frame. Beyond it the density drops. */
  pixels: { phone: 900_000, desktop: 2_600_000 },
} as const;

export const strengthOf = (value: ShaderStrength | number): number => (typeof value === "number" ? Math.min(1, Math.max(0, value)) : SHADER_STRENGTH[value]);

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
