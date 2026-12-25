/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A calm liquid surface, lit from the top start corner. Each press sends out
 * rings that bend what lies under them and catch the light, and a drag pushes a
 * bow wave ahead of the finger. For a hero, an empty state, a large card or a
 * surface that is pressed, such as a pull to refresh area.
 */
export const ripple: ShaderDefinition<"swell" | "rings" | "gloss"> = {
  name: "ripple",
  kind: "field",
  resolution: 1,
  uses: ["noise", "rotate", "ramp"],
  params: {
    swell: { default: 0.5, min: 0, max: 1 },
    rings: { default: 0.6, min: 0, max: 1 },
    gloss: { default: 0.6, min: 0, max: 1 },
  },
  still: 9,
  grain: 0.08,
  input: ["taps", "trail"],
  source: `
vec2 rippleAt(vec2 place) {
  return rotate((place - 0.5) * u_size, -u_angle) / (u_scale * min(u_size.x, u_size.y));
}
// One press: a short train of rings around a front that runs outwards and widens.
float rippleRing(vec2 q, vec3 tap) {
  float age = max(tap.z, 0.0);
  float live = step(0.0, tap.z) * smoothstep(2.9, 1.2, age) * smoothstep(0.0, 0.1, age);
  float x = length(q - rippleAt(tap.xy)) - 0.5 * age;
  float w = 0.05 + 0.07 * age;
  float e = (x + 0.6 * w) / w;
  return live * exp(-e * e) * cos(x * 6.2831853 / (0.11 + 0.05 * age)) / (1.0 + 1.6 * age);
}
float rippleHeight(vec2 q, float t) {
  vec2 v = q * vec2(1.0, 1.55) + vec2(u_seed * 3.7, u_seed * 8.3);
  float h = (0.2 + 0.8 * u_param.x) * (0.06 * noise(v + vec2(t, 0.6 * t)) + 0.022 * noise(v * 2.2 + vec2(5.0 - 1.4 * t, t)));
  float k = 0.04 * u_param.y;
  h += k * (rippleRing(q, u_tap1) + rippleRing(q, u_tap2) + rippleRing(q, u_tap3) + rippleRing(q, u_tap4));

  // A moving finger pushes a curved wave ahead of it, with a second, weaker one behind,
  // and leaves a shallow furrow along the chain that follows it.
  vec2 head = rippleAt(u_trail1.xy);
  vec2 back = rippleAt(u_trail5.xy);
  vec2 move = head - back;
  float speed = length(move);
  float push = u_trail1.z * u_trail5.z * u_trail5.z * smoothstep(0.004, 0.1, speed);
  vec2 dir = move / max(speed, 0.0001);
  vec2 d = q - head;
  float along = dot(d, dir);
  float across = dir.x * d.y - dir.y * d.x;
  float x = along - 0.05 + 2.6 * across * across;
  float bow = exp(-x * x / 0.0011) * cos(x * 70.0) * exp(-across * across / 0.03) * smoothstep(-0.32, -0.02, along);
  vec2 d3 = q - rippleAt(u_trail3.xy);
  vec2 d6 = q - rippleAt(u_trail6.xy);
  float furrow = exp(-dot(d, d) / 0.003) + 0.7 * u_trail3.z * exp(-dot(d3, d3) / 0.004) + 0.45 * u_trail6.z * exp(-dot(d6, d6) / 0.006);
  return h + k * (1.1 * push * bow - (0.25 + 0.45 * push) * u_trail1.z * furrow);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.045;
  float e = 0.012;
  float h0 = rippleHeight(p, t);
  float hx1 = rippleHeight(p + vec2(e, 0.0), t);
  float hx2 = rippleHeight(p - vec2(e, 0.0), t);
  float hy1 = rippleHeight(p + vec2(0.0, e), t);
  float hy2 = rippleHeight(p - vec2(0.0, e), t);
  vec2 g = vec2(hx1 - hx2, hy1 - hy2) / (2.0 * e);
  float bend = -(hx1 + hx2 + hy1 + hy2 - 4.0 * h0) / (e * e);

  vec3 n = normalize(vec3(-g * 2.6, 1.0));
  vec3 light = normalize(vec3(-0.3, -0.5, 0.82));
  float lit = dot(n, light) - light.z;
  // Slopes turned away darken less than the others brighten: no dark smudges on calm water.
  lit = max(lit, 0.0) + 0.5 * min(lit, 0.0);
  vec3 mid = normalize(light + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mid), 0.0);
  float spec = 0.5 * pow(facing, 18.0) + 0.7 * pow(facing, 120.0);

  // The floor of the pool, seen through the surface, so it shifts where the surface tilts.
  vec2 seen = p - 0.5 * g;
  float floorTone = mix(0.5, 0.42, u_dark) + 0.14 * (uv.y - 0.5) + 0.16 * noise(seen * 0.8 + vec2(u_seed * 2.1 + 3.0, 0.5 * t));
  float way = 2.0 * u_dark - 1.0;
  // A crest gathers the light on the floor below it, a trough spreads it.
  float gather = clamp(bend * 0.035, -1.0, 1.0);
  vec3 c = ramp(floorTone + way * (mix(0.3, 0.42, u_dark) * lit + 0.16 * gather));
  float shine = clamp(u_param.z * (mix(1.15, 1.0, u_dark) * spec + 0.25 * max(gather, 0.0)), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.97), shine);
  c.yz *= 1.0 - 0.5 * shine;
  return vec4(c, 1.0);
}`,
};
