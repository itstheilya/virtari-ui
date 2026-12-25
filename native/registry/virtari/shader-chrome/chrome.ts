/* Generated from packages/shaders-core/src. Do not edit. */
import { water } from "../matter/water";
import type { ShaderDefinition } from "../types";

/**
 * Polished liquid metal: a slow, heavy surface that mirrors a studio, with a
 * broad soft lamp, a thin strip light and a dark horizon, tinted by the
 * palette. A finger sends slow waves through it. For a hero, a product band or a large
 * feature card; too strong for behind text.
 */
export const chrome: ShaderDefinition<"folds" | "relief" | "tint"> = {
  name: "chrome",
  kind: "field",
  resolution: 1,
  uses: ["rotate", "ramp"],
  params: {
    folds: { default: 0.5, min: 0, max: 1 },
    relief: { default: 0.55, min: 0, max: 1 },
    tint: { default: 0.7, min: 0, max: 1 },
  },
  still: 38,
  grain: 0.06,
  input: ["pointer"],
  // Heavier than water: slow broad waves that die down soon.
  sim: water({ reach: 58, depth: 46, speed: 190, tension: 0.4, fade: 0.9, thick: 900, level: 0.4 }),
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.04;
  float k0 = u_seed * 5.0;
  vec2 v = p * (1.3 + 1.8 * u_param.x) + vec2(u_seed * 6.1, u_seed * 3.3);
  // Waves instead of noise: the mirror shows every crease of a noise grid.
  v += 0.75 * vec2(sin(v.y * 0.83 + t + k0), sin(v.x * 0.71 - 0.8 * t + 2.0 + k0));
  v += 0.4 * vec2(sin(v.y * 1.57 - 0.7 * t + 4.0), sin(v.x * 1.39 + 0.6 * t + 1.0));
  v += 0.16 * vec2(sin(v.y * 3.1 + 0.5 * t + 2.0), sin(v.x * 2.9 - 0.4 * t + 5.0));
  vec2 g = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float a = n * 2.39996 + k0;
    vec2 dir = vec2(cos(a), sin(a));
    float k = 1.1 + 0.62 * n;
    g += dir * cos(dot(dir, v) * k + t * (0.5 + 0.2 * n) + n * 2.3) / (1.0 + 0.25 * n);
  }
  g *= 0.8;

  // The metal is heavy and thick: a finger sends slow waves through it.
  g += 1.7 * rotate(sim(uv).yz, -u_angle);

  vec3 n = normalize(vec3(-g * (0.4 + 1.3 * u_param.y), 1.0));
  vec3 r = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  float up = -r.y + 0.3 * r.x + 0.22;
  // The studio, as chrome shows it: a ceiling that is brightest at the horizon,
  // a dark line under it, a floor that lightens downwards, and one long soft lamp.
  float sky = 0.24 + 0.76 * smoothstep(1.1, 0.0, up);
  float ground = 0.05 + 0.6 * smoothstep(-0.06, -0.95, up);
  float env = mix(ground, sky, smoothstep(-0.09, 0.09, up));
  float lamp = smoothstep(0.2, 0.04, abs(up - 0.62 - 0.15 * r.x)) * smoothstep(-0.9, 0.3, r.x);
  env = clamp(env + 0.32 * lamp, 0.0, 1.0);

  float x = mix(0.95 - 0.86 * env, 0.07 + 0.9 * env, u_dark);
  vec3 c = ramp(x);
  c.yz *= 0.3 + 0.7 * u_param.z;
  float edge = pow(1.0 - n.z, 2.0);
  c.x += mix(0.04, 0.1, u_dark) * lamp + 0.06 * edge * u_dark;
  c.yz *= 1.0 - 0.5 * lamp;
  return vec4(c, 1.0);
}`,
};
