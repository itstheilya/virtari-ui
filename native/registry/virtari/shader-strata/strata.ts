/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * Soft dunes behind each other with haze between them. Scrolling moves the
 * near ones further than the far ones, and the light behind them rises with
 * it. For a hero, the foot of a page or a wide section band.
 */
export const strata: ShaderDefinition<"relief" | "haze" | "parallax"> = {
  name: "strata",
  kind: "field",
  resolution: 1.25,
  uses: ["noise", "ramp"],
  input: ["scroll"],
  params: {
    /** Height of the dunes. */
    relief: { default: 0.5, min: 0, max: 1 },
    /** How much haze lies between the layers. */
    haze: { default: 0.6, min: 0, max: 1 },
    /** How far scrolling moves the layers against each other. */
    parallax: { default: 0.5, min: 0, max: 1 },
  },
  still: 10,
  grain: 0.1,
  source: `
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float place = u_scroll.x - 0.5;
  float speed = u_scroll.y;
  float rush = abs(speed);
  // Heights are parts of the box. In a tall box the dunes keep some of their size.
  float unit = mix(min(u_size.x, u_size.y) / u_size.y, 1.0, 0.35);
  float aa = 1.2 / (u_density * u_size.y);
  float y = uv.y;
  // The light: a band behind the dunes that rises as the box moves up the screen. No disc.
  float lamp = 0.42 - 0.4 * place + 0.05 * sin(p.x * 1.4 + u_seed * 3.0 + 1.0);
  float off = (y - lamp) / mix(0.3, 0.4, rush) * mix(1.0, 0.72, step(y, lamp) * u_dark);
  float band = exp(-off * off) * (1.0 + 0.25 * rush);
  float sky = mix(0.04 + 0.14 * band, 0.07 + 0.56 * band, u_dark);
  float x = sky;
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float k = n / 5.0;
    float rate = mix(0.1, 1.0, k * k);
    float base = mix(0.4, 0.98, k) - rate * ((0.2 + 0.5 * u_param.z) * place + 0.08 * speed);
    float f = mix(1.5, 0.55, k);
    float at = p.x * f + n * 7.31 + u_seed * 5.7 + t * 0.006 * (0.3 + rate);
    float broad = noise(vec2(at, n * 3.7 + t * 0.012));
    float fold = noise(vec2(at * 2.1 + 5.0, n * 1.3 - t * 0.012));
    // A dune has a crest line: rounded on top, but not a sine.
    float h = 0.75 * broad + 0.45 * (0.5 - sqrt(fold * fold + 0.03));
    float ridge = base - unit * (0.05 + 0.34 * u_param.x) * mix(0.5, 1.0, k) * (h + 0.25) * (1.0 - 0.2 * rush);
    float d = y - ridge;
    float soft = mix(0.02, 0.0025, k) * unit + aa;
    float cover = smoothstep(-soft, soft, d);
    float deep = max(d, 0.0) / (unit * mix(0.13, 0.3, k));
    float fog = (1.0 - exp(-2.4 * deep)) * mix(1.0, mix(0.42, 0.7, u_dark), k) * (0.3 + 0.7 * u_param.y) * (1.0 + 0.3 * rush);
    float crest = mix(0.24 + 0.7 * k, 0.36 - 0.27 * k, u_dark);
    float mist = mix(0.08 + 0.1 * k, mix(0.64, 0.46, k), u_dark);
    // The crest catches the light where the band is behind it.
    float near = (ridge - lamp) / 0.34;
    float glint = exp(-near * near) * exp(-deep * 7.0) * (0.5 + 0.5 * k);
    float tone = mix(crest, mist, min(fog, 1.0)) + mix(-0.12, 0.2, u_dark) * glint;
    x = mix(x, tone, cover);
  }
  return vec4(ramp(x), 1.0);
}`,
};
