/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A deep volume of soft light and dust with a few fine points of light. On a
 * light surface it is mist with tiny motes. For a hero or a wide header; quiet
 * enough, at low strength, for a section background.
 */
export const nebula: ShaderDefinition<"depth" | "dust" | "stars"> = {
  name: "nebula",
  kind: "field",
  resolution: 1,
  uses: ["hash", "noise", "fbm", "ramp"],
  params: {
    depth: { default: 0.6, min: 0, max: 1 },
    dust: { default: 0.5, min: 0, max: 1 },
    stars: { default: 0.5, min: 0, max: 1 },
  },
  still: 14,
  grain: 0.1,
  source: `
// Points of light on a grid of px cells: a few large and soft, most of them tiny.
float nebulaPoints(vec2 px, float cell, float t, float k) {
  vec2 at = px / cell;
  vec2 id = floor(at);
  float pick = hash(id + k);
  vec2 mid = 0.25 + 0.5 * vec2(hash(id * 1.7 + k + 3.0), hash(id * 2.3 + k + 8.0));
  float d = length(at - id - mid) * cell;
  float size = 0.45 + 1.0 * pick * pick * pick * pick;
  float blink = 0.7 + 0.3 * sin(t * (4.0 + 6.0 * pick) + pick * 40.0);
  float seen = step(1.0 - 0.06 - 0.3 * u_param.z, hash(id * 3.1 + k + 1.0));
  return seen * blink * ((0.35 + 0.65 * pick * pick) * smoothstep(size + 0.7, size - 0.5, d) + 0.3 * pick * pick * pick * exp(-d * d / (size * size * 16.0)));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.03;
  vec2 v = p * 0.75 + vec2(u_seed * 5.9, u_seed * 3.1);
  vec2 w = vec2(fbm(v + vec2(0.0, t)), fbm(v + vec2(5.2, 1.3 - t)));
  float cloud = fbm(v * 0.9 + (0.7 + 1.1 * u_param.x) * w + vec2(t * 0.6, 0.0));
  float lane = noise(v * 1.5 - 1.2 * w + vec2(4.0, 7.0 + t));
  float veil = noise(v * 0.5 + vec2(9.0 - 0.5 * t, 2.0));
  float dark = u_param.y * smoothstep(-0.05, 0.6, lane);
  float wisp = noise(v * 3.1 + 2.2 * w + vec2(1.0, 6.0 - t));
  float x = 0.4 + 0.85 * cloud + 0.22 * veil + 0.07 * wisp - 0.3 * dark;
  vec3 c = ramp(x);
  // Light that is inside the cloud: the dense parts glow.
  float core = smoothstep(0.25, 0.9, cloud + 0.3 * veil);
  c.x += mix(0.03, 0.09, u_dark) * core * (1.0 - dark);

  float points = nebulaPoints(px + 60.0 * w, 30.0, t, u_seed * 7.0) + 0.6 * nebulaPoints(px * 1.31 + 40.0 * w + 500.0, 22.0, t, 19.0 + u_seed * 7.0);
  points *= 1.0 - 0.75 * dark;
  points = clamp(points, 0.0, 1.0);
  // Stars in the dark, motes of the strongest color in the light.
  vec3 mote = ramp(1.0);
  vec3 star = vec3(max(c.x, 0.97), c.yz * 0.3);
  return vec4(mix(c, mix(mote, star, u_dark), points * mix(0.55, 1.0, u_dark)), 1.0);
}`,
};
