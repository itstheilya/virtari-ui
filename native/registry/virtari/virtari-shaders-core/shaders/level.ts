/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Liquid in a slider track, a progress bar or a tall tank. The surface has a lit
 * edge and color that deepens away from it; a tank also has a second wave behind. Drive value
 * from the control and slosh from the speed of the value (or the tilt of the
 * device); at slosh 0 the surface only breathes. upright 0 fills from the start
 * edge, for a bar; upright 1 fills from the bottom, for a tank or a tall meter.
 * Clip the box to the shape of the track; the part that is not filled is clear.
 */
export const level: ShaderDefinition<"value" | "slosh" | "upright"> = {
  name: "level",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    value: { default: 0.62, min: 0, max: 1 },
    slosh: { default: 0.3, min: -1, max: 1 },
    upright: { default: 0, min: 0, max: 1 },
  },
  still: 3,
  source: `
float levelBell(float x) {
  return exp(-x * x);
}
// The surface, as a distance from the edge the liquid fills from. \`back\` 1 is the wave behind.
float levelFront(float c, float t, float back) {
  float up = step(0.5, u_param.z);
  float len = mix(u_size.x, u_size.y, up);
  float across = mix(u_size.y, u_size.x, up);
  float value = u_param.x;
  float slosh = u_param.y;
  float u = c / across;
  float lively = 0.3 + 0.7 * abs(slosh);
  float wave = 0.62 * sin(6.2832 * (0.85 * u + back * 0.37) + (1.25 + 0.5 * back) * t + u_seed) + 0.3 * sin(6.2832 * (1.9 * u + back * 0.6) - 1.7 * t) + 0.25 * noise(vec2(2.0 * u + 9.0 * back, 0.4 * t));
  // Upright: waves and a tilt. Lying: a rounded front that swells ahead when it moves forward and flattens when it moves back.
  float v = 2.0 * u - 1.0;
  float size = min(0.5 * across, 0.4 * len);
  float standing = size * (0.2 * lively * wave + 0.34 * slosh * v * (1.0 - 0.5 * back) + 0.05 * v * v);
  float lying = size * (0.05 * lively * wave - 0.16 * slosh * v * (1.0 - v * v) - (0.62 + 0.4 * slosh) * v * v * v * v * (0.4 + 0.6 * v * v) + 0.3 * slosh * (1.0 - v * v));
  float off = mix(lying, standing, up);
  float room = min(value, 1.0 - value) * len / (0.75 * size);
  room = clamp(room, 0.0, 1.0);
  return mix(-2.0, len + 2.0, value) + off * room * room * (3.0 - 2.0 * room);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float up = step(0.5, u_param.z);
  float len = mix(u_size.x, u_size.y, up);
  float across = mix(u_size.y, u_size.x, up);
  float s = mix(uv.x * u_size.x, (1.0 - uv.y) * u_size.y, up);
  float c = mix(uv.y * u_size.y, uv.x * u_size.x, up);
  float size = min(0.5 * across, 0.4 * len);

  float front = levelFront(c, t, 0.0);
  float slope = 0.5 * (levelFront(c + 1.0, t, 0.0) - levelFront(c - 1.0, t, 0.0));
  float sd = (s - front) / sqrt(1.0 + slope * slope);
  float cover = smoothstep(one, -one, sd);
  float behind = levelFront(c, t, 1.0);
  float slope2 = 0.5 * (levelFront(c + 1.0, t, 1.0) - levelFront(c - 1.0, t, 1.0));
  float sd2 = (s - behind) / sqrt(1.0 + slope2 * slope2);
  float cover2 = smoothstep(one, -one, sd2);

  float way = 2.0 * u_dark - 1.0;
  float u = c / across;
  // Deeper color away from the surface, slow light inside, and a soft gloss along the track as on a glass tube.
  float deep = 1.0 - exp(-max(-sd, 0.0) / (2.2 * size));
  float inside = noise(vec2(s / size * 0.5 - 0.15 * t, c / size * 0.6 + u_seed * 2.0 + 0.1 * t));
  float bow = 1.0 - (2.0 * u - 1.0) * (2.0 * u - 1.0);
  vec3 col = ramp(0.74 + way * (0.14 - mix(0.3, 0.2, u_dark) * mix(0.6, 1.0, up) * deep + mix(0.012, 0.03, up) * inside + 0.1 * mix(1.0, 0.45, up) * (bow - 0.6)));
  float gloss = levelBell((u - 0.28) / 0.17) * 0.13 * (1.0 - up) * smoothstep(0.0, 0.6 * size, -sd);
  // The surface: a bright lip just under the edge, and light that fades into the liquid below it.
  float lip = levelBell((-sd - 0.07 * size - 1.0) / (0.05 * size + 0.8));
  float glow = exp(-max(-sd, 0.0) / (0.5 * size));
  col.x += 0.07 * glow + gloss;
  col.yz *= 1.0 + 0.25 * glow;
  float shine = clamp(0.7 * lip * mix(1.0 - 0.75 * smoothstep(0.25, 0.9, u), 1.0, up), 0.0, 1.0);
  col.x = mix(col.x, max(col.x, 0.97), shine);
  col.yz *= 1.0 - 0.5 * shine;

  // The wave behind: paler and see-through, it shows only above the front one.
  vec3 far = ramp(0.56 + way * 0.06);
  far.x += 0.05 * exp(-max(-sd2, 0.0) / (0.3 * size));
  float alpha = mix(0.5 * cover2 * up, 1.0, cover);
  return vec4(mix(far, col, cover), alpha);
}`,
};
