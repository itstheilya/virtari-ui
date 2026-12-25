/* Generated from packages/shaders-core/src. Do not edit. */
import { water } from "../matter/water";
import type { ShaderDefinition } from "../types";

/**
 * A field of rounded pillars seen a little from above. They rise and sink in a
 * slow wave, dip where a finger presses and pass the push on, each with soft
 * shading and a shadow: a tactile surface. For a hero, a feature card or an
 * empty state. Not behind text.
 */
export const pins: ShaderDefinition<"gap" | "size" | "rise" | "wave"> = {
  name: "pins",
  kind: "field",
  resolution: 1.5,
  uses: ["noise", "rotate", "ramp"],
  params: {
    gap: { default: 34, min: 20, max: 72 },
    size: { default: 0.56, min: 0.3, max: 0.8 },
    rise: { default: 0.6, min: 0, max: 1 },
    wave: { default: 0.7, min: 0, max: 1 },
  },
  still: 6,
  grain: 0.05,
  input: ["pointer"],
  sim: water({ reach: 62, depth: 34, speed: 260, tension: 0.5, fade: 1.1, thick: 500, level: 0.5 }),
  source: `
// How far out the pillar of this cell stands, 0 to 1.
float pinsHeight(vec2 cell, float t, vec2 hand) {
  vec2 mid = cell * u_param.x;
  vec2 v = mid / min(u_size.x, u_size.y) * 1.5 + vec2(u_seed * 3.7, u_seed * 9.1);
  float h = 0.5 + 0.7 * noise(v + vec2(t, 0.4 * t)) + 0.22 * noise(v * 0.45 + vec2(5.0 - 0.6 * t, 2.0));
  h = mix(0.45, smoothstep(0.0, 1.0, h), u_param.w);
  vec2 d = mid - hand;
  float far = dot(d, d);
  // The pillars stand on a sheet that carries a push onwards, and those under a finger go down with it.
  h += 0.075 * sim(rotate(mid * u_scale, u_angle) / u_size + 0.5).x - 0.6 * u_pointer.z * clamp(u_hold, 0.0, 1.3) * exp(-far / 3600.0);
  return clamp(h, 0.0, 1.0);
}
float pinsCapsule(vec2 q, vec2 a, vec2 b, float r) {
  vec2 ab = b - a;
  vec2 aq = q - a;
  float k = clamp(dot(aq, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(aq - ab * k) - r;
}
float pinsShadow(vec2 px, vec2 cell, float t, vec2 hand) {
  float gap = u_param.x;
  float r = 0.5 * gap * u_param.y;
  vec2 mid = cell * gap;
  float lift = pinsHeight(cell, t, hand) * gap * (0.1 + 0.5 * u_param.z);
  float d = pinsCapsule(px, mid, mid + vec2(0.55, 0.3) * lift, r * 0.92);
  float soft = 0.1 * gap + 0.35 * lift;
  return smoothstep(soft, -0.6 * soft, d) * (0.45 + 0.55 * lift / gap);
}
vec3 pinsDraw(vec3 col, vec2 px, vec2 cell, float t, vec2 hand, float one) {
  float gap = u_param.x;
  float r = 0.5 * gap * u_param.y;
  vec2 mid = cell * gap;
  float h = pinsHeight(cell, t, hand);
  // A pillar that stands further out is nearer to the eye, so a little larger.
  r *= 1.0 + 0.1 * h;
  float lift = h * gap * (0.1 + 0.5 * u_param.z);
  vec2 top = mid - vec2(0.0, lift);
  float way = 2.0 * u_dark - 1.0;

  // The side: darker towards the floor, lit from the start side.
  float body = pinsCapsule(px, mid, top, r);
  float across = clamp((px.x - mid.x) / r, -1.0, 1.0);
  float down = clamp((px.y - top.y) / max(lift + r, 1.0), 0.0, 1.0);
  vec3 side = ramp(0.3 + 0.6 * h - 0.08 * way * down);
  side.x -= mix(0.03, 0.05, u_dark) + 0.04 * across + 0.04 * across * across + mix(0.04, 0.07, u_dark) * down;
  col = mix(col, side, smoothstep(one, -one, body));

  // The top: a soft dome, brighter where it faces the lamp, with a thin lit edge.
  vec2 off = (px - top) / r;
  float far = length(off);
  float dome = sqrt(max(1.0 - min(far, 1.0) * min(far, 1.0), 0.0));
  vec3 cap = ramp(0.3 + 0.62 * h);
  float lit = dot(off, vec2(-0.55, -0.7));
  cap.x += 0.055 * lit * smoothstep(0.2, 1.0, far) + 0.03 * (dome - 0.6);
  float ring = smoothstep(0.78, 0.97, far) * max(lit, 0.0);
  cap.x += 0.09 * ring;
  float gleam = smoothstep(0.5, 0.0, length(off - vec2(-0.3, -0.36)));
  cap.x += 0.06 * gleam * (0.4 + 0.6 * h);
  return mix(col, cap, smoothstep(one, -one, (far - 1.0) * r));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.05;
  float one = 1.0 / (u_density * u_scale);
  float gap = u_param.x;
  vec2 hand = rotate((u_pointer.xy - 0.5) * u_size, -u_angle) / u_scale;
  vec2 cell = floor(px / gap) + 0.5;
  vec3 col = ramp(0.1 + 0.1 * (uv.y - 0.5));
  float shadow = max(max(pinsShadow(px, cell, t, hand), pinsShadow(px, cell + vec2(-1.0, 0.0), t, hand)),
    max(pinsShadow(px, cell + vec2(0.0, -1.0), t, hand), pinsShadow(px, cell + vec2(-1.0, -1.0), t, hand)));
  vec3 dim = ramp(0.34);
  col.yz = mix(col.yz, dim.yz, 0.6 * shadow);
  col.x -= shadow * mix(0.13, 0.07, u_dark);
  col = pinsDraw(col, px, cell, t, hand, one);
  col = pinsDraw(col, px, cell + vec2(0.0, 1.0), t, hand, one);
  return vec4(col, 1.0);
}`,
};
