/* Generated from packages/shaders-core/src. Do not edit. */
import { fluid } from "../matter/fluid";
import type { ShaderDefinition } from "../types";

/**
 * Marbled ink: thin layers of color floating on a pale bath, as on marbled
 * paper. The bath is a real liquid: a drag carries the ink along and leaves
 * whirls that keep turning, a press pushes it aside like a drop that falls in,
 * and it settles when the finger is gone. For a hero, an empty state, a large
 * card or a cover image.
 */
export const stir: ShaderDefinition<"ink" | "layers"> = {
  name: "stir",
  kind: "field",
  resolution: 1.25,
  uses: ["noise", "rotate", "ramp"],
  params: {
    ink: { default: 0.55, min: 0, max: 1 },
    layers: { default: 0.35, min: 0, max: 1 },
  },
  still: 14,
  grain: 0.06,
  input: ["pointer"],
  sim: fluid({ reach: 30, depth: 260, speed: 0, tension: 9, fade: 1.4, thick: 0, level: 0.2 }),
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.02;
  vec3 flow = sim(uv);
  vec2 q = p + rotate(flow.xy, -u_angle) / (u_scale * min(u_size.x, u_size.y));

  vec2 v = q * 0.9 + vec2(u_seed * 4.3, u_seed * 7.9);
  vec2 w1 = vec2(noise(v * 0.9 + vec2(t, 1.7)), noise(v * 0.9 + vec2(5.2, -t)));
  vec2 w2 = vec2(noise(v * 1.6 + 1.5 * w1 + vec2(1.7 - t, 9.2)), noise(v * 1.6 + 1.5 * w1 + vec2(8.3, 2.8 + t)));
  float n = noise(v * 0.8 + 1.1 * w2);
  // Where the ink lies, and the thin layers inside it that follow its level lines.
  float body = smoothstep(0.35 - 0.7 * u_param.x, 0.75 - 0.7 * u_param.x, 0.5 + 0.6 * n + 0.15 * w1.x);
  float line = 0.5 + 0.5 * cos(6.2831853 * (2.0 + 5.0 * u_param.y) * n + 2.0 * w2.x);
  line = line * line * (3.0 - 2.0 * line);
  float deep = 0.5 + 0.5 * noise(v * 0.5 + 0.6 * w1 + vec2(3.3, 6.1));
  float x = body * (0.22 + 0.5 * deep + 0.34 * (line - 0.5) * (0.4 + 0.6 * u_param.y));
  x += 0.07 * (1.0 - body) * line * u_param.y;
  return vec4(ramp(0.06 + 0.08 * (uv.y - 0.5) + x), 1.0);
}`,
};
