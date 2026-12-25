import { Skia, type SkRuntimeEffect } from "react-native-skia";

/**
 * The picture of the old content. It is bent and blurred where the wave passes,
 * cut along the front, and drawn in towards the press before a band leaves. The
 * shapes and strengths are those of the web. `surgeFront` and `burstFront` say where the front is.
 */
const SOURCE = `
uniform shader image;
uniform float2 size;
uniform float2 origin;
// 0 top, 1 bottom, 2 left, 3 right, 4 a front that leaves one place.
uniform float side;
uniform float middle;
uniform float front;
uniform float soft;
// The outline of that front: left, top, right, bottom, and its round corners.
uniform float4 outline;
uniform float round1;
// Its width, how far it pushes and how much it blurs.
uniform float3 band;
uniform float lean;
uniform float rim;
uniform float corner;

float bell(float x) { return exp(-x * x); }

half4 main(float2 p) {
  float2 from = p - origin;
  float far = max(length(from), 0.001);
  float2 away = from / far;
  float2 move = float2(0.0);
  float blur = 0.0;
  float kept;
  if (side > 3.5) {
    float2 there = p - 0.5 * (outline.xy + outline.zw);
    float2 q = abs(there) - 0.5 * (outline.zw - outline.xy) + round1;
    float bow = length(max(q, float2(0.0)));
    float off = bow + min(max(q.x, q.y), 0.0) - round1;
    kept = off / max(soft, 0.001);
    off /= band.x;
    // Straight away from the outline: along the round corner, or along the nearer side.
    float2 out1 = bow > 0.0 ? max(q, float2(0.0)) / bow : (q.x > q.y ? float2(1.0, 0.0) : float2(0.0, 1.0));
    move = -sign(there) * out1 * band.y * (off > 0.0 ? bell(off / 0.85) : bell(off / 0.8) * min(1.0, bow / (0.3 * round1 + 1.0)));
    blur = band.z * bell(off / (off > 0.0 ? 0.6 : 0.7));
  } else {
    bool across = side > 1.5;
    float along = across ? p.x / size.x : p.y / size.y;
    if (side == 1.0 || side == 3.0) along = 1.0 - along;
    float over = (across ? p.y / size.y : p.x / size.x) - middle;
    // The bow of the band in surge.ts.
    kept = (along - front + 0.32 * (sqrt(0.09 + over * over) - 0.3)) / soft;
    float reach = 0.72 * min(size.x, size.y);
    float push = far / reach * exp(1.0 - far / reach);
    move = away * push * lean * reach * 0.0589;
    blur = 5.0 * lean * push * push * min(1.0, far / reach);
  }
  kept = clamp(0.5 + 0.5 * kept, 0.0, 1.0);
  if (kept <= 0.0) return half4(0.0);
  // The border of a box keeps its place, round corners included.
  float2 edge = abs(p - 0.5 * size) - 0.5 * size + corner;
  float inside = corner - length(max(edge, float2(0.0))) - min(max(edge.x, edge.y), 0.0);
  float inner = rim > 0.0 ? clamp((inside - rim) / 12.0, 0.0, 1.0) : 1.0;
  move *= inner;
  blur *= inner;
  half4 color = image.eval(p + move);
  if (blur > 0.4) {
    // Points of a spiral, close enough together that no line is seen twice.
    float4 sum = float4(color);
    float whole = 1.0;
    float2 way = float2(1.0, 0.0);
    for (int i = 1; i < 20; i++) {
      way = float2(way.x * -0.7374 - way.y * 0.6755, way.x * 0.6755 + way.y * -0.7374);
      float out1 = sqrt(float(i) / 19.0) * 1.9;
      float weight = exp(-0.5 * out1 * out1);
      sum += weight * float4(image.eval(p + move + way * out1 * blur));
      whole += weight;
    }
    color = half4(sum / whole);
  }
  return color * half(kept);
}`;

let made: SkRuntimeEffect | null | undefined;
/** Compiled on first use. `null` where the device cannot. */
export function bend(): SkRuntimeEffect | null {
  if (made === undefined) {
    try { made = Skia.RuntimeEffect.Make(SOURCE); } catch { made = null; }
    if (!made) console.error("The wave of Virtari did not compile. The content changes in one step instead.");
  }
  return made;
}
