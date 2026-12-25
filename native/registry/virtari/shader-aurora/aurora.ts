/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Curtains of light that rise from the bottom edge and dissolve into the ground
 * at the top. For the top or foot of a page, where the upper part must stay clear.
 */
export const aurora: ShaderDefinition<"height" | "rays" | "sway"> = {
  name: "aurora",
  kind: "field",
  resolution: 0.5,
  uses: ["noise", "ramp"],
  params: {
    height: { default: 0.6, min: 0, max: 1 },
    rays: { default: 0.5, min: 0, max: 1 },
    sway: { default: 0.5, min: 0, max: 1 },
  },
  still: 12,
  grain: 0.1,
  source: `
float auroraSheet(float x, float fine, float up, float t, float s, float tall) {
  float sheet = 0.5 + 0.5 * noise(vec2(x * 1.6 + s, t * 0.8));
  float fold = 0.5 + 0.5 * noise(vec2(x * 4.6 + 5.0 + s, t * 1.3));
  float ray = 0.5 + 0.5 * noise(vec2(fine * 15.0 + s * 1.7, t * 2.0 + up * 0.3));
  float high = 0.5 + 0.5 * noise(vec2(x * 0.9 + 2.0 + s, 7.0 - t * 0.6));
  float body = smoothstep(0.15, 0.6, sheet) * (0.5 + 0.5 * fold);
  float reach = tall * (0.45 + 0.75 * high) * (0.8 + 0.2 * fold) * (1.0 + (0.55 * ray - 0.27) * u_param.y);
  float fall = clamp(1.0 - up / max(reach, 0.05), 0.0, 1.0);
  fall = fall * sqrt(fall);
  return body * fall * (1.0 + (0.8 * ray - 0.4) * u_param.y * smoothstep(0.0, 0.25, up));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.05;
  float up = 1.0 - uv.y;
  float s = u_seed * 9.1;
  float lean = (0.05 + 0.25 * u_param.z) * (0.25 + up);
  float tall = 0.45 + 0.85 * u_param.x;
  float x1 = p.x + lean * noise(vec2(p.x * 0.8 + s, up * 0.6 - t));
  float x2 = p.x * 0.8 + lean * noise(vec2(p.x * 0.7 + s + 4.0, up * 0.5 + t + 2.0));
  float front = auroraSheet(x1, mix(p.x, x1, 0.25), up, t, s, tall);
  float behind = auroraSheet(x2 + 3.3, mix(p.x * 0.8, x2, 0.25) + 3.3, up, -t * 0.7, s + 11.0, tall * 1.25);
  float glow = 1.15 * front + 0.6 * behind * (1.0 - 0.6 * front) + 0.1 * smoothstep(0.4, 0.0, up);
  return vec4(ramp(0.95 * (1.0 - exp(-1.5 * glow))), 1.0);
}`,
};
