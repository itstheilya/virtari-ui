/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/** Broad folds of color that slide through each other. The default background. */
export const mesh: ShaderDefinition<"warp" | "contrast"> = {
  name: "mesh",
  kind: "field",
  resolution: 0.3,
  uses: ["noise", "ramp"],
  params: {
    warp: { default: 0.55, min: 0, max: 1 },
    contrast: { default: 0.5, min: 0, max: 1 },
  },
  still: 12,
  grain: 0.14,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.06;
  vec2 v = p * 0.62 + vec2(u_seed * 7.13, u_seed * 3.71);
  vec2 w = vec2(noise(v + vec2(0.0, t)), noise(v + vec2(5.2, 1.3 - t)));
  v += w * (0.3 + 0.9 * u_param.x);
  w = vec2(noise(v + vec2(1.7 - t, 9.2)), noise(v + vec2(8.3, 2.8 + t)));
  float h = noise(v * 0.85 + w * 0.9 * u_param.x + vec2(t * 0.7, 0.0));
  float x = 0.5 + h * (0.5 + 0.5 * u_param.y) + 0.24 * (uv.y - 0.5);
  vec3 c = ramp(x);
  c.x += 0.05 * noise(v * 1.2 + w + 4.0) * smoothstep(0.1, 0.6, x);
  return vec4(c, 1.0);
}`,
};
