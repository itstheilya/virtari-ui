/* Generated from packages/shaders-core/src. Do not edit. */
import { water } from "../matter/water";
import type { ShaderDefinition } from "../types";

/**
 * A grid of dots that swell and fade in slow liquid waves, and ride on the
 * waves a finger makes. Transparent between the dots: a texture for a section, a card or an
 * empty state.
 */
export const dots: ShaderDefinition<"gap" | "size" | "wave"> = {
  name: "dots",
  kind: "detail",
  uses: ["noise", "rotate", "ramp"],
  params: {
    gap: { default: 16, min: 8, max: 48 },
    size: { default: 0.55, min: 0.1, max: 1 },
    wave: { default: 0.7, min: 0, max: 1 },
  },
  still: 6,
  input: ["pointer"],
  sim: water({ reach: 54, depth: 26, speed: 240, tension: 0.6, fade: 1.2, thick: 300, level: 0.5 }),
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float gap = u_param.x;
  vec2 cell = floor(px / gap) + 0.5;
  vec2 mid = cell * gap;
  vec2 v = mid / min(u_size.x, u_size.y) * 0.85 + vec2(u_seed * 3.7, u_seed * 9.1);
  t *= 0.03;
  vec2 w = vec2(noise(v * 0.8 + vec2(0.0, t)), noise(v * 0.8 + vec2(4.1, -t)));
  float h = 0.5 + 0.6 * noise(v + 1.1 * w + vec2(t, 0.0)) + 0.14 * noise(v * 2.3 - w + vec2(3.0, t));
  h = smoothstep(0.05, 1.0, h);
  float swell = mix(0.5, h, u_param.z);

  // They float: a finger lifts a wave under them that runs on.
  float lift = sim(rotate(mid * u_scale, u_angle) / u_size + 0.5).x;
  swell = clamp(swell + 0.09 * lift, 0.0, 1.0);

  float r = 0.5 * gap * u_param.y * (0.13 + 0.87 * swell);
  float d = length(px - mid) - r;
  // A dot that the edge of the box would cut is left out.
  vec2 room = 0.5 * u_size - abs(rotate(mid, u_angle) * u_scale);
  float whole = smoothstep(0.2 * gap, 0.5 * gap, min(room.x, room.y));
  float cover = smoothstep(one, -one, d) * min(1.0, r / (0.75 * one)) * whole;
  vec3 c = ramp(0.3 + 0.7 * swell);
  return vec4(c, cover * (0.25 + 0.75 * swell));
}`,
};
