/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * The net of light on the floor of clear shallow water: fine bright lines that
 * gather, split and slide. A tap sends a ring through it and the pointer bends
 * it like a lens. For a hero, a calm section band or an empty state.
 */
export const caustics: ShaderDefinition<"scale" | "focus" | "depth"> = {
  name: "caustics",
  kind: "field",
  resolution: 1.5,
  uses: ["noise", "ramp"],
  params: {
    scale: { default: 0.5, min: 0, max: 1 },
    focus: { default: 0.6, min: 0, max: 1 },
    depth: { default: 0.5, min: 0, max: 1 },
  },
  still: 8,
  grain: 0.05,
  input: ["pointer", "taps"],
  source: `
vec3 causticsRing(vec3 curve, vec2 p, vec3 tap) {
  vec2 d = p - (tap.xy - 0.5) * u_size / min(u_size.x, u_size.y);
  float len = max(length(d), 0.001);
  float age = max(tap.z, 0.0);
  float off = len - 0.42 * age - 0.03;
  float live = step(0.0, tap.z) * smoothstep(0.0, 0.12, age) * smoothstep(2.7, 0.7, age);
  float c = 0.8 * live * sin(off * 20.0) * exp(-off * off / 0.02) / (1.0 + 2.0 * len);
  vec2 dir = d / len;
  return curve + c * vec3(dir.x * dir.x, dir.x * dir.y, dir.y * dir.y);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.12;
  vec2 v = p * (2.6 + 4.4 * u_param.x) + vec2(u_seed * 5.3, u_seed * 2.9);
  vec2 q = v + 0.45 * vec2(noise(v * 0.45 + vec2(0.0, 0.2 * t)), noise(v * 0.45 + vec2(6.1, 2.3 - 0.2 * t)));
  // The water surface as a sum of waves. Its curvature is known exactly, so the
  // light it gathers on the floor needs no neighbors: one over the area it is squeezed into.
  float f = 0.7 + 1.0 * u_param.y;
  // First the place on the surface whose light lands here, in three damped steps.
  vec2 at = q;
  for (int j = 0; j < 3; j++) {
    vec2 slope = vec2(0.0);
    for (int i = 0; i < 7; i++) {
      float n = float(i);
      float a = n * 2.39996 + u_seed * 4.0;
      vec2 dir = vec2(cos(a), sin(a));
      float k = 1.7 + 0.95 * n;
      slope += dir * (0.42 / k) * cos(dot(dir, at) * k + t * (0.8 + 0.45 * sqrt(k)) + n * 1.7);
    }
    at = mix(at, q - f * slope, 0.7);
  }
  vec3 curve = vec3(0.0);
  float slow = 0.0;
  for (int i = 0; i < 7; i++) {
    float n = float(i);
    float a = n * 2.39996 + u_seed * 4.0;
    vec2 dir = vec2(cos(a), sin(a));
    float k = 1.7 + 0.95 * n;
    float s = sin(dot(dir, at) * k + t * (0.8 + 0.45 * sqrt(k)) + n * 1.7);
    curve += 0.42 * s * vec3(dir.x * dir.x, dir.x * dir.y, dir.y * dir.y);
    slow += s * step(n, 2.5);
  }
  vec2 hand = (u_pointer.xy - 0.5) * u_size / min(u_size.x, u_size.y);
  vec2 d = (p - hand) / 0.3;
  float lens = u_pointer.z * (0.22 + 0.2 * u_hold) * exp(-dot(d, d)) * (1.0 - 1.2 * dot(d, d));
  curve.xz += lens;
  curve = causticsRing(curve, p, u_tap1);
  curve = causticsRing(curve, p, u_tap2);
  curve = causticsRing(curve, p, u_tap3);
  curve = causticsRing(curve, p, u_tap4);

  float det = (1.0 - f * curve.x) * (1.0 - f * curve.z) - f * f * curve.y * curve.y;
  float light = 1.0 / (abs(det) + 0.13);
  float line = 1.0 - exp(-0.2 * light);
  float glow = 1.0 - exp(-0.05 * light);
  // Deeper water is a little darker and stronger in color; light pools drift over it.
  float pool = 0.5 + 0.16 * slow;
  float base = mix(0.34, 0.7, u_param.z) + 0.16 * (pool - 0.5) + 0.1 * (uv.y - 0.5);
  float x = mix(base - 0.5 * line * base - 0.12 * glow, base * 0.72 + 0.55 * line + 0.2 * glow, u_dark);
  vec3 c = ramp(x);
  c.x += mix(0.07, 0.1, u_dark) * line * line + 0.03 * glow;
  c.yz *= 1.0 - 0.35 * line * line;
  return vec4(c, 1.0);
}`,
};
