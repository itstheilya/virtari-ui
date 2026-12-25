/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Many fine strands of light in one slow flow, with the surface visible
 * between them. At rest they curl. Scroll speed pulls them straight along the
 * scroll direction and makes them longer, and then they relax into curls again.
 * For a hero, a section that scrolls past, or behind a heading.
 */
export const current: ShaderDefinition<"density" | "curl" | "pull" | "glow"> = {
  name: "current",
  kind: "detail",
  uses: ["hash", "noise", "ramp"],
  input: ["scroll"],
  params: {
    /** How close the strands are to each other. */
    density: { default: 0.5, min: 0, max: 1 },
    /** How far the strands bend at rest. */
    curl: { default: 0.5, min: 0, max: 1 },
    /** How much scroll speed straightens and stretches them. */
    pull: { default: 0.8, min: 0, max: 1 },
    /** Soft light around each strand. */
    glow: { default: 0.5, min: 0, max: 1 },
  },
  still: 9,
  source: `
float currentBend(vec2 q, float t) {
  return noise(q + vec2(0.0, t)) + 0.45 * noise(q * 2.1 + vec2(4.0, -1.3 * t));
}
// Strands in one comb of the flow: x is how much is covered, y the tone.
vec2 currentComb(float psi, float slope, float gap, float thick, float along, float key, float glow, float w) {
  float s = psi / gap + key;
  float id = floor(s);
  float r = hash(vec2(id, key * 3.1 + 1.7));
  float d = abs(fract(s) - 0.5 - 0.3 * (r - 0.5)) * gap / max(slope, 0.35);
  float life = noise(vec2(id * 7.31 + key, along + 11.0 * r));
  float lit = smoothstep(-0.5, 0.4, life) * smoothstep(0.2, 0.6, slope);
  float line = smoothstep(thick + w, thick - w, d);
  float halo = exp(-d / (1.2 + 2.4 * thick)) * (0.06 + 0.34 * glow);
  return vec2(lit * max(line, halo), 0.4 + 0.3 * (1.0 + sin(19.0 * r + 1.6 * life)));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float w = 0.75 / u_density / u_scale;
  float speed = u_scroll.y;
  float pull = min(abs(speed) * (0.4 + 1.2 * u_param.z), 1.0);
  pull = pull * (2.0 - pull);
  float eddy = 210.0;
  float along = 0.62 / (1.0 + 3.5 * pull);
  float bend = (0.15 + 0.9 * u_param.y) * (1.0 - 0.86 * pull);
  t *= 0.02;
  vec2 q = vec2(px.x, px.y * along) / eddy + vec2(u_seed * 3.7, u_seed * 1.9);
  float h = 0.06;
  float b0 = currentBend(q, t);
  float bx = (currentBend(q + vec2(h, 0.0), t) - b0) / h;
  float by = (currentBend(q + vec2(0.0, h), t) - b0) / h * along;
  float psi = px.x + eddy * bend * b0;
  float slope = length(vec2(1.0 + bend * bx, bend * by));
  // The marks along a strand pass with the scroll, and run ahead with its speed.
  float run = (px.y * along - 520.0 * (u_scroll.x - 0.5) - 160.0 * speed) / eddy;
  float gap = mix(18.0, 7.0, u_param.x);
  vec2 fine = currentComb(psi, slope, gap, 0.35, run * 1.5, 0.0, u_param.w, w);
  vec2 bold = currentComb(psi, slope, gap * 2.7, 0.75, run * 0.9 + 3.0, 5.3, u_param.w, w);
  float a = clamp(0.8 * fine.x + bold.x * (1.0 - 0.8 * fine.x), 0.0, 1.0);
  float tone = mix(fine.y, bold.y, bold.x / max(bold.x + 0.8 * fine.x, 0.0001));
  vec3 col = ramp(tone);
  col.x += (2.0 * u_dark - 1.0) * 0.06 * a + 0.05 * pull * u_dark;
  return vec4(col, a * (1.0 + 0.2 * pull));
}`,
};
