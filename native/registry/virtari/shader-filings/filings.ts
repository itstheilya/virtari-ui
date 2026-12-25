/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A field of short rounded needles that lie along a slow flow, like a wind
 * map. Near the finger they turn towards it, as iron filings turn around a
 * magnet, and grow longer and stronger. Transparent between the needles: a
 * texture for a section, a card, an empty state or the area behind a control
 * that is dragged.
 */
export const filings: ShaderDefinition<"gap" | "weight" | "reach"> = {
  name: "filings",
  kind: "detail",
  uses: ["noise", "rotate", "ramp"],
  params: {
    gap: { default: 18, min: 10, max: 48 },
    weight: { default: 0.5, min: 0.1, max: 1 },
    reach: { default: 130, min: 40, max: 400 },
  },
  still: 6,
  input: ["pointer"],
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / (u_density * u_scale);
  float gap = u_param.x;
  // Rows shifted by half a step, so that no needle has a neighbor right above it.
  float rise = 0.866 * gap;
  float row = floor(px.y / rise);
  float shift = 0.5 * (row - 2.0 * floor(0.5 * row));
  vec2 mid = vec2((floor(px.x / gap - shift) + 0.5 + shift) * gap, (row + 0.5) * rise);

  vec2 v = mid / min(u_size.x, u_size.y) * 0.8 + vec2(u_seed * 3.7, u_seed * 9.1);
  t *= 0.03;
  float turn = 3.1415927 * (0.9 * noise(v * 0.75 + vec2(t, 0.0)) + 0.25 * noise(v * 1.7 + vec2(4.0, -t)));
  float swell = smoothstep(-0.7, 0.6, noise(v * 1.1 + vec2(7.3 - t, 2.0 * t)));

  vec2 hand = rotate((u_pointer.xy - 0.5) * u_size, -u_angle) / u_scale;
  vec2 to = hand - mid;
  float far = length(to);
  float hold = clamp(u_hold, -0.4, 1.4);
  float reach = u_param.z * (1.0 + 0.35 * hold);
  float near = clamp(u_pointer.z, 0.0, 1.0) * exp(-far * far / (reach * reach));
  to /= max(far, 0.0001);
  // Needles have no head, so the turn is blended at twice the angle: no needle flips on the way.
  vec2 both = mix(vec2(cos(2.0 * turn), sin(2.0 * turn)), vec2(to.x * to.x - to.y * to.y, 2.0 * to.x * to.y), smoothstep(0.0, 0.7, near));
  float angle = 0.5 * atan(both.y, both.x);
  vec2 dir = vec2(cos(angle), sin(angle));

  float r = gap * (0.035 + 0.075 * u_param.y) * (0.8 + 0.2 * swell + 0.25 * near);
  float len = max(gap * mix(0.15 + 0.17 * swell, 0.43, near) - r, 0.0);
  // A needle right under the finger stands on end, and shows as a dot.
  len *= smoothstep(0.0, 1.4 * gap, far) * near + 1.0 - near;
  vec2 q = px - mid;
  float d = length(q - dir * clamp(dot(q, dir), -len, len)) - r;

  vec2 room = 0.5 * u_size - abs(rotate(mid, u_angle) * u_scale);
  float whole = smoothstep(0.2 * gap, 0.5 * gap, min(room.x, room.y));
  float cover = smoothstep(one, -one, d) * min(1.0, r / (0.75 * one)) * whole;
  vec3 c = ramp(0.5 + 0.2 * swell + 0.3 * near);
  return vec4(c, cover * (0.5 + 0.22 * swell + 0.28 * near));
}`,
};
