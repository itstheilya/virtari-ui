/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A thin iridescent film, like the surface of a soap bubble: the colors come round
 * several times and leave fine soft contours. Glassy; for a feature card or a hero.
 */
export const film: ShaderDefinition<"bands" | "flow" | "gloss"> = {
  name: "film",
  kind: "field",
  resolution: 0.75,
  uses: ["noise", "ramp"],
  params: {
    bands: { default: 0.5, min: 0, max: 1 },
    flow: { default: 0.5, min: 0, max: 1 },
    gloss: { default: 0.5, min: 0, max: 1 },
  },
  still: 12,
  grain: 0.08,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.022;
  vec2 v = p * 0.7 + vec2(u_seed * 6.3, u_seed * 4.1);
  vec2 w = vec2(noise(v * 0.9 + vec2(0.0, t)), noise(v * 0.9 + vec2(5.2, 1.3 - t)));
  v += w * (0.2 + 0.7 * u_param.y);
  float th = noise(v + vec2(t * 0.6, 0.0)) + 0.35 * noise(v * 2.1 + vec2(3.7, 1.9 - t));
  float ph = th * (2.0 + 5.0 * u_param.x) * 3.14159265;
  float pool = noise(v * 0.5 + vec2(8.0, t * 0.4));
  float x = 0.66 + 0.17 * pool - 0.18 * cos(ph);
  vec3 c = ramp(x);
  float glass = smoothstep(-0.1, 0.9, noise(v * 0.7 + w * 0.5 + vec2(4.0, 6.0 - t)));
  c.x += u_param.z * (0.03 * cos(ph * 2.0 + 1.0) + 0.12 * glass - 0.04);
  return vec4(c, 1.0);
}`,
};
