/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Slow folded satin with light travelling along the folds. Calm and rich:
 * for a hero, a section band or behind a pricing card.
 */
export const silk: ShaderDefinition<"folds" | "sway" | "sheen"> = {
  name: "silk",
  kind: "field",
  resolution: 0.5,
  uses: ["noise", "ramp"],
  params: {
    folds: { default: 0.5, min: 0, max: 1 },
    sway: { default: 0.5, min: 0, max: 1 },
    sheen: { default: 0.6, min: 0, max: 1 },
  },
  still: 12,
  grain: 0.1,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.03;
  vec2 v = p * vec2(0.38, 1.0) + vec2(u_seed * 5.7, u_seed * 2.3);
  float w1 = noise(v * 0.7 + vec2(t, 0.0));
  float w2 = noise(v * 1.5 + vec2(4.1 - t * 0.7, 2.0));
  float y = p.y + (0.25 + 0.6 * u_param.y) * (0.55 * w1 + 0.2 * w2);
  float gather = noise(vec2(v.x * 1.1 + 3.0, y * 1.4 - t));
  float ph = y * (12.0 + 20.0 * u_param.x) + 4.0 * gather;
  float deep = 0.6 + 0.4 * noise(vec2(v.x * 0.9 + 8.0 + t, y * 2.2));
  float slope = (cos(ph) + 0.5 * cos(2.0 * ph + 1.1)) * deep;
  float h = (sin(ph) + 0.25 * sin(2.0 * ph + 1.1)) * deep;
  float broad = noise(v * 0.55 + vec2(9.0, t * 0.5));
  float travel = 0.5 + 0.5 * noise(vec2(p.x * 0.8 - t * 4.0, y * 1.3 + 6.0));
  float way = 2.0 * u_dark - 1.0;
  float x = 0.56 + 0.25 * broad + way * (0.17 * slope + 0.07 * h);
  vec3 c = ramp(x);
  float gleam = pow(clamp(0.5 + 0.38 * slope, 0.0, 1.0), 4.0) * (0.35 + 0.65 * travel);
  c.x += u_param.z * (mix(0.1, 0.2, u_dark) * gleam - 0.02);
  c.yz *= 1.0 - 0.25 * u_param.z * gleam;
  return vec4(c, 1.0);
}`,
};
