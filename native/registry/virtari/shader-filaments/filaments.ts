/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A web of glowing fluid threads at three depths: the near ones thin and
 * sharp, the far ones wide and soft, with slow beads of light running along
 * them. Transparent between the threads: for behind a heading, a dark hero or
 * a section that should feel alive.
 */
export const filaments: ShaderDefinition<"threads" | "sway" | "glow"> = {
  name: "filaments",
  kind: "detail",
  uses: ["noise", "rotate", "ramp"],
  params: {
    threads: { default: 0.5, min: 0, max: 1 },
    sway: { default: 0.6, min: 0, max: 1 },
    glow: { default: 0.6, min: 0, max: 1 },
  },
  still: 9,
  source: `
// One family of threads that run roughly along x. Returns the sharp core and the soft light around it.
vec2 filamentsLayer(vec2 q, float t, float space, float core, float blur, float k) {
  float row = floor(q.y / space);
  vec2 sum = vec2(0.0);
  for (int i = -1; i <= 1; i++) {
    float n = row + float(i);
    float id = n * 7.31 + k;
    float bend = noise(vec2(q.x * 0.42 / space + id, 0.37 * id + t)) + 0.35 * noise(vec2(q.x * 1.1 / space - id, 3.0 + 0.61 * id - t));
    float y = (n + 0.5 + (0.35 + 0.75 * u_param.y) * bend) * space;
    float d = abs(q.y - y);
    // Each thread swells and thins along its length.
    float body = 0.55 + 0.45 * noise(vec2(q.x / space * 0.9 - id, t * 1.7 + id));
    float w = core * (0.5 + body);
    float line = smoothstep(w + blur, w - blur, d);
    float bead = fract(q.x / space * 0.21 - t * (0.5 + 0.3 * fract(id * 0.37)) + fract(id * 0.71));
    float drop = exp(-(bead - 0.5) * (bead - 0.5) * 2600.0);
    float halo = exp(-d * d / (blur * blur * 14.0 + core * core * 30.0));
    sum += vec2(line * (0.6 + 0.4 * body) + 0.9 * drop * halo, halo * (0.5 + 0.5 * body + drop));
  }
  return sum;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.03;
  float one = 1.0 / (u_density * u_scale);
  float unit = min(u_size.x, u_size.y);
  float space = unit * mix(0.36, 0.14, u_param.x);
  float k = u_seed * 9.7;
  vec2 q = px + 0.06 * unit * vec2(noise(p * 1.3 + vec2(k, t)), noise(p * 1.3 + vec2(4.0 - t, k)));
  vec2 far = filamentsLayer(rotate(q, 1.25) * 0.8 + 300.0, t * 0.7, space, 5.0, 9.0, k + 11.0);
  vec2 mid = filamentsLayer(rotate(q, -0.75) + 120.0, t * 0.85, space * 0.9, 1.6, 2.2, k + 5.0);
  vec2 near = filamentsLayer(rotate(q, 0.12), t, space * 1.15, 0.55, max(one, 0.5), k);
  float glow = u_param.z;
  float soft = 0.13 * far.x + 0.1 * glow * far.y + 0.14 * glow * mid.y + 0.2 * glow * near.y;
  float sharp = 0.34 * mid.x + 0.8 * near.x;
  float cover = 1.0 - (1.0 - clamp(sharp, 0.0, 1.0)) * exp(-1.6 * soft);
  float tone = clamp(0.42 + 0.3 * mid.x + 0.6 * near.x + 0.2 * near.y, 0.0, 1.0);
  vec3 c = ramp(tone);
  c.x += 0.06 * (2.0 * u_dark - 1.0) * near.x;
  return vec4(c, cover);
}`,
};
