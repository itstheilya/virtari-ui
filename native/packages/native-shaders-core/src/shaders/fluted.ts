/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A soft moving gradient seen through vertical reeded glass: each rib bends
 * the color behind it and carries a thin light. For a hero band, a media
 * placeholder or the back of a feature card.
 */
export const fluted: ShaderDefinition<"ribs" | "refraction" | "light"> = {
  name: "fluted",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    ribs: { default: 26, min: 8, max: 96 },
    refraction: { default: 0.6, min: 0, max: 1 },
    light: { default: 0.5, min: 0, max: 1 },
  },
  still: 10,
  grain: 0.1,
  source: `
float flutedField(vec2 v, float t) {
  vec2 w = vec2(noise(v + vec2(0.0, t)), noise(v + vec2(5.2, 1.3 - t)));
  return noise(v * 0.9 + w * 0.4 + vec2(t * 0.6, 3.1));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float width = u_param.x;
  float cell = px.x / width;
  float s = 2.0 * (cell - floor(cell)) - 1.0;
  float edge = 1.0 - abs(s);
  float seam = smoothstep(0.0, 4.0 * one / width + 0.04, edge);

  // Each rib shows a squeezed, wider piece of what is behind it.
  float bend = s * seam * width * (0.5 + 2.6 * u_param.y);
  vec2 at = vec2(px.x + bend, px.y) / min(u_size.x, u_size.y);
  at = at * vec2(1.25, 0.42) + vec2(u_seed * 5.3, u_seed * 2.9);
  float h = flutedField(at, t * 0.035);
  vec3 c = ramp(0.5 + 0.8 * h + 0.16 * (uv.y - 0.5));

  // The glass itself: light on the side that faces the lamp, a thin bright line, a soft dark seam.
  float miss = (s + 0.6) * width / max(1.5 * one + 0.6, 0.06 * width);
  float line = exp(-miss * miss);
  float side = -s * (1.0 - s * s);
  c.x += u_param.z * (0.11 * line + 0.05 * side - 0.07 * (1.0 - seam));
  return vec4(c, 1.0);
}`,
};
