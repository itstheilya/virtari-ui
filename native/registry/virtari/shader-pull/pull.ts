/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Pull to refresh. A liquid drop swells from the top edge, stretches on a neck,
 * pinches off and opens into a small liquid ring with two beads that run around it. Drive pull from the
 * distance of the gesture (1 is the threshold, up to 1.2 past it) and busy from
 * the spring that starts when the load begins; hold pull near 1 while busy.
 * Put it in a box as wide as the list and about 96 to 160 high, above the content.
 */
export const pull: ShaderDefinition<"pull" | "busy"> = {
  name: "pull",
  kind: "detail",
  uses: ["ramp"],
  params: {
    pull: { default: 0.62, min: 0, max: 1.2 },
    busy: { default: 0, min: 0, max: 1 },
  },
  still: 2,
  source: `
float pullJoin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - 0.25 * h * h * k;
}
float pullField(vec2 q, float t, float lift) {
  float pull = u_param.x;
  float busy = u_param.y;
  float R = max(0.11 * min(u_size.x, u_size.y), 5.0);
  float rest = 0.5 * u_size.y;
  float yc = mix(-1.3 * R, rest, pull);
  float held = (1.0 - smoothstep(0.62, 0.98, pull)) * (1.0 - busy);
  float r = R * mix(0.5, 1.0, smoothstep(0.0, 0.6, pull)) ;

  // The edge it hangs from: a low mound that rises under the drop and sinks back once the drop is free.
  float mound = smoothstep(0.0, 0.3, pull) * mix(0.25, 1.0, held) * (1.0 - busy);
  float wide = 2.6 * R;
  float top = q.y + 2.0 + lift + 1.6 * R * (1.0 - smoothstep(0.0, 0.2, pull)) - 0.75 * R * mound * exp(-q.x * q.x / (wide * wide));

  // The neck: thinnest in the middle, and gone before the drop comes to rest.
  float h = clamp(q.y / max(yc, 1.0), 0.0, 1.0);
  float waist = 1.0 - 0.72 * sin(3.14159 * h) * smoothstep(0.3, 0.9, pull);
  float neck = length(vec2(q.x, q.y - clamp(q.y, 0.0, max(yc, 0.0)))) - (0.62 * R * waist + 2.0) * held * smoothstep(0.0, 0.2, pull) + 2.0 + 1.6 * R * (1.0 - held);

  float d = pullJoin(top, neck, 0.9 * R);
  // The drop opens into a thin ring when the load starts.
  float turn = length(q - vec2(0.0, yc));
  float ring = turn - busy * 1.25 * R;
  d = pullJoin(d, sqrt(ring * ring + 0.02 * R * R) - 0.14 * R - mix(r, 0.1 * R, busy), mix(0.8, 0.3, busy) * R);

  // The loader: two beads of different size run around the ring, and join and part as one passes the other.
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    float a = (2.9 - 1.5 * n) * t + n * 2.6 + 0.5 * sin(1.3 * t + n * 2.0);
    vec2 c = vec2(0.0, yc) + busy * 1.25 * R * vec2(cos(a), sin(a));
    d = pullJoin(d, length(q - c) - busy * R * (0.52 - 0.17 * n) + 3.0 * R * (1.0 - smoothstep(0.0, 0.5, busy)), 0.45 * R);
  }
  return d;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  vec2 q = vec2((uv.x - 0.5) * u_size.x, uv.y * u_size.y);
  float R = max(0.11 * min(u_size.x, u_size.y), 5.0);
  float d = pullField(q, t, 0.0);
  // The slope over a third of the drop, not over a pixel: the neck is thin, and its two sides would meet in a crease.
  float w = 0.34 * R;
  vec2 g = vec2(pullField(q + vec2(w, 0.0), t, 0.0) - pullField(q - vec2(w, 0.0), t, 0.0), pullField(q + vec2(0.0, w), t, 0.0) - pullField(q - vec2(0.0, w), t, 0.0)) * 0.5 / w;
  float len = length(g);
  vec2 dir = g / sqrt(len * len + 0.12);
  float sd = d / clamp(len, 0.4, 1.0);
  float cover = smoothstep(one, -one, sd);

  // A rounded body: steep at the rim, flat in the middle.
  float e = clamp(-d / (1.05 * R), 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = normalize(vec3(dir * (1.0 - e), z + 0.02));
  vec3 lamp = vec3(-0.42, -0.62, 0.66);
  float lit = dot(n, lamp) - lamp.z;
  float way = 2.0 * u_dark - 1.0;
  vec3 c = ramp(0.66 + way * 0.24 * lit + 0.1 * (1.0 - z));
  // Light that went through gathers on the far side.
  float away = max(dot(dir, -normalize(lamp.xy)), 0.0);
  float inner = smoothstep(0.15, 1.0, away * (1.0 - e)) * smoothstep(0.0, 0.25, e);
  c.x += 0.14 * inner;
  c.yz *= 1.0 + 0.35 * inner;
  vec3 mid = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mid), 0.0);
  float shine = clamp(0.5 * pow(facing, 16.0) + 0.7 * pow(facing, 110.0), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.97), shine);
  c.yz *= 1.0 - 0.6 * shine;

  // A soft colored shadow under it, so it floats over the list.
  float under = pullField(q - vec2(0.0, 0.3 * R), t, 4.0 * R);
  float fall = clamp(1.0 - under / (1.1 * R), 0.0, 1.0);
  float shadow = 0.2 * fall * fall * fall * smoothstep(0.0, 0.2, u_param.x);
  vec3 dim = ramp(0.5);
  dim.x -= mix(0.12, 0.1, u_dark);
  return vec4(mix(dim, c, cover), mix(shadow, 1.0, cover));
}`,
};
