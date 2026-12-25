/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Soft light that flows around the inside edge of a rounded box and leaves the
 * middle clear. For one highlighted card or an AI prompt field: set radius to
 * the radius of the box.
 */
export const halo: ShaderDefinition<"radius" | "width" | "flow" | "line"> = {
  name: "halo",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    radius: { default: 16, min: 0, max: 64 },
    width: { default: 28, min: 4, max: 160 },
    flow: { default: 0.7, min: 0, max: 1 },
    line: { default: 0.5, min: 0, max: 1 },
  },
  still: 5,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  vec2 q = (uv - 0.5) * u_size;
  vec2 ext = 0.5 * u_size;
  float r = min(u_param.x, min(ext.x, ext.y));
  vec2 b = abs(q) - ext + r;
  float d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - r;
  float inside = -d;

  // A place on the rim that turns with time, as a point on a circle, so the flow has no seam.
  vec2 dir = normalize(q / ext + vec2(0.0001, 0.0));
  t *= 0.12;
  float turn = t * 1.3;
  vec2 around = vec2(dir.x * cos(turn) - dir.y * sin(turn), dir.x * sin(turn) + dir.y * cos(turn));
  float a = noise(around * 0.95 + vec2(u_seed * 3.3, t));
  float b2 = noise(around * 1.7 + vec2(5.0 - t, u_seed * 1.7));
  float power = mix(0.75, clamp(0.55 + 0.75 * a + 0.25 * b2, 0.0, 1.3), u_param.z);

  float width = u_param.y * (0.55 + 0.45 * power);
  float fall = clamp(1.0 - inside / width, 0.0, 1.0);
  float glow = fall * fall * fall * power;
  float thread = exp(-inside / (1.0 + one)) * u_param.w * (0.4 + 0.6 * power);
  float alpha = clamp(0.8 * glow + thread, 0.0, 1.0) * smoothstep(-one, one, inside);
  vec3 c = ramp(0.66 + 0.2 * b2 + 0.14 * a + 0.14 * fall);
  return vec4(c, alpha);
}`,
};
