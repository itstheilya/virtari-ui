/* Generated from packages/shaders-core/src. Do not edit. */
import { water } from "../matter/water";
import type { ShaderDefinition } from "../types";

/**
 * Soap bubbles packed together: thin lit walls, a soft dome and a small window
 * of light in each, over a deeper blurred layer. They rearrange slowly and
 * float on water that a finger moves. For an empty state, a playful hero or a large card.
 */
export const foam: ShaderDefinition<"cells" | "walls" | "shine"> = {
  name: "foam",
  kind: "field",
  resolution: 1.5,
  uses: ["ramp"],
  params: {
    cells: { default: 0.45, min: 0, max: 1 },
    walls: { default: 0.6, min: 0, max: 1 },
    shine: { default: 0.6, min: 0, max: 1 },
  },
  still: 6,
  grain: 0.05,
  input: ["pointer"],
  sim: water({ reach: 50, depth: 34, speed: 230, tension: 0.4, fade: 1.2, thick: 500, level: 0.4 }),
  source: `
vec2 foamHash(vec2 cell) {
  vec3 q = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
// The bubble that holds this place: depth inside it (negative in a gap between
// bubbles), its own random number, and the place inside it from -1 to 1.
vec4 foamBubble(vec2 v, float t, float k) {
  vec2 cell = floor(v);
  vec2 f = v - cell;
  float d1 = 9.0;
  float d2 = 9.0;
  vec2 at = vec2(0.0);
  float rnd = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 o = vec2(float(i), float(j));
      vec2 h = foamHash(cell + o + k);
      vec2 r = f - o - 0.5 - 0.3 * sin(6.2831853 * h + t * (0.5 + h.yx));
      float size = 0.4 + 0.36 * fract(h.x * 7.31 + h.y * 3.17) + 0.03 * sin(t * 1.3 + h.x * 40.0);
      float d = length(r) - size;
      if (d < d1) { d2 = d1; d1 = d; at = r / size; rnd = h.y; } else if (d < d2) { d2 = d; }
    }
  }
  return vec4(min(-d1, 0.5 * (d2 - d1)), rnd, at);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.09;
  float size = 2.4 + 4.6 * u_param.x;
  // The bubbles float on the water, so its waves carry them to and fro.
  vec3 wave = sim(uv);
  vec2 pp = p - 0.16 * wave.yz / (1.0 + 0.8 * length(wave.yz));
  float one = size / (u_density * u_scale * min(u_size.x, u_size.y));
  float way = 2.0 * u_dark - 1.0;
  vec2 lamp = vec2(-0.5, -0.62);

  // The layer behind: larger, deeper in color and out of focus.
  vec4 b = foamBubble(pp * size * 0.5 + vec2(u_seed * 4.1 + 7.0, u_seed * 2.7 + 3.0), 0.7 * t, 31.0 + u_seed * 13.0);
  float bin = smoothstep(-0.06, 0.1, b.x);
  float bround = min(dot(b.zw, b.zw), 1.0);
  float bwall = smoothstep(0.14, 0.0, abs(b.x));
  vec3 back = ramp(0.1 + 0.07 * (uv.y - 0.5) + bin * (0.1 + 0.1 * b.y + 0.14 * bround) + 0.12 * bwall);
  back.x += 0.03 * way * bin * smoothstep(0.5, 0.0, length(b.zw - lamp * 0.6));

  vec4 a = foamBubble(pp * size + vec2(u_seed * 3.7, u_seed * 8.1), t, u_seed * 13.0);
  float inside = smoothstep(-one, one, a.x);
  float round2 = min(dot(a.zw, a.zw), 1.0);
  float z = sqrt(1.0 - round2);
  // Clear in the middle. The film is seen edge-on at the rim, so the color gathers there.
  float film = round2 * round2;
  float touch = smoothstep(0.1, 0.0, a.x);
  vec3 body = ramp(0.3 + 0.24 * a.y + 0.3 * film + 0.12 * touch + 0.05 * way * dot(a.zw, vec2(0.5, 0.7)));
  vec3 c = mix(back, body, inside * (0.42 + 0.5 * max(film, touch)));

  float thick = 0.004 + 0.014 * u_param.y;
  float wall = inside * smoothstep(thick + one, thick - one, a.x);
  // The window of the room on the near side, and its faint echo on the far side.
  float spot = smoothstep(0.2, 0.04, length((a.zw - lamp * 0.72) * vec2(1.0, 1.5)));
  float echo = 0.14 * smoothstep(0.5, 0.0, length(a.zw + lamp * 0.75));
  float rim = film * film * max(dot(normalize(a.zw + 0.0001), lamp), 0.0);
  float bright = clamp(wall * (0.4 + 0.4 * u_param.y) + inside * u_param.z * (0.7 * spot + echo + 0.4 * rim), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, mix(0.995, 0.95, u_dark)), bright);
  c.yz *= 1.0 - 0.6 * bright;
  return vec4(c, 1.0);
}`,
};
