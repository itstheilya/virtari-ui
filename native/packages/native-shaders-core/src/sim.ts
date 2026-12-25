/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderInputState } from "./input";
import type { ShaderSim } from "./types";

/*
 * Matter that a finger moves. Springs can follow a finger, but water has to
 * carry a wave onwards after it has gone, let two waves cross and send them
 * back from the edge. So the surface is a small grid that obeys the equations,
 * and the shader draws from it. The web and React Native run this same code. The
 * functions change the grid in place. They are worklets: no outside state.
 *
 * `water`: a sheet of water under gravity and surface tension. A finger is a
 * body that takes up room in it, so water rises ahead of it and falls behind.
 * `fluid`: a liquid that can not be compressed, stirred by the finger. It
 * carries a map of where each drop came from, so the shader can show its own
 * pattern moved, and never blurs it.
 */

/** Sizes in pixels, times in seconds. */
export interface Sim {
  kind: "water" | "fluid";
  /** Cells on each axis, without the border, and the size of one in pixels. */
  columns: number;
  rows: number;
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
  /** What the shader reads: three half floats and 1 for each cell. */
  texels: Uint16Array;
  float: Float32Array;
  bits: Int32Array;
  /** The highest wave or the fastest stream of the last step. */
  peak: number;
  moving: boolean;
}

/**
 * Cells of a grid: enough for a ripple a finger wide, and few enough for each
 * frame. `phone` is a browser on one. `native` is React Native, which runs this
 * without compiling it and takes some thirty times as long for a cell.
 */
export const SIM_CELLS = { water: { desktop: 13000, phone: 3600, native: 1500 }, fluid: { desktop: 6400, phone: 1900, native: 850 } } as const;

export function createSim(kind: Sim["kind"], width: number, height: number, cells: number): Sim {
  "worklet";
  const cell = Math.max(3, Math.sqrt((width * height) / cells));
  const columns = Math.max(4, Math.round(width / cell)), rows = Math.max(4, Math.round(height / cell));
  const size = (columns + 2) * (rows + 2), make = () => new Float32Array(size), fluid = kind === "fluid";
  const none = new Float32Array(0), buffer = new ArrayBuffer(4);
  const texels = new Uint16Array(columns * rows * 4);
  for (let i = 3; i < texels.length; i += 4) texels[i] = 0x3c00;
  return {
    kind, columns, rows, cell, a: make(), b: make(), c: make(), dx: fluid ? make() : none, dy: fluid ? make() : none, p: make(), q: make(), r: fluid ? make() : none,
    last: [0, 0, 0], texels, float: new Float32Array(buffer), bits: new Int32Array(buffer), peak: 0, moving: false,
  };
}

/** Copies the cells next to the border into it, times `turn` for a speed that ends at the wall. */
function border(field: Float32Array, columns: number, rows: number, acrossTurn: number, downTurn: number): void {
  "worklet";
  const wide = columns + 2, last = (rows + 1) * wide;
  for (let x = 1; x <= columns; x++) { field[x] = downTurn * field[wide + x]!; field[last + x] = downTurn * field[last - wide + x]!; }
  for (let y = 0; y < rows + 2; y++) { const at = y * wide; field[at] = acrossTurn * field[at + 1]!; field[at + columns + 1] = acrossTurn * field[at + columns]!; }
}

function stepWater(sim: Sim, input: ShaderInputState, dt: number, matter: ShaderSim): boolean {
  "worklet";
  const { columns, rows, cell, a: height, b: speed, c: body, p: curve, q: next } = sim, wide = columns + 2;
  const pace = matter.speed, radius = matter.reach, [x0, y0, z0] = sim.last, place = input.place;
  const x1 = place[0] * columns, y1 = place[1] * rows;
  // A finger as fast as the waves would pile them up into a wall, so a fast one only skims.
  const rush = (Math.hypot(x1 - x0, y1 - y0) * cell) / dt / pace;
  const z1 = (place[2] * (0.3 + 0.7 * Math.min(1.3, Math.max(0, input.hold)))) / (1 + 0.8 * rush * rush);
  const held = input.place[2] > 0.02;
  // Steps short enough that no wave crosses more than a third of a cell.
  const steps = Math.min(8, Math.max(1, Math.ceil((pace * dt) / (0.34 * cell)))), step = dt / steps;
  const pull = (pace * pace * step * step) / (cell * cell), stiff = 0.3 * matter.tension;
  // The limit keeps the steps stable at the finest wave a grid can hold.
  // Waves too low to be seen go quickly, so that the drawing can stop.
  const calm = held ? 0 : 3 * Math.max(0, 1 - sim.peak / 1.5);
  const keep = Math.exp(-step * (1 / matter.fade + calm)), sink = 1 - step * (matter.level + calm), thick = Math.min((3.2 - 8 * pull - 64 * pull * stiff) / 16, (matter.thick * step) / (cell * cell)), spread = radius / cell;
  let most = 0, high = 0;
  for (let n = 1; n <= steps; n++) {
    // The body has moved a little. The water it takes the room of goes up, and fills the place it has left.
    const part = n / steps, x = x0 + (x1 - x0) * part, y = y0 + (y1 - y0) * part, z = z0 + (z1 - z0) * part;
    if (z > 0.001 || z0 > 0.001) {
      const before = (n - 1) / steps, ox = x0 + (x1 - x0) * before, oy = y0 + (y1 - y0) * before;
      const from = Math.max(0, Math.floor(Math.min(x, ox) - spread)), to = Math.min(columns - 1, Math.ceil(Math.max(x, ox) + spread));
      const top = Math.max(0, Math.floor(Math.min(y, oy) - spread)), end = Math.min(rows - 1, Math.ceil(Math.max(y, oy) + spread));
      for (let j = top; j <= end; j++) for (let i = from; i <= to; i++) {
        const fx = (i + 0.5 - x) / spread, fy = (j + 0.5 - y) / spread, far = 1 - fx * fx - fy * fy;
        const now = far > 0 ? matter.depth * z * far * far : 0, at = (j + 1) * wide + i + 1;
        height[at]! += now - body[at]!;
        body[at] = now;
      }
    }
    border(height, columns, rows, 1, 1);
    for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) curve[at] = height[at - 1]! + height[at + 1]! + height[at - wide]! + height[at + wide]! - 4 * height[at]!;
    border(curve, columns, rows, 1, 1);
    border(speed, columns, rows, 1, 1);
    // Gravity evens the surface out, tension straightens short waves faster, thickness takes them away first.
    for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) {
      const bend = curve[at - 1]! + curve[at + 1]! + curve[at - wide]! + curve[at + wide]! - 4 * curve[at]!;
      const drag = speed[at - 1]! + speed[at + 1]! + speed[at - wide]! + speed[at + wide]! - 4 * speed[at]!;
      next[at] = (speed[at]! + pull * (curve[at]! - stiff * bend) + thick * drag) * keep;
    }
    most = high = 0;
    for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) {
      const v = next[at]!;
      speed[at] = v;
      const h = (height[at]! + v) * sink, tall = Math.abs(h);
      height[at] = h;
      if (tall > high) high = tall;
      const size = tall + 4 * Math.abs(v);
      if (size > most) most = size;
    }
  }
  sim.last = [x1, y1, z1];
  sim.peak = high;
  return most > 0.05;
}

function advect(sim: Sim, from: Float32Array, to: Float32Array, dt: number): void {
  "worklet";
  const { columns, rows, a: u, b: v } = sim, wide = columns + 2, k = dt / sim.cell;
  for (let j = 1; j <= rows; j++) for (let i = 1; i <= columns; i++) {
    const at = j * wide + i;
    const x = Math.min(columns + 0.5, Math.max(0.5, i - k * u[at]!)), y = Math.min(rows + 0.5, Math.max(0.5, j - k * v[at]!));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, near = yi * wide + xi;
    to[at] = (from[near]! * (1 - fx) + from[near + 1]! * fx) * (1 - fy) + (from[near + wide]! * (1 - fx) + from[near + wide + 1]! * fx) * fy;
  }
}

function stepFluid(sim: Sim, input: ShaderInputState, dt: number, matter: ShaderSim): boolean {
  "worklet";
  const { columns, rows, cell, a: u, b: v, c: pressure, dx, dy, p, q, r } = sim, wide = columns + 2;
  const [x0, y0, z0] = sim.last, place = input.place, x1 = place[0] * columns, y1 = place[1] * rows, z = place[2];
  const spread = matter.reach / cell, held = z * Math.max(0, input.hold);
  // The finger takes the liquid along, everywhere on the way it went in this step.
  const wayX = x1 - x0, wayY = y1 - y0, long = wayX * wayX + wayY * wayY, pushX = (wayX * cell) / dt, pushY = (wayY * cell) / dt, grip = 1 - Math.exp(-dt * 22);
  if (z > 0.02 && z0 > 0.02) {
    const from = Math.max(1, Math.floor(Math.min(x0, x1) - 2 * spread)), to = Math.min(columns, Math.ceil(Math.max(x0, x1) + 2 * spread));
    const top = Math.max(1, Math.floor(Math.min(y0, y1) - 2 * spread)), end = Math.min(rows, Math.ceil(Math.max(y0, y1) + 2 * spread));
    for (let j = top; j <= end; j++) for (let i = from; i <= to; i++) {
      const px = i - 0.5 - x0, py = j - 0.5 - y0, along = long > 1e-6 ? Math.min(1, Math.max(0, (px * wayX + py * wayY) / long)) : 1;
      const ex = px - along * wayX, ey = py - along * wayY, near = Math.exp(-(ex * ex + ey * ey) / (spread * spread)) * z, at = j * wide + i;
      const share = near * grip * (long > 1e-6 ? 1 : 0.3);
      u[at]! += (pushX - u[at]!) * share;
      v[at]! += (pushY - v[at]!) * share;
    }
  }
  border(u, columns, rows, -1, 1);
  border(v, columns, rows, 1, -1);

  // Whirls that the grid would swallow are given back their turn, as long as they are lively. A weak one may end.
  for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) r[at] = 0.5 * (v[at + 1]! - v[at - 1]! - u[at + wide]! + u[at - wide]!);
  border(r, columns, rows, 1, 1);
  // The same for a coarse grid as for a fine one.
  const fine = Math.min(1, 6.3 / cell), curl = matter.tension * dt * fine;
  for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) {
    const gx = Math.abs(r[at + 1]!) - Math.abs(r[at - 1]!), gy = Math.abs(r[at + wide]!) - Math.abs(r[at - wide]!), size = Math.sqrt(gx * gx + gy * gy) + 0.01, turn = r[at]! * curl * Math.min(1, Math.abs(r[at]!) * fine / 30);
    u[at]! += (gy / size) * turn;
    v[at]! -= (gx / size) * turn;
  }
  border(u, columns, rows, -1, 1);
  border(v, columns, rows, 1, -1);
  advect(sim, u, p, dt);
  advect(sim, v, q, dt);

  // What flows into a cell has to flow out again. A finger that presses pours a little in, which pushes the rest aside.
  border(p, columns, rows, -1, 1);
  border(q, columns, rows, 1, -1);
  const pour = matter.depth * held;
  for (let j = 1; j <= rows; j++) for (let i = 1; i <= columns; i++) {
    const at = j * wide + i, ex = (i - 0.5 - x1) / spread, ey = (j - 0.5 - y1) / spread, off = ex * ex + ey * ey;
    r[at] = 0.5 * (p[at + 1]! - p[at - 1]! + q[at + wide]! - q[at - wide]!) - (pour > 0.001 && off < 6 ? pour * Math.exp(-off * 1.5) : 0);
  }
  for (let n = 0; n < 14; n++) {
    border(pressure, columns, rows, 1, 1);
    const color = n & 1;
    // Red, then black, reaching a little too far each time, which gets there sooner.
    for (let j = 1; j <= rows; j++) for (let at = j * wide + 1 + ((j + color) & 1), stop = j * wide + 1 + columns; at < stop; at += 2) {
      const even = 0.25 * (pressure[at - 1]! + pressure[at + 1]! + pressure[at - wide]! + pressure[at + wide]! - r[at]!);
      pressure[at]! += 1.65 * (even - pressure[at]!);
    }
  }
  border(pressure, columns, rows, 1, 1);
  const keep = Math.exp(-dt / matter.fade);
  let most = 0;
  for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) {
    const nu = (p[at]! - 0.5 * (pressure[at + 1]! - pressure[at - 1]!)) * keep, nv = (q[at]! - 0.5 * (pressure[at + wide]! - pressure[at - wide]!)) * keep;
    u[at] = nu;
    v[at] = nv;
    const size = Math.abs(nu) + Math.abs(nv);
    if (size > most) most = size;
  }
  border(u, columns, rows, -1, 1);
  border(v, columns, rows, 1, -1);

  // The map of origins travels with the liquid, and slowly forgets.
  border(dx, columns, rows, 1, 1);
  border(dy, columns, rows, 1, 1);
  advect(sim, dx, p, dt);
  advect(sim, dy, q, dt);
  sim.peak = most;
  // Once the stream has died down the pattern finds its way back sooner.
  const forget = Math.exp(-dt * matter.level * (1 + 3 * Math.max(0, 1 - most / 25)));
  let far = 0;
  for (let j = 1; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++) {
    const nx = (p[at]! - u[at]! * dt) * forget, ny = (q[at]! - v[at]! * dt) * forget;
    dx[at] = nx;
    dy[at] = ny;
    const size = Math.abs(nx) + Math.abs(ny);
    if (size > far) far = size;
  }
  sim.last = [x1, y1, z];
  return most > 1.5 || far > 1;
}

/** Moves the matter on. Returns true while it still moves. */
export function stepSim(sim: Sim, input: ShaderInputState, seconds: number, matter: ShaderSim): boolean {
  "worklet";
  const dt = Math.min(0.04, Math.max(0.004, seconds));
  // A finger that has just arrived did not come from anywhere.
  if (sim.last[2] < 0.02) sim.last = [input.place[0] * sim.columns, input.place[1] * sim.rows, sim.last[2]];
  sim.moving = sim.kind === "water" ? stepWater(sim, input, dt, matter) : stepFluid(sim, input, dt, matter);
  if (!sim.moving && input.aim[2] === 0) { for (const field of [sim.a, sim.b, sim.c, sim.dx, sim.dy]) field.fill(0); }
  return sim.moving;
}

/**
 * Writes `texels` for the shader. Water: the height and the slope on each axis.
 * Fluid: how far away what is here came from, on each axis, and the speed. All in pixels.
 */
export function readSim(sim: Sim): Uint16Array {
  "worklet";
  const { columns, rows, cell, texels, float, bits } = sim, wide = columns + 2, water = sim.kind === "water", half = 0.5 / cell;
  if (water) border(sim.a, columns, rows, 1, 1);
  const put = (at: number, value: number) => {
    float[0] = value;
    const all = bits[0]!, power = ((all >> 23) & 255) - 112;
    texels[at] = power <= 0 ? 0 : ((all >> 16) & 0x8000) | (power > 30 ? 0x7bff : (power << 10) | ((all >> 13) & 1023));
  };
  for (let j = 1, out = 0; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++, out += 4) {
    if (water) {
      put(out, sim.a[at]!);
      put(out + 1, (sim.a[at + 1]! - sim.a[at - 1]!) * half);
      put(out + 2, (sim.a[at + wide]! - sim.a[at - wide]!) * half);
    } else {
      put(out, sim.dx[at]!);
      put(out + 1, sim.dy[at]!);
      put(out + 2, Math.sqrt(sim.a[at]! * sim.a[at]! + sim.b[at]! * sim.b[at]!));
    }
  }
  return texels;
}
