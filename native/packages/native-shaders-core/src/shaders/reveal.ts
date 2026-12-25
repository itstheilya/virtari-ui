/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A liquid front that spreads from one place until it covers the box: for
 * opening a page from the control that was pressed, or for changing the theme.
 * The front is a lit wave with a second, lower one behind it; behind that it
 * settles to the flat ground color, so the new screen can be shown under it and
 * the shader removed. Drive progress from a spring or a timed curve: nothing is
 * drawn at 0, and at 1 the whole box is the ground at full alpha. x and y are
 * where it starts. softness 0 is a sharp liquid lip, 1 a broad soft swell.
 * Set \`--shader-ground\` to the surface of the screen that comes in.
 */
export const reveal: ShaderDefinition<"progress" | "x" | "y" | "softness"> = {
  name: "reveal",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    progress: { default: 0.45, min: 0, max: 1 },
    x: { default: 0.5, min: 0, max: 1 },
    y: { default: 0, min: 0, max: 1 },
    softness: { default: 0.35, min: 0, max: 1 },
  },
  still: 3,
  source: `
float revealBell(float x) {
  return exp(-x * x);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float soft = u_param.w;
  vec2 from = u_param.yz * u_size;
  vec2 v = uv * u_size - from;
  float far = length(max(from, u_size - from));
  float dist = length(v);
  vec2 dir = v / max(dist, 0.001);

  // Not a circle: one broad lobe and a pair of smaller ones turn slowly, and the rim breathes.
  float turn = 0.12 * t + u_seed * 2.4;
  vec2 one1 = vec2(cos(turn), sin(turn));
  vec2 two = vec2(cos(1.9 - 0.7 * turn), sin(1.9 - 0.7 * turn));
  float pair = dot(dir, two);
  float lobe = 0.5 * dot(dir, one1) + 0.25 * (2.0 * pair * pair - 1.0) + 0.2 * noise(dir * 0.9 + vec2(u_seed * 5.0, 0.2 * t));
  float wide = 0.22;
  float reach = dist * (1.0 - wide * lobe);

  float band = (0.09 + 0.25 * soft) * far + 16.0;
  float front = u_param.x * (far * (1.0 + wide) + band + 4.0 * one) - 2.0 * one;
  float b = front - reach;
  float cover = smoothstep(-one, one + 0.4 * soft * soft * band, b);

  // The wave: high at the lip, a second lower crest behind it, then flat ground.
  float k = clamp(b / band, 0.0, 1.0);
  float crest = pow(1.0 - k, 1.25);
  float second = revealBell((k - 0.56) / 0.1);
  float height = crest + 0.2 * second;
  float e = clamp(b / (0.32 * band), 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = vec3(dir * (1.0 - e), z);
  vec3 lamp = vec3(-0.42, -0.62, 0.66);
  float lit = dot(n, lamp) - lamp.z;
  float way = 2.0 * u_dark - 1.0;
  float fade = smoothstep(1.0, 0.72, k);
  vec3 c = ramp(clamp(0.86 * height + way * 0.16 * lit * crest, 0.0, 1.0) * fade);
  float inner = (1.0 - e) * smoothstep(0.0, 0.3, e);
  c.x += 0.08 * inner;
  c.yz *= 1.0 + 0.3 * inner;
  float line = revealBell((b - 0.07 * band) / (0.035 * band + 0.6)) * (0.5 + 0.5 * max(dot(dir, normalize(lamp.xy)), 0.0));
  float shine = clamp((0.7 * line + 0.25 * revealBell((k - 0.5) / 0.035)) * (1.0 - 0.8 * soft), 0.0, 1.0);
  c.x = mix(c.x, max(c.x, 0.97), shine);
  c.yz *= 1.0 - 0.5 * shine;
  return vec4(c, cover);
}`,
};
