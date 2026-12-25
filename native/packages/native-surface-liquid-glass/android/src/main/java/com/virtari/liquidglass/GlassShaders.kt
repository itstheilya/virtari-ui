/*
 * The lens of Virtari's liquid glass, in AGSL.
 *
 * Adapted from liquid-glass-native (MIT, Copyright (c) 2026 the liquid-glass-native contributors), a port of
 * Liquid Glass UI (MIT, Copyright (c) 2026 Bilal Abdullah Gürşen, https://github.com/bilalgursen/liquid-glass).
 * The bezel bend is from Glisse (MIT, Copyright (c) 2026 Kelvin Zhang, https://github.com/0kzh/glisse).
 * See native/THIRD_PARTY_NOTICES.md.
 *
 * Kept from the kit: the shape, the bevel, the three bends (edge, bezel, radial), the inner shading, the rim
 * light, the fresnel, the light of a press, the rim's colour pick and the lens's shadow, with the kit's values.
 * Left out: droplets, melting neighbours, the page sweep and the picture of the surroundings.
 * One small program per piece, all lengths in device px.
 */
package com.virtari.liquidglass

internal object GlassTone {
  // Mirrored in src/AndroidGlass.tsx (GLASS_TONE); test/androidTone.test.ts fails when the two differ.
  const val GAMMA = 2.2f
  /** Light glass: no point of the picture stays darker than this luminance. */
  const val LIGHT_FLOOR = 0.33f
  /** Dark glass: no point stays brighter than this. */
  const val DARK_CEILING = 0.105f
  /** The curve leaves the picture alone this far from the floor or ceiling, and is smooth between. */
  const val LIGHT_KNEE = 0.12f
  const val DARK_KNEE = 0.05f
}

/** How much of its own colour each piece carries (the web's parts.ts). */
internal object GlassCover {
  const val CONTROL = 0.14f
  const val CARD = 0.2f
  const val PANE = 0.62f
  const val NOTICE = 0.7f
  const val SHEET = 0.74f
  // The blur of what lies behind a piece that opens over the page (a gaussian deviation in dp).
  const val PANE_BLUR = 12f
  const val NOTICE_BLUR = 14f
  const val SHEET_BLUR = 18f
  // Clear glass over text: the share it takes, and the blur of what lies behind (a gaussian deviation in dp).
  const val CONTROL_TEXT = 0.55f
  const val CONTROL_TEXT_BLUR = 5f
  const val CARD_TEXT = 0.7f
  const val CARD_TEXT_BLUR = 7f
}

internal object GlassShaders {
  private const val HEAD = """
uniform shader content;
uniform float2 uSize;
uniform float2 uCenter;
uniform float2 uHalf;
uniform float4 uCorners;
uniform float4 uTint;
uniform float4 uDye;
uniform float3 uTone;

float roundRect(float2 p, float2 b, float r) {
  float2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float body(float2 p, float4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
// What lies behind, at a point of the layer. Where nothing was painted it is the surface colour.
float3 back(float2 q) {
  float4 c = float4(content.eval(clamp(q, float2(0.5), uSize - float2(0.5))));
  return c.rgb + (1.0 - c.a) * uTint.rgb;
}
float3 split(float2 at, float2 bend, float k) {
  return float3(back(at + bend * (1.0 + k)).r, back(at + bend).g, back(at + bend * (1.0 - k)).b);
}
float dim1(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
float3 dim3(float3 k) { return pow(clamp(k, 0.0, 1.0), float3(1.0 / 2.2)); }
// Readable by construction: light glass lifts what is darker than a floor, dark glass lowers what is
// brighter than a ceiling, and the rest of the picture is left as it is. uTone: the floor or ceiling
// (luminance), the knee, 1 = dark.
float3 tone(float3 c) {
  float3 l = pow(max(c, 0.0), float3(${GlassTone.GAMMA}));
  float y = dot(l, float3(0.2126, 0.7152, 0.0722));
  float d = uTone.z > 0.5 ? uTone.x - y : y - uTone.x;
  float w = uTone.y;
  float s = d >= w ? d : (d <= -w ? 0.0 : (d + w) * (d + w) / (4.0 * w));
  if (uTone.z > 0.5) l *= (uTone.x - s) / max(y, 1e-5);
  else l += (1.0 - l) * (uTone.x + s - y) / max(1.0 - y, 1e-5);
  return pow(clamp(l, 0.0, 1.0), float3(1.0 / ${GlassTone.GAMMA}));
}
float3 dyed(float3 c) {
  return mix(mix(c, uTint.rgb, uTint.a), uDye.rgb, uDye.a);
}
"""

  /** The bevel, the shading inside the rim, and the lights. Wants d, p, dir, glass, uBevel, uUnit, uStrength. */
  private const val SHADE_UNIFORMS = """
uniform float uUnit;
uniform float uBevel;
uniform float uStrength;
uniform float4 uGlow;
uniform float2 uWhite;

// The light of a press brightens what is there and keeps its colour, with a soft white over it.
float3 pressed(float3 c, float2 p) {
  if (uGlow.w <= 0.0 && uWhite.y <= 0.0) return c;
  float2 gd = (p - uGlow.xy) / max(uGlow.z, 1.0);
  float l = max(dot(c, float3(0.2126, 0.7152, 0.0722)), 1e-4);
  c *= pow(l, 1.0 / (1.0 + uGlow.w * exp(-dot(gd, gd)))) / l;
  return mix(c, float3(1.0), min(uWhite.y * max(1.0 - length(p - uGlow.xy) / max(uWhite.x, 1.0), 0.0), 1.0));
}
float height(float d) {
  float t = pow(clamp(-d / uBevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
"""

  // Before the tone: the top reflection and the shading just inside the rim.
  private const val SHADE = """
  float ny = p.y / uHalf.y;
  float nx = p.x / uHalf.x;
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float top = (1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * 0.18 * uStrength + 0.02 * uStrength;
  glass *= dim3(1.0 - float3(1.0, 1.0, 0.72) * top);
  float inner = 0.1 * uStrength;
  glass *= dim1(1.0 - smoothstep(uBevel * -0.19, uBevel * -0.024, d) * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  glass *= dim1(1.0 - smoothstep(uBevel * -0.73, uBevel * -0.13, d) * left * inner * 2.0);
  float ringAt = (d + uBevel * 0.45) / (uBevel * 0.26);
  glass *= dim1(1.0 - exp(-ringAt * ringAt) * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);
"""

  // After the tone: the rim light, the fresnel and the caustic. Wants rimCol.
  private const val LIGHTS = """
  float2 grad = float2(height(dx) - h, height(dy) - h) / e;
  float normalZ = 1.0 / sqrt(1.0 + dot(grad, grad) * 1764.0 * uUnit * uUnit);
  float fresnel = pow(clamp(1.0 - normalZ, 0.0, 1.0), 6.0);
  float rimW = max(1.1, uUnit);
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(d + rimW * 1.8));
  float fall = exp(-(p.y / (30.0 * uUnit)) * (p.y / (30.0 * uUnit)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  glass += rimCol * (rimLine * studio * 0.55 * uStrength + fresnel * right * 0.02 * step(0.001, uStrength));
  glass += float3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, 1.0 - h) * down * 0.08 * uStrength;
"""

  // The edge bend follows a shape whose corners are at least as round as the bend is deep (uBand):
  // on the real corners its direction would break along the diagonals.
  private const val EDGE = """
uniform float uBand;
uniform float4 uField;
uniform float uRefract;
uniform float uSplit;
"""

  private const val EDGE_BEND = """
  float fd = body(p, uField);
  float2 way = normalize(float2(body(p + float2(e, 0.0), uField) - fd, body(p + float2(0.0, e), uField) - fd) + 1e-6);
  float2 bend = -way * uRefract * pow(1.0 - smoothstep(0.0, uBand, -fd), 1.6);
"""

  private const val OPEN = """
half4 main(float2 px) {
  float2 p = px - uCenter;
  float d = body(p, uCorners);
  float mask = 1.0 - smoothstep(-0.75, 0.75, d);
"""

  private const val SLOPE = """
  float e = max(1.25 * uUnit, 1.0);
  float dx = body(p + float2(e, 0.0), uCorners);
  float dy = body(p + float2(0.0, e), uCorners);
  float2 dir = normalize(float2(dx - d, dy - d) + 1e-6);
  float h = height(d);
"""

  /** A button, a field, a track, a bar: clear, bent along the rim. */
  val CONTROL = HEAD + SHADE_UNIFORMS + EDGE + OPEN + """
  if (mask <= 0.0) return half4(0.0);
""" + SLOPE + EDGE_BEND + """
  float3 glass = dyed(split(px, bend, uSplit));
""" + SHADE + """
  // Dark glass takes the light of a press under the tone, so its ink stays readable; light glass over it.
  glass = uTone.z > 0.5 ? tone(pressed(glass, p)) : pressed(tone(glass), p);
  float3 rimCol = float3(1.0);
""" + LIGHTS + """
  return half4(half3(clamp(glass, 0.0, 1.0) * mask), half(mask));
}
"""

  /** A card or a panel: a bezel that pulls the page in and splits its colours. uBezel: its width, the pull at the edge, the split. */
  val CARD = HEAD + SHADE_UNIFORMS + """
uniform float3 uBezel;
uniform float4 uField;
""" + OPEN + """
  if (mask <= 0.0) return half4(0.0);
""" + SLOPE + """
  float fd = body(p, uField);
  float2 way = normalize(float2(body(p + float2(e, 0.0), uField) - fd, body(p + float2(0.0, e), uField) - fd) + 1e-6);
  float x = clamp(-d / max(uBezel.x, 1e-3), 0.0, 1.0);
  float2 pull = -way * uBezel.y * (1.0 - sqrt((2.0 - x) * x));
  float3 glass = dyed(x < 1.0 ? split(px, pull, uBezel.z) : back(px));
""" + SHADE + """
  // Dark glass takes the light of a press under the tone, so its ink stays readable; light glass over it.
  glass = uTone.z > 0.5 ? tone(pressed(glass, p)) : pressed(tone(glass), p);
  float3 rimCol = float3(1.0);
""" + LIGHTS + """
  return half4(half3(clamp(glass, 0.0, 1.0) * mask), half(mask));
}
"""

  /** What opens over the page: frosted (the picture arrives blurred), bent towards the centre at the rim, more vivid. */
  val PANE = HEAD + """
uniform float2 uRadial;
uniform float uDepth;
""" + OPEN + """
  if (mask <= 0.0) return half4(0.0);
  float k = pow(clamp(1.0 + d / uDepth, 0.0, 1.0), 12.0);
  float3 glass = back(px - p / max(length(p), 1e-4) * k * uRadial);
  glass = max(mix(float3(dot(glass, float3(0.2126, 0.7152, 0.0722))), glass, 1.5), 0.0);
  glass = tone(dyed(glass));
  return half4(half3(clamp(glass, 0.0, 1.0) * mask), half(mask));
}
"""

  /**
   * The drop a selection becomes: it magnifies, bends deep at the rim, takes the colour of what the rim
   * faces and casts a shadow. uLens: the magnification, the mirror's depth, how far the rim looks.
   * uShadow: its strength, softness and offset.
   */
  val LENS = HEAD + SHADE_UNIFORMS + EDGE + """
uniform float3 uLens;
uniform float3 uShadow;
""" + OPEN + """
  float4 fallen = float4(0.0);
  if (uShadow.x > 0.0) {
    float edge = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
    float fade = smoothstep(-0.1, 0.9, p.y / uHalf.y) * 0.92 + 0.08;
    float near = 1.0 - smoothstep(-6.0 * uUnit, uShadow.y, body(p - float2(0.0, uShadow.z), uCorners));
    float far = 1.0 - smoothstep(-10.0 * uUnit, uShadow.y * 1.5, body(p - float2(0.0, uShadow.z * 1.6), uCorners));
    float sh = clamp((near + far) * uShadow.x * fade * smoothstep(-4.0 * uUnit, 14.0 * uUnit, d), 0.0, 0.85) * smoothstep(0.0, 14.0, edge);
    fallen = float4(0.0, 0.0, 0.0, 1.0 - dim1(1.0 - sh));
  }
  if (mask <= 0.0) return half4(fallen);
""" + SLOPE + EDGE_BEND + """
  float3 glass = dyed(split(uCenter + p / (uLens.x * h + 1.0), bend, uSplit));
""" + SHADE + """
  // Dark glass takes the light of a press under the tone, so its ink stays readable; light glass over it.
  glass = uTone.z > 0.5 ? tone(pressed(glass, p)) : pressed(tone(glass), p);
  // The rim mirrors what it faces where that differs from what the lens lies on.
  float into = clamp(-d / max(uLens.y, 1e-3), 0.0, 1.0);
  float2 rimAt = px - dir * d;
  float look = uLens.z * (1.0 - into);
  float3 seen = back(rimAt + dir * look * 0.45) * 0.5 + back(rimAt + dir * look) * 0.5;
  float3 under = back(rimAt - dir * min(look * 0.7, min(uHalf.x, uHalf.y)));
  float seenMax = max(max(seen.r, seen.g), seen.b);
  float3 bounce = mix(float3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax));
  float3 rimCol = mix(mix(float3(1.0), bounce, down * 0.6), bounce * 0.6, left * 0.85);
""" + LIGHTS + """
  float3 differs = (seen - under) * 1.8;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  float3 hue = differs / max(much, 1e-4);
  float mirror = min(max(rimLine, (1.0 - into) * 0.7 * smoothstep(0.0, rimW * 1.8, -d)), 1.0) * min(much, 1.0) * uStrength;
  glass *= 1.0 - max(-hue, 0.0) * mirror * 0.65;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;
  return half4(mix(fallen, float4(clamp(glass, 0.0, 1.0), 1.0), mask));
}
"""
}
