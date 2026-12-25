/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A soft satin sheet in long slack folds, lit from the top start corner. The finger
 * dents it and gathers small folds around itself, a drag pulls the fabric
 * along, and it swings back when let go. For a hero, a large card, a sheet or
 * drawer that is pulled, or the surface behind something that is pressed.
 */
export const cloth: ShaderDefinition<"fold" | "puff" | "sheen"> = {
  name: "cloth",
  kind: "field",
  resolution: 1,
  uses: ["noise", "rotate", "ramp"],
  params: {
    fold: { default: 110, min: 48, max: 280 },
    puff: { default: 0.6, min: 0, max: 1 },
    sheen: { default: 0.6, min: 0, max: 1 },
  },
  still: 8,
  grain: 0.1,
  input: ["pointer", "trail"],
  source: `
vec2 clothAt(vec2 place) {
  return rotate((place - 0.5) * u_size, -u_angle) / u_scale;
}
// Height of the fabric at a place in pixels. 'sway' is the slow drift of the folds, the same for the whole neighborhood.
float clothHeight(vec2 q, vec2 sway, vec2 hand, vec2 pull, float press) {
  float size = u_param.x;
  float tip = 36.0 + 0.25 * size;
  vec2 d = q - hand;
  float far = dot(d, d);
  float grip = exp(-far / (5.0 * tip * tip));
  // The fabric under the finger goes with it, and what lies around is drawn in a little.
  vec2 at = q - pull * grip - 0.16 * press * d * exp(-far / (2.4 * tip * tip)) + sway;
  // Long soft folds across the sheet, with a slack billow under them.
  vec2 w = at / size + vec2(u_seed * 3.3, u_seed * 7.1);
  float cushion = 0.5 + 0.5 * noise(w * vec2(0.36, 1.9)) + 0.4 * noise(w * vec2(0.5, 0.6) + 3.1);
  // Small folds that run out from a finger that presses.
  vec2 away = d / max(sqrt(far), 0.001);
  float folds = noise(away * 1.1 + at / (3.2 * tip) + vec2(u_seed * 4.0, 1.3)) * exp(-far / (6.0 * tip * tip)) * smoothstep(0.0, 1.6 * tip * tip, far);
  float dent = exp(-far / (1.1 * tip * tip));
  return (0.25 + 0.75 * u_param.y) * cushion * (1.0 - 0.55 * press * dent) - 0.45 * press * dent + 0.15 * press * folds;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  t *= 0.04;
  float size = u_param.x;
  vec2 v = px / size * 0.5 + vec2(u_seed * 3.3, u_seed * 7.1);
  vec2 sway = 0.35 * size * vec2(noise(v + vec2(t, 0.0)), noise(v + vec2(5.2, -t)));
  vec2 hand = clothAt(u_pointer.xy);
  float here = clamp(u_pointer.z, 0.0, 1.0);
  float hold = clamp(u_hold, -0.4, 1.4);
  float press = here * (0.45 + 0.55 * hold);
  // How far the finger is ahead of the end of its chain: the pull. It ends by itself when the finger rests.
  vec2 pull = 0.9 * (hand - clothAt(u_trail6.xy)) * here + 0.12 * size * clamp(u_velocity, -1.0, 1.0);

  float e = 0.02 * size;
  float h0 = clothHeight(px, sway, hand, pull, press);
  vec2 g = vec2(clothHeight(px + vec2(e, 0.0), sway, hand, pull, press) - clothHeight(px - vec2(e, 0.0), sway, hand, pull, press),
    clothHeight(px + vec2(0.0, e), sway, hand, pull, press) - clothHeight(px - vec2(0.0, e), sway, hand, pull, press)) * size / (2.0 * e);
  vec3 n = normalize(vec3(-g * 0.55, 1.0));
  vec3 light = normalize(vec3(-0.4, -0.6, 0.7));
  float lit = dot(n, light) - light.z;
  vec3 mid = normalize(light + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mid), 0.0);
  // Satin: a wide soft sheen with a brighter line in it.
  float sheen = u_param.z * (0.4 * pow(facing, 5.0) + 0.6 * pow(facing, 36.0));
  // What lies deep gets less light.
  float seam = smoothstep(0.5, -0.1, h0);

  float way = 2.0 * u_dark - 1.0;
  float tone = mix(0.44, 0.52, u_dark) + 0.07 * (uv.y - 0.5) + way * (mix(0.4, 0.5, u_dark) * lit - 0.05 * seam);
  vec3 c = ramp(tone);
  c.x = mix(c.x, max(c.x, mix(0.985, 0.9, u_dark)), clamp(sheen, 0.0, 1.0) * mix(0.75, 0.6, u_dark));
  c.yz *= 1.0 - 0.3 * clamp(sheen, 0.0, 1.0);
  return vec4(c, 1.0);
}`,
};
