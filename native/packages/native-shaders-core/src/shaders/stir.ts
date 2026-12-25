/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Marbled ink: thin layers of color floating on a pale bath, as on marbled
 * paper. A drag carries the ink along and curls it on both sides of the path,
 * a press twists it, and it settles back when the finger is gone. For a hero,
 * an empty state, a large card or a cover image.
 */
export const stir: ShaderDefinition<"ink" | "layers" | "swirl"> = {
  name: "stir",
  kind: "field",
  resolution: 1,
  uses: ["noise", "rotate", "ramp"],
  params: {
    ink: { default: 0.55, min: 0, max: 1 },
    layers: { default: 0.35, min: 0, max: 1 },
    swirl: { default: 0.6, min: 0, max: 1 },
  },
  still: 14,
  grain: 0.08,
  input: ["trail", "pointer"],
  source: `
vec2 stirAt(vec2 place) {
  return rotate((place - 0.5) * u_size, -u_angle) / (u_scale * min(u_size.x, u_size.y));
}
// The ink at q came from further back along the way the finger moved from 'b' to 'a',
// and it has curled away from the path, one way on each side of it.
vec2 stirBend(vec2 q, vec3 a3, vec3 b3) {
  vec2 a = stirAt(a3.xy);
  vec2 m = a - stirAt(b3.xy);
  float len = length(m);
  vec2 dir = m / max(len, 0.0001);
  vec2 d = q - a;
  float w = clamp(a3.z, 0.0, 1.0) * exp(-dot(d, d) / 0.05);
  float side = clamp((dir.x * d.y - dir.y * d.x) / 0.12, -1.0, 1.0);
  float amount = u_param.z * min(len, 0.2);
  return a + rotate(d, -14.0 * amount * w * side) - 2.4 * amount * dir * w;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.02;
  vec2 q = p;
  q = stirBend(q, u_pointer, u_trail1);
  q = stirBend(q, u_trail1, u_trail2);
  q = stirBend(q, u_trail2, u_trail3);
  q = stirBend(q, u_trail3, u_trail4);
  q = stirBend(q, u_trail4, u_trail5);
  q = stirBend(q, u_trail5, u_trail6);
  // A press twists the ink around the finger.
  vec2 hand = stirAt(u_pointer.xy);
  vec2 d = q - hand;
  float hold = clamp(u_hold, -0.4, 1.4);
  q = hand + rotate(d, 1.5 * u_param.z * hold * clamp(u_pointer.z, 0.0, 1.0) * exp(-dot(d, d) / 0.035));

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
