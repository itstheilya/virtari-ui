/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Thin topographic lines that flow slowly, with every fourth line a little
 * stronger. Transparent between the lines: a texture behind a heading, a map
 * or data section, or an empty state.
 */
export const contour: ShaderDefinition<"lines" | "width" | "relief"> = {
  name: "contour",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    lines: { default: 9, min: 3, max: 24 },
    width: { default: 1, min: 0.5, max: 3 },
    relief: { default: 0.5, min: 0, max: 1 },
  },
  still: 14,
  source: `
float contourLand(vec2 v, float t) {
  float h = noise(v + vec2(0.0, t));
  h += (0.25 + 0.4 * u_param.z) * noise(v * 2.1 + vec2(7.3 - t, 2.9 + 0.5 * t));
  return h;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float unit = 1.0 / min(u_size.x, u_size.y);
  vec2 v = px * unit * 1.1 + vec2(u_seed * 4.3, u_seed * 8.7);
  float span = 0.75;
  t *= 0.035;
  float h = contourLand(v, t) * u_param.x;
  float hx = contourLand(v + vec2(span * unit * 1.1, 0.0), t) * u_param.x;
  float hy = contourLand(v + vec2(0.0, span * unit * 1.1), t) * u_param.x;
  // Levels per CSS pixel, so a distance to the nearest line in pixels.
  float slope = max(length(vec2(hx - h, hy - h)) / span, 0.0008);
  float level = floor(h + 0.5);
  float d = abs(h - level) / slope;
  float fourth = level / 4.0;
  float major = 1.0 - step(0.01, abs(fourth - floor(fourth + 0.5)));
  float ext = 0.5 * u_param.y * (1.0 + 0.6 * major);
  float cover = smoothstep(ext + one, ext - one, d);
  // A line thinner than a pixel is drawn fainter instead.
  cover *= min(1.0, (2.0 * ext) / one + 0.25);
  float height = clamp(0.5 + h / (2.2 * u_param.x), 0.0, 1.0);
  vec3 c = ramp(0.45 + 0.5 * height);
  return vec4(c, cover * (0.46 + 0.36 * major + 0.18 * height));
}`,
};
