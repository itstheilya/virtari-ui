/* Generated from packages/shaders-core/src. Do not edit. */
/** A color as OKLab: lightness 0 to 1, then the two color axes. */
export type Lab = readonly [l: number, a: number, b: number];

/**
 * One number a shader exposes. The order of the keys in `params` is the order
 * of `u_param.x`, `.y`, `.z` and `.w` in its source, so there are at most four.
 */
export interface ShaderParam {
  default: number;
  min: number;
  max: number;
}

/**
 * What a shader reacts to.
 * `pointer`: the finger or mouse, its speed, and the spring of a press.
 * `trail`: six points on a chain behind it. `taps`: the last four presses and their age.
 * `scroll`: how far the box has passed through the screen, and the scroll speed.
 */
export type ShaderInputKind = "pointer" | "trail" | "taps" | "scroll";

export interface ShaderDefinition<Params extends string = string> {
  name: string;
  /**
   * `field`: smooth color. Drawn small and enlarged, so it stays cheap at any size.
   * `detail`: lines, dots and edges. Drawn at the pixel density of the screen.
   */
  kind: "field" | "detail";
  /** For a field: pixels drawn per CSS pixel. The creases of the image decide it. */
  resolution?: number;
  /** Shared functions the source calls, from `glsl.ts`. */
  uses?: readonly string[];
  /**
   * Portable shader source. Defines `vec4 shade(vec2 uv, vec2 p, vec2 px, float t)`
   * and returns OKLab color with alpha. See docs/shaders.md for the contract.
   */
  source: string;
  params: Record<Params, ShaderParam>;
  /** Seconds into the animation of the best still frame. */
  still: number;
  /** Default film grain, 0 to 1. */
  grain?: number;
  /** What it reacts to. Only these uniforms exist in the source. */
  input?: readonly ShaderInputKind[];
}

export interface ShaderPalette {
  /** The surface the shader sits on. Weak strength moves every color towards it. */
  ground: Lab;
  /** Four colors that walk away from the ground: tint first, strongest last. */
  colors: readonly [Lab, Lab, Lab, Lab];
}
