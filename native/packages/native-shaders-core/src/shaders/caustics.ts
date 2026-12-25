/* Generated from packages/shaders-core/src. Do not edit. */
import { water, wind } from "../matter/water";
import type { ShaderDefinition } from "../types";

/**
 * The net of light on the floor of clear shallow water. The surface above is
 * worked out wave by wave and bends the light, so the lines gather, split and
 * slide as in a pool. A finger moves the water, and its rings run through the
 * net. For a hero, a calm section band or an empty state.
 */
export const caustics: ShaderDefinition<"scale" | "focus" | "depth"> = {
  name: "caustics",
  kind: "field",
  resolution: 1.5,
  uses: ["noise", "rotate", "ramp"],
  params: {
    scale: { default: 0.55, min: 0, max: 1 },
    focus: { default: 0.55, min: 0, max: 1 },
    depth: { default: 0.5, min: 0, max: 1 },
  },
  still: 8,
  grain: 0.05,
  input: ["pointer"],
  sim: water({ reach: 34, depth: 26, speed: 300, tension: 0.8, fade: 1.6, thick: 160, level: 0.25 }),
  source: `${wind}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float swell = 1.0;
  float deep = 90.0 + 160.0 * u_param.y;
  // A slow drift under the waves keeps their pattern from repeating.
  float wide = 1.8 - 1.4 * u_param.x;
  vec2 q = px / wide + 30.0 * vec2(noise(px / 300.0 + vec2(0.03 * t, u_seed)), noise(px / 300.0 + vec2(4.7, 0.03 * t)));
  vec2 slope;
  vec3 curve;
  wind(q, t, slope, curve);
  // The light that lands here came through the surface a little to the side.
  wind(q - 0.6 * swell * deep * slope, t, slope, curve);
  vec2 one = 5.0 / u_size;
  vec3 left = sim(uv - vec2(one.x, 0.0));
  vec3 right = sim(uv + vec2(one.x, 0.0));
  vec3 up = sim(uv - vec2(0.0, one.y));
  vec3 down = sim(uv + vec2(0.0, one.y));
  vec2 g = swell * slope + rotate(0.25 * (left.yz + right.yz + up.yz + down.yz), -u_angle);

  vec3 n = normalize(vec3(-g, 1.0));
  // The surface is a lens for the light that reaches the floor: bright where it draws the rays together.
  // Where the finger bends it hardest the rays would cross many times in one pixel, so there the lens gets weaker.
  vec3 ring = 0.2 * deep * vec3(right.y - left.y, down.z - up.z, 0.5 * (right.z - left.z + down.y - up.y));
  vec3 lens = 1.5 * swell * deep * curve + ring / (1.0 + 0.7 * length(ring));
  float area = (1.0 + lens.x) * (1.0 + lens.y) - lens.z * lens.z;
  float gather = clamp(1.15 / (0.35 + abs(area)) - 0.85, -0.45, 1.7);
  vec2 seen = px + 0.12 * deep * n.xy / n.z;
  float short1 = min(u_size.x, u_size.y);
  float tone = mix(0.3 + 0.32 * u_param.z, 0.25 + 0.3 * u_param.z, u_dark) + 0.12 * (uv.y - 0.5) + 0.2 * noise(seen / short1 * 0.9 + vec2(u_seed * 2.1 + 3.0, 0.02 * t));
  float way = 2.0 * u_dark - 1.0;
  vec3 c = ramp(tone + way * 0.17 * gather);
  c.x += 0.06 * max(gather, 0.0);

  // What the surface mirrors: a soft sky, brighter ahead, more of it the flatter the look.
  vec3 back = vec3(-2.0 * n.x * n.z, -2.0 * n.y * n.z, 2.0 * n.z * n.z - 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - n.z, 1.4);
  float sky = smoothstep(-0.7, 0.9, dot(back.xy, vec2(-0.35, -0.94)) * 1.6);
  c.x += (mix(0.10, 0.2, u_dark) * (sky - 0.36)) * (0.35 + 2.5 * fresnel);
  vec3 sun = normalize(vec3(-0.36, -0.52, 0.78));
  float facing = max(dot(back, sun), 0.0);
  float glint = 0.5 * (0.22 * pow(facing, 14.0) + 0.95 * pow(facing, 160.0));
  glint = clamp(glint, 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.985), glint);
  c.yz *= 1.0 - 0.7 * glint;
  return vec4(c, 1.0);
}`,
};
