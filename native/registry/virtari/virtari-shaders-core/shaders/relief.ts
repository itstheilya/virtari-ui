/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A soft embossed surface of rounded ripples, like raked sand or pressed
 * paper, where the finger is the lamp: the light and the long soft shadows
 * move with it. Without a finger the lamp drifts slowly by itself. For a hero,
 * an empty state, a large card or the back of a media area.
 */
export const relief: ShaderDefinition<"depth" | "ripples" | "lamp"> = {
  name: "relief",
  kind: "field",
  resolution: 1,
  uses: ["noise", "rotate", "ramp"],
  params: {
    depth: { default: 0.6, min: 0, max: 1 },
    ripples: { default: 3, min: 1, max: 8 },
    lamp: { default: 0.45, min: 0, max: 1 },
  },
  still: 10,
  grain: 0.08,
  input: ["pointer"],
  source: `
// Rounded ridges that follow the level lines of one slow noise. 0 to 1.
float reliefHeight(vec2 q) {
  float n = noise(q * 1.1 + vec2(u_seed * 3.1 + 1.7, u_seed * 5.7 + 0.4));
  float s = sin(3.1415927 * u_param.y * n);
  return sqrt(s * s + 0.03) - 0.17;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  vec2 box = u_size / min(u_size.x, u_size.y);
  float deep = 0.015 + 0.05 * u_param.x;
  float e = 0.006;
  float h0 = reliefHeight(p);
  vec2 g = vec2(reliefHeight(p + vec2(e, 0.0)) - h0, reliefHeight(p + vec2(0.0, e)) - h0) / e;
  vec3 n = normalize(vec3(-g * deep, 1.0));

  // The lamp drifts through the upper start part of the box until a finger takes it.
  t *= 0.07;
  vec2 drift = box * vec2(-0.2 + 0.24 * sin(t), -0.24 + 0.14 * cos(0.8 * t + 1.0));
  vec2 hand = rotate((u_pointer.xy - 0.5) * u_size, -u_angle) / (u_scale * min(u_size.x, u_size.y));
  float held = clamp(u_pointer.z, 0.0, 1.0);
  vec2 lamp = mix(drift, hand, held);
  float hold = clamp(u_hold, -0.4, 1.4);
  // A pressed lamp comes down to the surface: longer shadows.
  float high = mix(0.07, 0.4, u_param.z) * (1.0 - 0.3 * hold * held);

  vec2 to = lamp - p;
  float far = length(to);
  vec2 dir = to / max(far, 0.0001);
  vec3 ray = normalize(vec3(to, high));
  // Close to the lamp the light comes from above, so the place under it is evenly lit.
  float diffuse = clamp(dot(n, ray) / max(ray.z, 0.25), 0.0, 1.6);

  // Soft shadow: walk towards the lamp and see how far the surface rises above the ray.
  float reach = min(far, 0.5);
  float slope = high / max(far, 0.05);
  float block = 0.0;
  for (int i = 1; i <= 6; i++) {
    float s = reach * float(i) / 6.5;
    float over = deep * (reliefHeight(p + dir * s) - h0) - slope * s;
    block = max(block, over / (0.012 + 0.35 * s * slope + 0.02 * s));
  }
  float shadow = 1.0 - smoothstep(0.0, 1.0, block);
  float fall = 1.0 / (1.0 + 2.2 * far * far);
  float light = clamp(0.9 * diffuse * mix(0.3, 1.0, shadow) * fall, 0.0, 1.1);
  // Hollows are a little darker by themselves.
  light *= 0.86 + 0.14 * h0;

  vec3 c = ramp(mix(0.62 - 0.48 * light, 0.12 + 0.62 * light, u_dark));
  vec3 mid = normalize(ray + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, mid), 0.0), 40.0) * shadow * fall;
  c.x += mix(0.03, 0.1, u_dark) * spec;
  return vec4(c, 1.0);
}`,
};
