/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderInputState } from "../input";
import type { ShaderSim } from "../types";
import { beginStep, border, createGrid, endStep, put, simOf, type Grid, type Matter } from "./grid";

/*
 * A liquid that can not be compressed, stirred by the finger. It carries a map
 * of where each drop came from, so the shader can show its own pattern moved,
 * and never blurs it.
 */

function create(width: number, height: number, cells: number): Grid {
  "worklet";
  return createGrid(width, height, cells, true);
}

function advect(sim: Grid, from: Float32Array, to: Float32Array, dt: number): void {
  "worklet";
  const { columns, rows, a: u, b: v } = sim, wide = columns + 2, k = dt / sim.cell;
  for (let j = 1; j <= rows; j++) for (let i = 1; i <= columns; i++) {
    const at = j * wide + i;
    const x = Math.min(columns + 0.5, Math.max(0.5, i - k * u[at]!)), y = Math.min(rows + 0.5, Math.max(0.5, j - k * v[at]!));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, near = yi * wide + xi;
    to[at] = (from[near]! * (1 - fx) + from[near + 1]! * fx) * (1 - fy) + (from[near + wide]! * (1 - fx) + from[near + wide + 1]! * fx) * fy;
  }
}

function step(sim: Grid, input: ShaderInputState, seconds: number, matter: Matter): boolean {
  "worklet";
  const dt = beginStep(sim, input.place, seconds);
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
  return endStep(sim, most > 1.5 || far > 1, input.aim[2] === 0);
}

/** How far away what is here came from, on each axis, and the speed, in pixels. */
function read(sim: Grid): Uint16Array {
  "worklet";
  const { columns, rows, a: u, b: v, dx, dy, texels } = sim, wide = columns + 2;
  for (let j = 1, out = 0; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++, out += 4) {
    put(sim, out, dx[at]!);
    put(sim, out + 1, dy[at]!);
    put(sim, out + 2, Math.sqrt(u[at]! * u[at]! + v[at]! * v[at]!));
  }
  return texels;
}

/** A liquid for the `sim` of a shader. `sim(uv)` is how far away what is here came from, across and down, then its speed. */
export const fluid = (matter: Matter): ShaderSim => simOf(matter, step, { kind: "fluid", cells: { desktop: 6400, phone: 1900, native: 850 }, create, read });
