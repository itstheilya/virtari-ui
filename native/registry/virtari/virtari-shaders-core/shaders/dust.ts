/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Out-of-focus motes floating at several depths: a few large and faint, many
 * small and clear. Very calm and transparent between them: for behind a
 * heading or over an image.
 */
export const dust: ShaderDefinition<"amount" | "size" | "blur"> = {
  name: "dust",
  kind: "detail",
  uses: ["hash", "ramp"],
  params: {
    amount: { default: 0.5, min: 0, max: 1 },
    size: { default: 0.5, min: 0, max: 1 },
    blur: { default: 0.6, min: 0, max: 1 },
  },
  still: 5,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float unit = min(u_size.x, u_size.y);
  vec3 col = vec3(0.0);
  float cover = 0.0;
  // From the far, large and blurred ones to the near, small and sharp ones.
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    float depth = n / 4.0;
    float most = mix(0.15, 0.016, sqrt(depth)) * unit * (0.5 + u_param.y);
    float cell = most * mix(3.2, 9.0, depth);
    float k = n * 17.3 + u_seed * 31.0;
    vec2 drift = vec2(0.6 + 0.5 * n, -(1.6 + 0.9 * n)) * t * 1.1 + vec2(0.3 * cell * sin(t * 0.07 + n), 0.0);
    vec2 at = (px + drift) / cell + k;
    vec2 id = floor(at);
    float pick = hash(id + 0.5);
    float r = most * (0.3 + 0.7 * hash(id * 1.9 + 4.0) * hash(id * 1.9 + 4.0));
    float room = 0.5 - r / cell - 0.02;
    vec2 mid = 0.5 + room * (2.0 * vec2(hash(id * 2.7 + 1.0), hash(id * 3.3 + 6.0)) - 1.0);
    mid = 0.5 + 0.8 * (mid - 0.5) + 0.2 * room * vec2(sin(t * 0.11 + pick * 30.0), cos(t * 0.09 + pick * 50.0));
    float d = length(at - id - mid) * cell;
    float soft = max(one, r * mix(0.42, 0.24, depth) * (0.3 + u_param.z));
    float disc = smoothstep(r + 0.5 * soft, r - soft, d);
    // A lens leaves a slightly brighter edge on a blurred point.
    float ring = 1.0 + 0.3 * smoothstep(r - 1.6 * soft, r - 0.4 * soft, d) * (1.0 - depth);
    float breath = 0.75 + 0.25 * sin(t * 0.16 + pick * 60.0);
    float seen = step(1.0 - 0.2 - 0.45 * u_param.x, pick);
    float a = seen * disc * ring * breath * mix(mix(0.2, 0.3, u_dark), 0.6, depth * depth) * (0.6 + 0.4 * hash(id * 4.1 + 2.0));
    vec3 c = ramp(mix(mix(0.5, 0.72, u_dark), 1.0, hash(id * 5.3 + 9.0)));
    col = col * (1.0 - a) + c * a;
    cover = cover * (1.0 - a) + a;
  }
  return vec4(col / max(cover, 0.0001), cover);
}`,
};
