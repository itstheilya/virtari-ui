/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Rounded frames of soft light that recede into the box, like the way into a
 * spatial (VR) room. They have the proportions of the box. Scrolling moves you
 * through them and turns the view, and scroll speed stretches the light along
 * the depth. For a hero, a section opener or a large feature card.
 */
export const portal: ShaderDefinition<"frames" | "round" | "travel" | "glow"> = {
  name: "portal",
  kind: "field",
  resolution: 1.25,
  uses: ["ramp"],
  input: ["scroll"],
  params: {
    /** How closely the frames follow each other. */
    frames: { default: 0.5, min: 0, max: 1 },
    /** Corner radius of the frames: 0 nearly square, 1 nearly a capsule. */
    round: { default: 0.5, min: 0, max: 1 },
    /** How many frames pass while the box crosses the screen. */
    travel: { default: 1.5, min: 0, max: 4 },
    /** Light that spills from each frame onto the walls. */
    glow: { default: 0.6, min: 0, max: 1 },
  },
  still: 6,
  grain: 0.08,
  source: `
// The scale of the rounded box (half size e, corner c) that passes through q.
float portalNorm(vec2 q, vec2 e, float c) {
  vec2 a = abs(q);
  vec2 m = e - c;
  float side = max(a.x / e.x, a.y / e.y);
  float b = dot(a, m);
  float corner = dot(a, a) / max(b + sqrt(max(b * b - (dot(m, m) - c * c) * dot(a, a), 0.0)), 0.00001);
  return mix(side, corner, step(corner * m.x, a.x) * step(corner * m.y, a.y));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  vec2 e = 0.5 * u_size / min(u_size.x, u_size.y);
  float place = u_scroll.x;
  float speed = u_scroll.y;
  float c = 0.5 * (0.12 + 0.76 * u_param.y);
  // The far end lies off the middle, and the way to it bends. It is higher
  // when the box is low on the screen and lower when the box is high.
  float side = 0.46 * sin(u_seed * 2.4 + 0.9);
  vec2 far = vec2(side, 0.66 * (place - 0.5) - 0.14) * e;
  float s = portalNorm(p - far, e, c);
  for (int i = 0; i < 5; i++) {
    float back = clamp(1.0 - s, 0.0, 1.0);
    s = portalNorm(p - far * back * sqrt(back), e, c);
  }
  float back = clamp(1.0 - s, 0.0, 1.0);
  vec2 q = p - far * back * sqrt(back);
  float k = mix(0.7, 2.2, u_param.x);
  float u = k * (1.0 / max(s, 0.02) - 1.0) + place * u_param.z + t * 0.012 + u_seed * 0.37 + 0.3;
  float f = fract(u);
  // One step of u on screen. A frame is a tube: sharp in the middle distance, soft close by.
  float step1 = s * s / k;
  float thick = 0.02 * (0.3 + s) + 0.07 * max(s - 0.75, 0.0);
  float tube = thick / step1;
  float smear = 0.34 * abs(speed);
  float ahead = tube + smear * step(0.0, speed);
  float behind = tube + smear * step(speed, 0.0);
  float core = exp(-f * f / (ahead * ahead)) + exp(-(1.0 - f) * (1.0 - f) / (behind * behind));
  float wide = (0.05 + 0.16 * u_param.w) * (0.3 + s) / step1;
  float spill = exp(-f / (wide + 0.7 * smear * step(0.0, speed))) + exp(-(1.0 - f) / (wide + 0.7 * smear * step(speed, 0.0)));
  // Frames far away are close together and join into haze. The nearest one is out of focus.
  float clear = smoothstep(0.08, 0.5, s) * smoothstep(1.0, 3.5, step1 / thick) * (0.02 * (0.3 + s) / thick + 0.35) / 1.35 * smoothstep(1.12, 0.85, s);
  // Lit from the top start corner.
  float lit = 0.78 + 0.22 * dot(q / max(length(q), 0.0001), vec2(-0.45, -0.89));
  float light = clamp(clear * lit * (0.5 * min(spill, 1.0) + 0.62 * min(core, 1.0)) * (1.0 + 0.3 * abs(speed)), 0.0, 1.0);
  float deep = smoothstep(1.15, 0.15, s);
  float end = exp(-4.0 * s);
  // Dark: light on a dark room. Light: a tinted room, and the light takes the tint away.
  float night = 0.07 + 0.15 * deep + 0.22 * end;
  float day = (0.36 + 0.42 * deep - 0.3 * end) * (0.88 + 0.12 * lit);
  float x = mix(day * (1.0 - 0.8 * light), night + (0.92 - night) * light, u_dark);
  vec3 col = ramp(x);
  float hot = clear * lit * min(core, 1.0);
  hot *= hot * (1.0 - 0.4 * abs(speed));
  col.x = mix(col.x, mix(0.99, 0.96, u_dark), 0.8 * hot);
  col.yz *= 1.0 - mix(0.85, 0.55, u_dark) * hot;
  return vec4(col, 1.0);
}`,
};
