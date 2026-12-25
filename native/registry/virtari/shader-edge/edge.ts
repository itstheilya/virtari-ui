/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * The liquid bulge at one edge of a box: for scrolling past the end of a list,
 * and for a sheet or a drawer that starts to open. Drive pull from the distance
 * of the overscroll or the drag, and at from the place of the finger along that
 * edge. side: 0 top, 1 bottom, 2 start, 3 end. thickness is how far the bulge
 * reaches into the box at full pull, in CSS pixels. Lay it over the scroll area;
 * nothing is drawn at pull 0.
 */
export const edge: ShaderDefinition<"side" | "pull" | "at" | "thickness"> = {
  name: "edge",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    side: { default: 0, min: 0, max: 3 },
    pull: { default: 0.7, min: 0, max: 1 },
    at: { default: 0.5, min: 0, max: 1 },
    thickness: { default: 56, min: 8, max: 240 },
  },
  still: 3,
  source: `
float edgeBell(float x) {
  return exp(-x * x);
}
float edgeHeight(float a, float along, float t) {
  float pull = u_param.y;
  float reach = u_param.w;
  float wide = max(0.3 * along, 1.6 * reach);
  float off = (a - u_param.z * along) / wide;
  float v = 2.0 * a / along - 1.0;
  // A low swell over the whole edge that sinks at its two ends, and a hump where it is held.
  float swell = 0.3 * (1.0 - v * v * v * v);
  float hump = 0.7 * exp(-off * off);
  float wave = 0.05 * noise(vec2(a / wide * 1.6 + u_seed * 3.0, 0.3 * t)) * (1.0 - v * v);
  return reach * pull * (swell + hump + wave) - 2.0 * (1.0 - smoothstep(0.0, 0.03, pull));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float side = u_param.x;
  float upright = step(1.5, side);
  float last = step(0.5, side) * (1.0 - step(1.5, side)) + step(2.5, side);
  vec2 q = uv * u_size;
  float span = mix(u_size.y, u_size.x, upright);
  float along = mix(u_size.x, u_size.y, upright);
  float e0 = mix(q.y, q.x, upright);
  float from = mix(e0, span - e0, last);
  float a = mix(q.x, q.y, upright);
  vec2 inward = mix(vec2(0.0, 1.0), vec2(1.0, 0.0), upright) * (1.0 - 2.0 * last);
  vec2 axis = mix(vec2(1.0, 0.0), vec2(0.0, 1.0), upright);

  float high = edgeHeight(a, along, t);
  float slope = 0.5 * (edgeHeight(a + 1.0, along, t) - edgeHeight(a - 1.0, along, t));
  float len = sqrt(1.0 + slope * slope);
  float sd = (from - high) / len;
  vec2 dir = (inward - slope * axis) / len;
  float cover = smoothstep(one, -one, sd);

  float depth = 0.4 * u_param.w * (0.35 + 0.65 * u_param.y) + 1.0;
  float e = clamp(-sd / depth, 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = vec3(dir * (1.0 - e), z);
  vec3 lamp = vec3(-0.42, -0.62, 0.66);
  float lit = dot(n, lamp) - lamp.z;
  float way = 2.0 * u_dark - 1.0;
  // Brighter towards the lip, deeper at the edge it grows from.
  float back = clamp(from / max(high, 1.0), 0.0, 1.0);
  back = back * back * (3.0 - 2.0 * back);
  float flow = noise(vec2(a / depth * 0.35 + 0.2 * t, from / depth * 0.5 + u_seed));
  vec3 c = ramp(0.66 + way * (0.2 * back - 0.1 + 0.14 * lit) + 0.04 * flow + 0.06 * (1.0 - z));
  float inner = (1.0 - e) * smoothstep(0.0, 0.3, e);
  c.x += 0.1 * inner;
  c.yz *= 1.0 + 0.3 * inner;
  float line = edgeBell((-sd - 0.22 * depth) / (0.1 * depth + 0.5)) * (0.45 + 0.55 * max(dot(dir, normalize(lamp.xy)), 0.0));
  vec3 mid = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float shine = clamp(0.6 * line + 0.35 * pow(max(dot(n, mid), 0.0), 40.0), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.97), shine);
  c.yz *= 1.0 - 0.55 * shine;

  float fall = clamp(1.0 - sd / (0.9 * depth + 4.0), 0.0, 1.0);
  float shadow = mix(0.16, 0.28, u_dark) * fall * fall * fall * smoothstep(0.0, 0.15, u_param.y);
  vec3 dim = mix(ramp(0.5), u_ground, u_dark);
  dim.x -= 0.1;
  return vec4(mix(dim, c, cover), mix(shadow, 1.0, cover));
}`,
};
