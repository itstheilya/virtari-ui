/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderInputState } from "../input";
import type { ShaderSim, Sim } from "../types";

/*
 * Matter that a finger moves. Springs can follow a finger, but water has to
 * carry a wave onwards after it has gone, let two waves cross and send them
 * back from the edge. So the surface is a small grid that obeys the equations,
 * and the shader draws from it. The web and React Native run this same code. The
 * functions change the grid in place. They are worklets: no outside state.
 *
 * `water.ts` and `fluid.ts` each hold one kind. A shader brings the one it uses
 * as its `sim`, so an app without such a shader has none of this code.
 */

/** The numbers of matter that the finger moves, in CSS pixels and seconds. */
export interface Matter {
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

/** Sizes in pixels, times in seconds. */
export interface Grid extends Sim {
  /** The size of a cell in pixels. */
  cell: number;
  /** Water: height and its speed. Fluid: speed on each axis. One more cell on each side. */
  a: Float32Array;
  b: Float32Array;
  /** Water: how much of the body stands in each cell. Fluid: the pressure. */
  c: Float32Array;
  /** Fluid: how far away what is in a cell came from. */
  dx: Float32Array;
  dy: Float32Array;
  /** Working space. */
  p: Float32Array;
  q: Float32Array;
  r: Float32Array;
  /** Where the body stood, and whether it is in. */
  last: [number, number, number];
  float: Float32Array;
  bits: Int32Array;
  /** The highest wave or the fastest stream of the last step. */
  peak: number;
}

export function createGrid(width: number, height: number, cells: number, fluid: boolean): Grid {
  "worklet";
  const cell = Math.max(3, Math.sqrt((width * height) / cells));
  const columns = Math.max(4, Math.round(width / cell)), rows = Math.max(4, Math.round(height / cell));
  const size = (columns + 2) * (rows + 2), make = () => new Float32Array(size);
  const none = new Float32Array(0), buffer = new ArrayBuffer(4);
  const texels = new Uint16Array(columns * rows * 4);
  for (let i = 3; i < texels.length; i += 4) texels[i] = 0x3c00;
  return {
    columns, rows, cell, a: make(), b: make(), c: make(), dx: fluid ? make() : none, dy: fluid ? make() : none, p: make(), q: make(), r: fluid ? make() : none,
    last: [0, 0, 0], texels, float: new Float32Array(buffer), bits: new Int32Array(buffer), peak: 0,
  };
}

/** Copies the cells next to the border into it, times `turn` for a speed that ends at the wall. */
export function border(field: Float32Array, columns: number, rows: number, acrossTurn: number, downTurn: number): void {
  "worklet";
  const wide = columns + 2, last = (rows + 1) * wide;
  for (let x = 1; x <= columns; x++) { field[x] = downTurn * field[wide + x]!; field[last + x] = downTurn * field[last - wide + x]!; }
  for (let y = 0; y < rows + 2; y++) { const at = y * wide; field[at] = acrossTurn * field[at + 1]!; field[at + columns + 1] = acrossTurn * field[at + columns]!; }
}

/** Lets a finger that has just arrived not have come from anywhere. Returns the time of the step. */
export function beginStep(sim: Grid, place: readonly [number, number, number], seconds: number): number {
  "worklet";
  if (sim.last[2] < 0.02) sim.last = [place[0] * sim.columns, place[1] * sim.rows, sim.last[2]];
  return Math.min(0.04, Math.max(0.004, seconds));
}

/** Empties the grid once nothing moves and no finger is there. Returns `moving`. */
export function endStep(sim: Grid, moving: boolean, away: boolean): boolean {
  "worklet";
  if (!moving && away) for (const field of [sim.a, sim.b, sim.c, sim.dx, sim.dy]) field.fill(0);
  return moving;
}

/** Writes a number into `texels` as a half float. */
export function put(sim: Grid, at: number, value: number): void {
  "worklet";
  sim.float[0] = value;
  const all = sim.bits[0]!, power = ((all >> 23) & 255) - 112;
  sim.texels[at] = power <= 0 ? 0 : ((all >> 16) & 0x8000) | (power > 30 ? 0x7bff : (power << 10) | ((all >> 13) & 1023));
}

/*
 * How a shader reads the grid. Straight lines between its cells would show as creases
 * in the light, so it is read with a curve through four places.
 */
const SIM = `
vec3 sim(vec2 uv) {
  vec2 at = clamp(uv, 0.0, 1.0) * u_grid - 0.5;
  vec2 f = fract(at);
  vec2 i = at - f + 0.5;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f);
  vec2 w3 = f * f * f / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = 1.0 - g0;
  vec2 a = i - 1.0 + w1 / g0;
  vec2 b = i + 1.0 + w3 / g1;
  return g0.y * (g0.x * simCell(a) + g1.x * simCell(vec2(b.x, a.y))) + g1.y * (g0.x * simCell(vec2(a.x, b.y)) + g1.x * simCell(b));
}`;
const SIM_GLSL = `uniform sampler2D u_sim;\nuniform vec2 u_grid;\nvec3 simCell(vec2 at) { return texture2D(u_sim, at / u_grid).xyz; }${SIM}\n`;
const SIM_SKSL = `uniform shader u_sim;\nuniform vec2 u_grid;\nvec3 simCell(vec2 at) { return vec3(u_sim.eval(clamp(at, vec2(0.5), u_grid - 0.5)).rgb); }${SIM}\n`;

type Step = (sim: Grid, input: ShaderInputState, seconds: number, matter: Matter) => boolean;

/** What a shader takes as its `sim`: the functions that move matter with these numbers. */
export const simOf = (matter: Matter, step: Step, kind: Pick<ShaderSim<Grid>, "kind" | "cells" | "create" | "read">): ShaderSim => ({
  ...kind, glsl: SIM_GLSL, sksl: SIM_SKSL,
  step: (sim: Grid, input: ShaderInputState, seconds: number) => {
    "worklet";
    return step(sim, input, seconds, matter);
  },
}) as ShaderSim;
