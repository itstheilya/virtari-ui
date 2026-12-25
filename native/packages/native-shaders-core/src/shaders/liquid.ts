/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Thick glossy liquid: large masses that merge and separate, lit from the top start
 * corner with a soft highlight and a rim. For a hero, an empty state or a large card.
 */
export const liquid: ShaderDefinition<"amount" | "gloss" | "depth"> = {
  name: "liquid",
  kind: "field",
  resolution: 1.25,
  uses: ["noise", "ramp"],
  params: {
    amount: { default: 0.5, min: 0, max: 1 },
    gloss: { default: 0.6, min: 0, max: 1 },
    depth: { default: 0.6, min: 0, max: 1 },
  },
  still: 12,
  grain: 0.1,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.05;
  vec2 box = u_size / min(u_size.x, u_size.y);
  vec2 q = p + 0.08 * vec2(noise(p * 1.1 + vec2(u_seed * 3.1, t)), noise(p * 1.1 + vec2(7.7 - t, u_seed * 5.3)));
  float f = 0.0;
  float shadow = 0.0;
  float tone = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < 7; i++) {
    float n = float(i);
    vec2 home = fract(vec2(0.31, 0.67) + (n + u_seed * 3.0) * vec2(0.7549, 0.5698)) - 0.5;
    float a = n * 2.4 + u_seed * 6.0;
    vec2 c = (home * 1.05 + 0.17 * vec2(sin(t * (0.9 + 0.13 * n) + a), cos(t * (0.7 + 0.11 * n) + a * 1.7))) * box;
    float r = (0.16 + 0.11 * fract(n * 0.618 + 0.2)) * (0.75 + 0.5 * u_param.x) * sqrt(sqrt(max(box.x, box.y)));
    vec2 d = q - c;
    float w = exp(-dot(d, d) / (r * r));
    f += w;
    tone += w * fract(n * 0.382 + 0.15);
    g -= 2.0 * d / r * w;
    d -= vec2(0.03, 0.07);
    shadow += exp(-dot(d, d) / (r * r * 1.5));
  }
  tone /= max(f, 0.001);
  float k = 1.0 - exp(-max(f - 0.5, 0.0) / 0.75);
  float body = smoothstep(0.0, 0.045, k);
  vec3 n3 = normalize(vec3(-g * (1.0 - k) * (0.5 + 1.3 * u_param.z), 1.0));
  vec3 light = normalize(vec3(-0.45, -0.6, 0.8));
  float lit = dot(n3, light) - light.z;
  vec3 mid = normalize(light + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n3, mid), 0.0);
  float spec = 0.55 * pow(facing, 14.0) + 0.6 * pow(facing, 90.0);
  float rim = pow(1.0 - n3.z, 3.0) * smoothstep(-0.2, 0.5, -lit);
  float way = 2.0 * u_dark - 1.0;
  vec3 back = ramp(0.08 + 0.08 * (uv.y - 0.5) + 0.26 * smoothstep(0.2, 1.2, shadow));
  vec3 c = ramp(0.6 + 0.3 * (tone - 0.5) + way * (0.3 * lit + 0.08 * (k - 0.6)));
  float shine = clamp(u_param.y * (spec + 0.3 * rim), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.96), shine);
  c.yz *= 1.0 - 0.5 * shine;
  return vec4(mix(back, c, body), 1.0);
}`,
};
