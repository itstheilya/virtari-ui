/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A few translucent gel forms that float over the surface: soft inner light, a
 * smooth highlight and a colored contact shadow, like a spatial interface
 * render. For a hero, an empty state or a large feature card.
 */
export const gel: ShaderDefinition<"gloss" | "glow" | "drift"> = {
  name: "gel",
  kind: "field",
  resolution: 1.5,
  uses: ["ramp"],
  params: {
    gloss: { default: 0.6, min: 0, max: 1 },
    glow: { default: 0.6, min: 0, max: 1 },
    drift: { default: 0.5, min: 0, max: 1 },
  },
  still: 8,
  grain: 0.06,
  source: `
vec3 gelShape(vec2 q, vec2 c, vec2 axis, float reach, float r) {
  vec2 v = q - c;
  vec2 off = v - axis * clamp(dot(v, axis), -reach, reach);
  float len = length(off);
  return vec3(len - r, off / max(len, 0.0001));
}
vec3 gelForm(vec3 col, vec2 q, vec2 c, vec2 axis, float reach, float r, float tone, float aa) {
  vec3 tint = ramp(tone);
  vec3 lamp = vec3(-0.42, -0.62, 0.66);

  // Shadow: a wide soft one that carries the color of the gel, and a tight one under it.
  float far = gelShape(q, c + vec2(0.16, 0.34) * r, axis, reach, r).x;
  float near = gelShape(q, c + vec2(0.05, 0.12) * r, axis, reach, r).x;
  float wide = smoothstep(0.75 * r, -0.65 * r, far);
  float tight = smoothstep(0.2 * r, -0.25 * r, near);
  float shadow = 0.6 * wide * wide + 0.4 * tight;
  col.yz = mix(col.yz, tint.yz, 0.55 * shadow);
  col.x -= shadow * mix(0.17, 0.08, u_dark);

  vec3 s = gelShape(q, c, axis, reach, r);
  float cover = smoothstep(aa, -aa, s.x);
  float e = clamp(-s.x / r, 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = vec3(s.yz * (1.0 - e), z);

  // Thin at the rim, so more of its own color there. The middle lets the back through.
  vec3 deep = ramp(tone + 0.12);
  vec3 body = mix(col, mix(deep, tint, z), mix(0.96, mix(0.58, 0.7, u_dark), z * z));
  vec2 from = normalize(lamp.xy);
  float lit = dot(n, lamp);
  body.x += 0.07 * lit;

  // Light that went through gathers on the far side, and the ground lights the rim there.
  float away = max(dot(s.yz, -from), 0.0);
  float inner = smoothstep(0.2, 1.0, away * (1.0 - e)) * smoothstep(0.0, 0.22, e);
  body.x += (0.08 + 0.2 * u_param.y) * inner;
  body.yz *= 1.0 + 0.6 * u_param.y * inner;
  float rim = pow(1.0 - z, 2.5);
  body.x += rim * (0.1 * max(dot(s.yz, from), 0.0) + 0.14 * u_param.y * away);

  vec3 mirror = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mirror), 0.0);
  // The lamp as a small soft disc, the same size on every form.
  // Along a pill it stretches into a streak.
  float pill = reach / (reach + 0.0001);
  vec2 miss = n.xy - mirror.xy;
  miss -= 0.88 * pill * axis * dot(miss, axis);
  float mark = length(miss) * r;
  float size = (0.016 + 0.07 * r) * (1.0 - 0.45 * pill);
  float blur = max(2.0 * aa, (0.25 + 0.35 * pill) * size);
  float spec = smoothstep(size + blur, size - blur, mark) * (1.0 - 0.3 * pill);
  body.x += u_param.x * (0.1 * pow(facing, 10.0) + 0.1 * pow(facing, 60.0));
  body = mix(body, vec3(mix(0.995, 0.97, u_dark), body.yz * 0.15), spec * (0.3 + 0.7 * u_param.x));
  return mix(col, body, cover);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  vec2 e = 0.5 * u_size / min(u_size.x, u_size.y);
  float grow = pow(2.0 * max(e.x, e.y), 0.3);
  float aa = 1.0 / (u_density * u_scale * min(u_size.x, u_size.y));
  float k = u_seed * 2.4;
  float m = 0.05 * u_param.z;
  vec2 level = vec2(1.0, 0.0);
  t *= 0.22;
  vec3 col = ramp(0.16 + 0.12 * (uv.y - 0.5));
  col = gelForm(col, p, e * vec2(0.58, -0.5) + m * vec2(sin(t + k), cos(0.8 * t + k)), level, 0.0, 0.37 * grow, 0.62, aa);
  col = gelForm(col, p, e * vec2(-0.56, -0.56) + m * vec2(cos(0.9 * t + 2.0 + k), sin(1.1 * t + k)), level, 0.0, 0.16 * grow, 0.4, aa);
  col = gelForm(col, p, e * vec2(-0.72, 0.98) + m * vec2(sin(0.7 * t + 1.0 + k), cos(0.6 * t + 2.5 + k)), level, 0.0, 0.24 * grow, 0.52, aa);
  float turn = -0.13 + 0.06 * sin(0.7 * t + k);
  col = gelForm(col, p, e * vec2(-0.26, 0.36) + m * vec2(sin(0.8 * t + 4.0 + k), cos(t + 1.0 + k)), vec2(cos(turn), sin(turn)), 0.2 * grow, 0.15 * grow, 0.82, aa);
  col = gelForm(col, p, e * vec2(0.4, 0.52) + m * vec2(cos(1.2 * t + 5.0 + k), sin(0.9 * t + 3.0 + k)), level, 0.0, 0.1 * grow, 1.0, aa);
  return vec4(col, 1.0);
}`,
};
