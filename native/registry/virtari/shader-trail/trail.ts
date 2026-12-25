/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Glossy liquid that follows the finger: a chain of drops that merge into one
 * body, stretch out when the finger is fast and gather into a single drop when
 * it stops. Transparent, and empty when nothing touches it. A layer over a
 * card, a canvas, a media area or a whole section, to make touch visible.
 */
export const trail: ShaderDefinition<"size" | "gloss" | "tail"> = {
  name: "trail",
  kind: "detail",
  uses: ["rotate", "ramp"],
  params: {
    size: { default: 22, min: 8, max: 64 },
    gloss: { default: 0.7, min: 0, max: 1 },
    tail: { default: 0.6, min: 0, max: 1 },
  },
  still: 0,
  input: ["trail", "pointer"],
  source: `
vec2 trailAt(vec2 place) {
  return rotate((place - 0.5) * u_size, -u_angle) / u_scale;
}
// Distance to one drop, joined to the body so far by a neck as wide as the smaller of the two allows.
float trailJoin(float body, vec2 q, vec3 point, float r, float n) {
  float z = smoothstep(0.2, 0.95, point.z);
  r *= z;
  // The chain is drawn longer than it is, so that a slow finger also leaves a tail.
  vec2 head = trailAt(u_pointer.xy);
  vec2 back = (1.0 + 1.2 * u_param.z) * (trailAt(point.xy) - head);
  // No drop falls further behind than the body can still reach.
  back *= min(1.0, 1.45 * u_param.x * n / max(length(back), 0.001));
  float d = length(q - head - back) - r;
  float k = max(2.0 * r + 0.45 * u_param.x * z, 0.001);
  float h = max(k - abs(body - d), 0.0) / k;
  return min(body, d) - 0.25 * h * h * k;
}
float trailBody(vec2 q) {
  float size = u_param.x;
  float lean = 1.0 - u_param.z;
  float hold = clamp(u_hold, -0.4, 1.4);
  float here = clamp(u_pointer.z, 0.0, 1.0);
  float d = length(q - trailAt(u_pointer.xy)) - size * here * here * (3.0 - 2.0 * here) * (1.0 + 0.22 * hold);
  d = trailJoin(d, q, u_trail1, size * mix(0.9, 0.86, lean), 1.0);
  d = trailJoin(d, q, u_trail2, size * mix(0.94, 0.7, lean), 2.0);
  d = trailJoin(d, q, u_trail3, size * mix(0.72, 0.56, lean), 3.0);
  d = trailJoin(d, q, u_trail4, size * mix(0.8, 0.42, lean), 4.0);
  d = trailJoin(d, q, u_trail5, size * mix(0.56, 0.3, lean), 5.0);
  d = trailJoin(d, q, u_trail6, size * mix(0.62, 0.2, lean), 6.0);
  return d;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float size = u_param.x;
  float d = trailBody(px);
  float cover = smoothstep(one, -one, d);
  // A soft colored shadow below, as under gel.
  float under = trailBody(px - vec2(0.08, 0.2) * size);
  float shadow = smoothstep(0.7 * size, -0.5 * size, under);
  shadow = 0.3 * shadow * shadow * u_pointer.z;

  float e = 0.3 * size;
  vec2 g = vec2(trailBody(px + vec2(e, 0.0)) - trailBody(px - vec2(e, 0.0)), trailBody(px + vec2(0.0, e)) - trailBody(px - vec2(0.0, e))) / (2.0 * e);
  // Along the spine, where drops meet, the slope is weak and turns quickly. It stays weak there, or the gloss would break into specks.
  g /= max(length(g), 0.75);
  float depth = clamp(-d / (0.85 * size), 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - depth) * (1.0 - depth), 0.0));
  vec3 n = normalize(vec3(g * (1.0 - depth), z + 0.02));
  vec3 light = normalize(vec3(-0.42, -0.62, 0.66));
  float lit = dot(n, light) - light.z;
  vec3 mid = normalize(light + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mid), 0.0);
  float way = 2.0 * u_dark - 1.0;

  // Deeper color towards the tail.
  float far = clamp(length(px - trailAt(u_pointer.xy)) / (5.0 * size), 0.0, 1.0);
  vec3 c = ramp(0.74 - 0.22 * far + way * 0.22 * lit);
  // Light that went through the drop gathers on the side away from the lamp.
  float away = max(dot(g, -normalize(light.xy)), 0.0);
  float inner = smoothstep(0.15, 1.0, away * (1.0 - depth)) * smoothstep(0.0, 0.25, depth);
  c.x += 0.14 * inner;
  c.yz *= 1.0 + 0.4 * inner;
  float spec = 0.45 * pow(facing, 12.0) + 0.6 * smoothstep(0.965, 0.992, facing) * smoothstep(0.25, 0.6, depth);
  float rim = pow(1.0 - z, 3.0) * max(dot(g, normalize(light.xy)), 0.0);
  float shine = clamp(u_param.y * (spec + 0.35 * rim), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.975), shine);
  c.yz *= 1.0 - 0.6 * shine;

  vec3 shade3 = ramp(0.62);
  float there = smoothstep(0.08, 0.3, u_pointer.z);
  return vec4(mix(shade3, c, cover), there * (cover + (1.0 - cover) * shadow));
}`,
};
