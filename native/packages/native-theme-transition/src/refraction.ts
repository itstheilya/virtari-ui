import { Skia, type SkRuntimeEffect } from "react-native-skia";
import type { Side } from "./geometry";

/**
 * The picture of the old theme, seen through a swell of water that crosses the
 * screen or a ring that spreads from a point. Behind the water the picture is
 * gone and the new theme shows. Red, green and blue bend by different amounts.
 * The shapes and strengths are those of the web's `water` and `droplet`.
 */
const SOURCE = `
uniform shader image;
uniform float2 size;
uniform float2 origin;
uniform float progress;
uniform float side;

float fade(float t) { float k = 1.0 - t * t; return abs(t) < 1.0 ? k * k : 0.0; }

half4 main(float2 p) {
  float2 ahead;
  float t;
  float swell;
  float band;
  float push;
  if (side > 3.5) {
    float2 from = p - origin;
    float far = max(length(from), 0.001);
    float reach = (length(max(origin, size - origin)) + 2.0) / 0.76;
    float radius = max(progress * reach, 0.5);
    float turn = atan(from.y, from.x);
    ahead = from / far;
    band = radius * 0.12;
    t = (far - radius * 0.88) / band;
    swell = 0.5 * sin(turn * 7.0 + 1.0) + 0.3 * sin(turn * 13.0);
    push = band * 0.4;
  } else {
    bool upright = side < 1.5;
    bool flip = side == 1.0 || side == 3.0;
    float depth = upright ? size.y : size.x;
    float across = upright ? p.y : p.x;
    float turn = (upright ? p.x / size.x : p.y / size.y) * 6.2832;
    float whole = clamp(depth * 0.3, 140.0, 280.0);
    band = whole / 2.0;
    t = ((flip ? depth - across : across) - (progress * (depth + whole) - band)) / band;
    float way = flip ? -1.0 : 1.0;
    ahead = upright ? float2(0.0, way) : float2(way, 0.0);
    swell = 0.6 * sin(turn * 1.5 + 0.6) + 0.3 * sin(turn * 4.0 + 2.1);
    push = whole * 0.26;
  }
  if (t <= -1.0) return half4(0.0);
  float bend = fade(t) * (swell * 0.7 - 0.5 * sin(3.1416 * t));
  float seen = t + bend * push / band;
  float2 move = ahead * bend * push;
  half3 color = half3(image.eval(p + move).r, image.eval(p + move * 1.12).g, image.eval(p + move * 1.24).b);
  float kept = smoothstep(0.0, 0.04, seen);
  float light = 0.45 * exp(-(seen * seen) / 0.0049);
  return half4(color * kept + light, max(kept, light));
}`;

let made: SkRuntimeEffect | null | undefined;
/** Compiled on first use. `null` where the device cannot, and then the plain outline is used. */
export const refraction = () => (made === undefined ? (made = Skia.RuntimeEffect.Make(SOURCE)) : made);

export const sideIndex = (effect: "water" | "droplet", side: Side) => (effect === "droplet" ? 4 : ["top", "bottom", "left", "right"].indexOf(side));
