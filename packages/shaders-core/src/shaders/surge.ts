import type { ShaderDefinition } from "../types";

/** Milliseconds from the moment the front leaves until the last color has gone. */
export const SURGE_TIME = 2700;
/** How far the ends of the front trail its middle, and how narrow the band is. */
const CURVE = 0.16, TIGHT = 19;

/**
 * A broad band of color that crosses the box from one side, with its ends
 * behind its middle: the next page or theme is shown behind it. Drawn in two
 * steps. While `progress` is 0 it waits at the side, as bright as `light`; then
 * `progress` runs from 0 to 1 in equal steps over `SURGE_TIME`. `surgeFront`
 * says where the front is, to cut the old page along it.
 */
export const surge: ShaderDefinition<"progress" | "side" | "at" | "light"> = {
  name: "surge",
  kind: "field",
  resolution: 0.5,
  uses: ["noise"],
  params: {
    progress: { default: 0.2, min: 0, max: 1 },
    /** 0 top, 1 bottom, 2 start, 3 end. */
    side: { default: 0, min: 0, max: 3 },
    /** Where the middle of the front is, along its side. */
    at: { default: 0.5, min: 0, max: 1 },
    light: { default: 1, min: 0, max: 1 },
  },
  still: 2,
  source: `
vec3 surgeColor(float x) {
  x = clamp(x, 0.0, 1.0);
  // The same way in both themes: the deep color first, the light one where it ends in the dark.
  x = mix(1.0 - x, x, u_dark) * 2.0;
  vec3 c = mix(u_c2, u_c3, smoothstep(0.0, 1.0, x));
  return mix(c, u_c4, smoothstep(1.0, 2.0, x));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float side = u_param.y;
  bool across = side > 1.5;
  float along = across ? uv.x : uv.y;
  if (abs(side - 1.0) < 0.5 || side > 2.5) along = 1.0 - along;
  float over = (across ? uv.y : uv.x) - u_param.z;
  float left = 1.0 - u_param.x;
  float run = 1.0 - pow(max(left, 0.0), 2.4);

  // A bow without a corner anywhere: round at the middle and straight at the ends.
  float bow = sqrt(0.09 + over * over) - 0.3;
  float slope = 2.0 * ${CURVE.toFixed(2)} * over / (bow + 0.3) * (across ? u_size.x / u_size.y : u_size.y / u_size.x);
  float sway = 0.022 * noise(vec2(over * 1.7 + u_seed, 0.9 * u_param.x + 3.0)) * smoothstep(0.0, 0.2, run);
  float d = (along - 1.62 * run + 2.0 * ${CURVE.toFixed(2)} * bow + sway) / sqrt(1.0 + slope * slope);

  float band = exp(-d * d * ${TIGHT.toFixed(1)});
  float behind = max(-d, 0.0);
  float wake = 0.16 * smoothstep(0.0, 0.1, behind) * (1.0 - smoothstep(0.15, 0.75, behind));
  float halo = 0.07 * exp(-d * d * 2.5) * run * left * 4.0;
  float body = max(band, wake) + halo * (1.0 - band);
  float alpha = u_param.w * min(1.5 * pow(max(left, 0.0), 1.3), 1.0) * body;

  float drift = 0.1 * noise(vec2(over * 1.3 - u_param.x, along * 1.1 + u_seed));
  vec3 c = surgeColor(0.04 + 0.68 * along + 0.18 * over + drift + 0.35 * d);
  c.yz *= 1.12;
  // Light gathers on the crest.
  c.x += 0.07 * exp(-d * d * 90.0) * smoothstep(0.0, 0.15, run);
  return vec4(c, clamp(alpha, 0.0, 1.0));
}`,
};

/**
 * Where the middle of the front is and how far the change from old to new
 * reaches on either side of it, both as a share of the way across, and how much
 * the ends trail it. All of the old page is gone once `gone` is true.
 */
export function surgeFront(progress: number): { at: number; soft: number; gone: boolean } {
  "worklet";
  const at = 1.62 * (1 - Math.pow(Math.max(0, 1 - progress), 2.4)), soft = 0.17;
  return { at, soft, gone: at > 1 + 2 * 0.16 * 0.75 + soft };
}

/** How far the front is behind its middle, `over` away from it along the side. */
export function surgeBow(over: number): number {
  "worklet";
  return 2 * 0.16 * (Math.sqrt(0.09 + over * over) - 0.3);
}
