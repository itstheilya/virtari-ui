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

/**
 * Matter that the finger moves, worked out on a small grid while it moves. See `sim.ts`.
 * The source reads it with `vec3 sim(vec2 uv)`, in CSS pixels.
 */
export interface ShaderSim {
  /**
   * `water`: `sim` is the height, then the slope across and down.
   * `fluid`: `sim` is how far away what is here came from, across and down, then its speed.
   */
  kind: "water" | "fluid";
  /** Half the width of the finger. */
  reach: number;
  /** Water: how deep the finger goes. Fluid: how much a press pours in, per second. */
  depth: number;
  /** Water: pixels a long wave travels in a second. Not used by a fluid. */
  speed: number;
  /** Water: 0 to 1, how much faster short waves are, which splits a splash into rings. Fluid: how strongly whirls keep turning. */
  tension: number;
  /** Seconds until about a third of the movement is left. */
  fade: number;
  /** Water only: how quickly short waves are worn away. */
  thick: number;
  /** Water: how firmly the surface returns to level. Fluid: how quickly the pattern forgets. Per second. */
  level: number;
}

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
  /** Matter the finger moves. Needs an input of the finger. */
  sim?: ShaderSim;
}

export interface ShaderPalette {
  /** The surface the shader sits on. Weak strength moves every color towards it. */
  ground: Lab;
  /** Four colors that walk away from the ground: tint first, strongest last. */
  colors: readonly [Lab, Lab, Lab, Lab];
}
