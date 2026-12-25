/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Liquid light around a vertical divider that can be dragged. At rest it is a
 * faint thread. While dragged it swells, and it trails behind the movement.
 * Drive x, y, pull and open from the spring of the divider on every frame.
 */
export const wake: ShaderDefinition<"x" | "pull" | "open" | "y"> = {
  name: "wake",
  kind: "field",
  resolution: 0.6,
  uses: ["noise", "ramp"],
  params: {
    x: { default: 0.5, min: 0, max: 1 },
    pull: { default: 0, min: -1, max: 1 },
    open: { default: 0, min: 0, max: 1 },
    y: { default: 0.5, min: 0, max: 1 },
  },
  still: 4,
  grain: 0.08,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float unit = min(u_size.x, u_size.y);
  float open = u_param.z;
  float pull = u_param.y;
  float d = (uv.x - u_param.x) * u_size.x / unit;
  float y = p.y;
  t *= 0.16;

  // The edge of the light breathes along the line.
  float lump = noise(vec2(y * 1.3 + u_seed * 3.1, t)) + 0.5 * noise(vec2(y * 2.9 + 7.0, 3.0 - 1.3 * t));
  // Widest and brightest at the height where it is held.
  float off = (uv.y - u_param.w) * u_size.y / unit;
  float belly = exp(-5.0 * off * off);
  float stretch = abs(pull) * open;
  // Short ahead of the movement, long behind it, longest where it is held.
  float behind = smoothstep(0.01, -0.01, d * sign(pull));
  float reach = (0.02 + 0.17 * open * (0.45 + 0.55 * belly) * (1.0 + 0.5 * lump)) * (1.0 + stretch * mix(-0.5, 0.5 + 1.1 * belly, behind));
  float far = abs(d) / reach;
  float soft = exp(-far * far);
  float drop = smoothstep(1.0, 0.4, far);
  float flow = noise(vec2(d * 2.6 + sign(pull) * t * 1.5, y * 2.2 - t));
  float core = exp(-(d * d) / (0.00006 * (1.0 + 1.5 * open)));

  float x = open * (0.7 + 0.5 * belly) * (0.26 * soft + 0.34 * drop * (1.0 + 0.3 * flow)) + mix(0.2, 0.3, open) * core;
  vec3 c = ramp(x);
  // A little light inside the drop, as in gel.
  c.x += 0.05 * open * drop * drop * (0.5 + 0.5 * flow);
  return vec4(c, 1.0);
}`,
};
