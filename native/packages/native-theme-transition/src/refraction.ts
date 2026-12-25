import { Skia, type SkRuntimeEffect } from "react-native-skia";
import type { Side } from "./geometry";

/**
 * The picture of the old theme, seen through a swell of water that crosses the
 * screen or a ring that spreads from a point. Behind the water the picture is
 * gone and the new theme shows. The water is a ridge with a lit and a shaded
 * side, its surface keeps changing, and red, green and blue bend by different amounts.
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
  float ripples;
  float band;
  float push;
  if (side > 3.5) {
    float2 from = p - origin;
    float far = max(length(from), 0.001);
    float reach = (length(max(origin, size - origin)) + 2.0) / 0.72;
    float radius = max(progress * reach, 0.5);
    float turn = atan(from.y, from.x);
    ahead = from / far;
    band = radius * 0.14;
    t = (far - radius * 0.86) / band;
    // Two patterns that turn against each other, so the crests move around the ring.
    ripples = 0.3 * sin(turn * 7.0 + progress * 5.0) + 0.2 * sin(turn * 12.0 + 1.7 - progress * 7.0);
    push = band * 0.45;
  } else {
    bool upright = side < 1.5;
    bool flip = side == 1.0 || side == 3.0;
    float depth = upright ? size.y : size.x;
    float across = upright ? p.y : p.x;
    float turn = (upright ? p.x / size.x : p.y / size.y) * 6.2832;
    float whole = clamp(depth * 0.34, 160.0, 320.0);
    band = whole / 2.0;
    t = ((flip ? depth - across : across) - (progress * (depth + whole) - band)) / band;
    float way = flip ? -1.0 : 1.0;
    ahead = upright ? float2(0.0, way) : float2(way, 0.0);
    // Two patterns that slide against each other, so the surface keeps changing.
    ripples = 0.3 * sin((turn + progress * 4.4) * 3.0) + 0.2 * sin((turn - progress * 3.5) * 5.0 + 1.7);
    push = whole * 0.22;
  }
  if (t <= -1.0) return half4(0.0);
  // The water is a raised ridge, which magnifies what is under it.
  float bend = fade(t) * (ripples - 0.45 * sin(3.1416 * t));
  float seen = t + bend * push / band;
  float2 move = ahead * bend * push;
  half3 color = half3(image.eval(p + move).r, image.eval(p + move * 1.12).g, image.eval(p + move * 1.24).b);
  float kept = smoothstep(0.0, 0.04, seen);
  // Light from the upper left: the slope that faces it is lit, the other is in shade.
  float light = abs(t) < 1.0 ? -0.96 * t * (1.0 - t * t) * dot(ahead, float2(-0.45, -0.89)) : 0.0;
  float shade = abs(light);
  half3 tone = half3(light > 0.0 ? 1.0 : 0.0);
  return half4(color * kept * (1.0 - shade) + tone * shade, kept * (1.0 - shade) + shade);
}`;

let made: SkRuntimeEffect | null | undefined;
/** Compiled on first use. `null` where the device cannot, and then the plain outline is used. */
export const refraction = () => (made === undefined ? (made = Skia.RuntimeEffect.Make(SOURCE)) : made);

export const sideIndex = (effect: "water" | "droplet", side: Side) => (effect === "droplet" ? 4 : ["top", "bottom", "left", "right"].indexOf(side));
