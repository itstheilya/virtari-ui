/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Calm billowing volume, lit softly from above. The quietest field:
 * for behind text, a long page or a dialog.
 */
export const smoke: ShaderDefinition<"density" | "billow"> = {
  name: "smoke",
  kind: "field",
  resolution: 0.3,
  uses: ["fbm", "ramp"],
  params: {
    density: { default: 0.5, min: 0, max: 1 },
    billow: { default: 0.5, min: 0, max: 1 },
  },
  still: 30,
  grain: 0.12,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.035;
  vec2 v = p * 0.6 + vec2(u_seed * 4.9, u_seed * 8.3);
  vec2 w = vec2(fbm(v + vec2(0.0, t)), fbm(v + vec2(5.2, 1.3 - t)));
  vec2 at = v + w * (0.3 + 0.7 * u_param.y) + vec2(t * 0.5, -t * 0.3);
  float d = fbm(at);
  float above = fbm(at + vec2(-0.1, -0.18));
  float way = 2.0 * u_dark - 1.0;
  float x = (0.3 + 0.42 * d) * (0.55 + 0.9 * u_param.x) + 0.08 * (uv.y - 0.5);
  x += way * 0.45 * (d - above) * smoothstep(0.05, 0.3, x);
  return vec4(ramp(x), 1.0);
}`,
};
