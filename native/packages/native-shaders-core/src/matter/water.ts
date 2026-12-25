/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderInputState } from "../input";
import type { ShaderSim } from "../types";
import { beginStep, border, createGrid, endStep, put, simOf, type Grid, type Matter } from "./grid";

/*
 * A sheet of water under gravity and surface tension. A finger is a body that
 * takes up room in it, so water rises ahead of it and falls behind.
 */

function create(width: number, height: number, cells: number): Grid {
  "worklet";
  return createGrid(width, height, cells, false);
}

function step(sim: Grid, input: ShaderInputState, seconds: number, matter: Matter): boolean {
  "worklet";
  const dt = beginStep(sim, input.place, seconds);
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
  return endStep(sim, most > 0.05, input.aim[2] === 0);
}

/** The height and the slope on each axis, in pixels. */
function read(sim: Grid): Uint16Array {
  "worklet";
  const { columns, rows, a: height, texels } = sim, wide = columns + 2, half = 0.5 / sim.cell;
  border(height, columns, rows, 1, 1);
  for (let j = 1, out = 0; j <= rows; j++) for (let at = j * wide + 1, stop = at + columns; at < stop; at++, out += 4) {
    put(sim, out, height[at]!);
    put(sim, out + 1, (height[at + 1]! - height[at - 1]!) * half);
    put(sim, out + 2, (height[at + wide]! - height[at - wide]!) * half);
  }
  return texels;
}

/** Water for the `sim` of a shader. `sim(uv)` is the height, then the slope across and down. */
export const water = (matter: Matter): ShaderSim => simOf(matter, step, { kind: "water", cells: { desktop: 13000, phone: 3600, native: 1500 }, create, read });

/** Shader source for the surface under a light wind: ten waves, each as fast as waves of its length are. Put it before `shade`. */
export const wind = `
// Slope of the wind waves at a place in pixels, and how the surface curves: (sx, sy), (xx, yy, xy).
void wind(vec2 q, float t, out vec2 slope, out vec3 curve) {
  slope = vec2(0.0);
  curve = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    float n = float(i);
    float turn = 0.7 + 2.39996 * n + u_seed;
    vec2 dir = vec2(cos(turn), sin(turn));
    float k = 6.2831853 / (330.0 * pow(0.83, n));
    // Deep water: long waves run faster than short ones.
    float at = dot(q, dir) * k - sqrt(110.0 * k) * t + n * 5.1 + u_seed * 3.0;
    float steep = 0.05 * pow(0.96, n);
    slope += dir * steep * cos(at);
    curve -= steep * k * sin(at) * vec3(dir * dir, dir.x * dir.y);
  }
}`;
