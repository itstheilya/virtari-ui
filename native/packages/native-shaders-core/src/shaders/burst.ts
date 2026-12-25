/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/** Milliseconds from the press until the last speck has gone. The front has crossed the box after about a fifth of it. */
export const BURST_TIME = 4000;

/**
 * Light that leaves one place and crosses the box: for a box whose content
 * changes, or an action that has succeeded. The front starts round and takes the
 * shape of the box on its way, so it reaches every side as one outline and lands
 * on the edge. There the light runs along the edge and dries up, and specks drift
 * after it. Everything else stays clear. Drive `progress` from 0 to 1 in equal
 * steps over `BURST_TIME`. `burstFront` says where the front is, to cut the old
 * content along it. Give `corner` the radius of the box. See THIRD_PARTY_NOTICES.md.
 */
export const burst: ShaderDefinition<"progress" | "x" | "y" | "corner"> = {
  name: "burst",
  kind: "detail",
  uses: ["hash", "noise"],
  params: {
    progress: { default: 0.13, min: 0, max: 1 },
    x: { default: 0.5, min: 0, max: 1 },
    y: { default: 0.5, min: 0, max: 1 },
    corner: { default: 20, min: 0, max: 400 },
  },
  still: 2,
  source: `
float burstBell(float x) {
  return exp(-x * x);
}
vec3 burstColor(float u) {
  float x = fract(u) * 4.0;
  vec3 c = mix(u_c2, u_c3, smoothstep(0.0, 1.0, x));
  c = mix(c, u_c4, smoothstep(1.0, 2.0, x));
  c = mix(c, u_c3, smoothstep(2.0, 3.0, x));
  return mix(c, u_c2, smoothstep(3.0, 4.0, x));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float k = clamp(sqrt(u_size.x * u_size.y) / 579.0, 0.6, 2.2);
  float time = ${(BURST_TIME / 1000).toFixed(1)} * u_param.x;
  float since = time - 0.2;
  float x = clamp(since / 3.4, 0.0, 1.0);
  float moved = 1.0 - pow(1.0 - x, 4.9);
  vec2 from = u_param.yz * u_size;
  vec2 half1 = 0.5 * u_size;
  float corner = min(u_param.w, min(half1.x, half1.y));
  float far = length(max(from, u_size - from));

  // The outline of the front, between the source and just outside the box.
  float over = 120.0 * k * moved;
  vec2 low = from * (1.0 - moved) - over;
  vec2 high = mix(from, u_size, moved) + over;
  vec2 wide = 0.5 * (high - low);
  float round1 = mix(min(wide.x, wide.y), min(corner + over, min(wide.x, wide.y)), smoothstep(0.3, 0.95, moved));

  vec2 at = uv * u_size;
  vec2 v = at - from;
  float dist = length(v);
  float turn = atan(v.y, v.x + step(dist, 0.0));
  float bend = 0.62 * sin(2.0 * turn + time * 1.1) + 0.38 * sin(3.0 * turn - time * 1.5 + 1.7);
  vec2 g = abs(at - 0.5 * (low + high)) - wide + round1;
  // It sways on the way and is calm when it arrives.
  float d = length(max(g, 0.0)) + min(max(g.x, g.y), 0.0) - round1 + 9.0 * k * smoothstep(0.0, 0.3, moved) * (1.0 - smoothstep(0.5, 0.95, moved)) * bend;

  // The front: a round light ahead, a tail behind, and it settles where it arrives.
  float settle = 1.0 - smoothstep(0.2, 0.55, x);
  float glow = smoothstep(0.0, 0.07, x) * settle;
  float tail = 130.0 * k * mix(0.7, 1.3, 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2));
  float ahead = clamp(1.0 - d / (78.0 * k), 0.0, 1.0);
  float ring = d > 0.0 ? ahead * ahead * ahead * (ahead * (ahead * 6.0 - 15.0) + 10.0) : pow(clamp(1.0 + d / tail, 0.0, 1.0), 2.3);
  // Clear around the source, so what was pressed stays readable.
  ring *= glow * mix(0.5, 0.72, u_dark) * smoothstep(12.0 * k, 40.0 * k, dist);

  // The edge of the box, lit where the ring has been. It dries up from the source outwards.
  vec2 q = abs(at - half1) - half1 + corner;
  float inside = max(corner - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0), 0.0);
  float near = inside / k;
  float rim = 0.0;
  float line = 0.0;
  if (near < 60.0 && since > 0.0) {
    float reached = 1.0 - smoothstep(-55.0 * k, 39.0 * k, d);
    float dry = far + 206.0 * k;
    float left = dist + 206.0 * k;
    float kept = smoothstep(-0.35, 0.35, left / dry - 1.7 * smoothstep(0.0, 1.0, (since + 0.35) / 2.9) + 0.35);
    float lineKept = smoothstep(-0.35, 0.35, left / dry - 1.7 * smoothstep(0.0, 1.0, (since - 0.5) / 2.9) + 0.35);
    float lumps = 1.0 + 1.5 * noise((uv - 0.5) * u_size / (150.0 * k) + vec2(0.35 * time + u_seed, -0.25 * time));
    float hug = near / (14.0 * max(lumps, 0.15));
    rim = exp(-hug * hug) * reached * kept * mix(0.5, 0.68, u_dark);
    line = (1.0 - smoothstep(0.75 * sqrt(k), 0.75 * sqrt(k) + 0.75, inside)) * reached * lineKept * mix(0.35, 0.8, u_dark);
  }

  vec3 c = burstColor(0.4 + turn / 6.2831853 + 0.12 * time + 0.0012 * d / k);
  c = mix(c, u_c2, 0.45 * burstBell((d / k + 60.0) / 50.0));
  // Close behind the front it is almost white in the dark. On a light surface that would look like milk.
  float core = 0.65 * u_dark * burstBell((d / k + 6.0) / 18.0) * glow;
  c = mix(c, vec3(max(c.x, 0.97), c.yz * 0.12), core);
  vec3 edge = burstColor(atan(uv.y - 0.5, uv.x - 0.5) / 6.2831853 + 0.24 * time);
  c = mix(c, edge, rim / (rim + ring + 0.0001));
  c.yz *= 1.15;
  float alpha = 1.0 - (1.0 - ring) * (1.0 - rim);
  vec3 bright = vec3(mix(0.35, 0.96, u_dark), edge.yz * mix(0.7, 0.25, u_dark));

  // Specks: one in each slice around the source, thrown out with the ring and slower than it.
  float speck = 0.0;
  for (int i = 0; i < 2; i++) {
    float layer = float(i);
    float slices = 34.0 + 13.0 * layer;
    float place = (turn / 6.2831853 + 0.5) * slices + layer * 0.37;
    float slice = mod(floor(place), slices);
    float a = hash(vec2(slice, 3.0 + layer + u_seed));
    float b = hash(vec2(slice, 11.0 + layer + u_seed));
    float e = hash(vec2(slice, 23.0 + layer + u_seed));
    float out1 = 20.0 * k + (max(dist - d - 20.0 * k, 0.0) * (0.35 + 0.72 * sqrt(a)) + (15.0 + 50.0 * b) * k * max(since, 0.0)) * 0.64;
    float aside = (fract(place) - 0.3 - 0.4 * e) * 6.2831853 / slices * dist + 5.0 * k * sin((2.5 + 3.5 * b) * since + 6.0 * e);
    float size = (0.5 + 0.45 * a * a) * sqrt(k);
    float life = 3.6 * (0.4 + 0.6 * e);
    float lit = smoothstep(0.0, 0.08, since) * (1.0 - smoothstep(0.55 * life, life, since)) * (0.3 + 0.7 * b) * (0.7 + 0.3 * sin(time * (8.0 + 12.0 * a) + 6.0 * b));
    speck = max(speck, lit * (1.0 - smoothstep(size - 0.5 * one, size + 0.5 * one, length(vec2(dist - out1, aside)))));
  }
  float mark = max(line, speck);
  float whole = 1.0 - (1.0 - alpha) * (1.0 - mark);
  c = mix(c, bright, mark / max(whole, 0.0001));
  return vec4(c, inside > 0.0 ? whole : 0.0);
}`,
};

/** The outline of the front, in pixels of the box: a rectangle with round corners. */
export interface BurstFront {
  left: number;
  top: number;
  right: number;
  bottom: number;
  round: number;
  /** How far the change from old to new reaches on either side of the outline. */
  soft: number;
  /** How hard the front bends what it passes, 0 to 1. */
  force: number;
  /** Lengths are multiples of this: 1 on a box the size of a phone. */
  unit: number;
  /** The front has left the box, so nothing of the old content is left. */
  gone: boolean;
}

/** Where the front is, for a box of this size and corner and a source at `x` and `y` in pixels. */
export function burstFront(progress: number, width: number, height: number, x: number, y: number, corner = 0): BurstFront {
  "worklet";
  const unit = Math.min(2.2, Math.max(0.6, Math.sqrt(width * height) / 579));
  const since = progress * 4 - 0.2, run = Math.min(1, Math.max(0, since / 3.4)), moved = 1 - Math.pow(1 - run, 4.9);
  const over = 120 * unit * moved;
  const left = x * (1 - moved) - over, top = y * (1 - moved) - over;
  const right = x + (width - x) * moved + over, bottom = y + (height - y) * moved + over;
  const most = Math.min(right - left, bottom - top) / 2, k = Math.min(1, Math.max(0, (moved - 0.3) / 0.65)), shaped = k * k * (3 - 2 * k);
  const own = Math.min(corner, width / 2, height / 2);
  const round = most + (Math.min(own + over, most) - most) * shaped;
  const rise = Math.min(1, run / 0.05), fall = Math.min(1, Math.max(0, (run - 0.1) / 0.3));
  const soft = since > 0 ? Math.min(40 * unit, most * 0.8) : 0;
  // The corners are the last to be reached.
  const inset = own * (1 - Math.SQRT1_2);
  const reached = (px: number, py: number) => {
    const qx = Math.abs(px - (left + right) / 2) - (right - left) / 2 + round, qy = Math.abs(py - (top + bottom) / 2) - (bottom - top) / 2 + round;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - round < -soft - 6 * unit;
  };
  const gone = since > 0 && reached(inset, inset) && reached(width - inset, inset) && reached(inset, height - inset) && reached(width - inset, height - inset);
  return { left, top, right, bottom, round, soft, force: rise * rise * (3 - 2 * rise) * (1 - fall * fall * (3 - 2 * fall)), unit, gone };
}
