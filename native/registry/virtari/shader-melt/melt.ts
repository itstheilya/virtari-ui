/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A divider between two page sections: thick liquid that hangs from the top
 * edge and drips further while the box scrolls through the screen, with gloss
 * and a soft shadow. Transparent below the liquid.
 *
 * The top row is one flat color: palette color three (`u_c3`), blended towards
 * the ground by `strength`. Give the section above that color; with
 * `strength="vivid"` it is the third color of the palette exactly. Put the box
 * directly under that section, about 200 to 260 pixels high, with `grain={0}`.
 */
export const melt: ShaderDefinition<"reach" | "drips" | "thickness" | "gloss"> = {
  name: "melt",
  kind: "detail",
  uses: ["hash"],
  input: ["scroll"],
  params: {
    /** How far down the longest drips come. */
    reach: { default: 0.6, min: 0, max: 1 },
    /** How many drips hang in a row. */
    drips: { default: 0.5, min: 0, max: 1 },
    /** How thick the drips are. */
    thickness: { default: 0.5, min: 0, max: 1 },
    /** Strength of the highlights. */
    gloss: { default: 0.6, min: 0, max: 1 },
  },
  still: 5,
  grain: 0,
  source: `
float meltJoin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - 0.25 * h * h * k;
}
// Distance to the liquid in pixels, negative inside. q is from the top start corner.
float meltLiquid(vec2 q, float unit, float t) {
  float high = u_size.y;
  float place = u_scroll.x;
  float speed = u_scroll.y;
  float cell = unit * mix(0.66, 0.3, u_param.y);
  float wave = q.x / unit;
  float d = q.y - unit * (0.085 + 0.03 * sin(wave * 2.3 + u_seed * 4.0 + 0.2 * t) + 0.018 * sin(wave * 5.1 + 2.0 - 0.15 * t));
  float first = floor(q.x / cell);
  for (int j = -1; j < 2; j++) {
    float id = first + float(j);
    float r1 = hash(vec2(id, 3.7 + u_seed * 13.0));
    float r2 = hash(vec2(id, 9.1 + u_seed * 7.0));
    float r3 = hash(vec2(id, 5.3 + u_seed * 3.0));
    float cx = (id + 0.5 + 0.44 * (r1 - 0.5)) * cell;
    float rad = cell * (0.13 + 0.13 * r2) * (0.6 + 0.8 * u_param.z);
    float begin = 0.6 * r3;
    float run = smoothstep(begin - 0.3, begin + 0.5, place);
    float len = high * (0.1 + u_param.x * (0.08 + 0.74 * run * (0.4 + 0.6 * fract(r1 * 5.0 + r2))));
    len *= 1.0 + 0.28 * speed + 0.03 * sin(0.5 * t + 6.0 * r1);
    float slim = 1.0 - 0.22 * speed;
    float part = clamp(q.y / max(len, 1.0), 0.0, 1.0);
    float neck = rad * slim * mix(1.0, 0.5, smoothstep(0.05, 0.85, part));
    float stem = length(vec2(q.x - cx, max(q.y - len, 0.0))) - neck;
    float bulb = length((q - vec2(cx, len)) * vec2(1.0, 0.86 + 0.1 * speed)) - rad * 0.86 * mix(1.0, slim, 0.5);
    d = meltJoin(d, meltJoin(stem, bulb, rad * 1.3), cell * 0.3);
  }
  return d;
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float w = 0.75 / u_density;
  float unit = min(u_size.y, 0.62 * u_size.x) * u_scale;
  vec2 q = uv * u_size;
  float d = meltLiquid(q, unit, t);
  float h = max(1.0, 0.012 * unit);
  vec2 g = vec2(meltLiquid(q + vec2(h, 0.0), unit, t), meltLiquid(q + vec2(0.0, h), unit, t)) - d;
  g /= max(length(g), 0.0001);
  float cover = smoothstep(w, -w, d);

  // A rounded edge: flat in the middle, turning away over the last part.
  float bevel = 0.085 * unit;
  float e = clamp(-d / bevel, 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = vec3(g * (1.0 - e), z);
  vec3 lamp = vec3(-0.42, -0.62, 0.66);
  vec3 mirror = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float facing = max(dot(n, mirror), 0.0);
  float lit = dot(n, lamp) - lamp.z;
  float away = max(dot(g, -normalize(lamp.xy)), 0.0);
  // Nothing is lit in the first rows, so the top joins the section above.
  float low = smoothstep(1.5, 0.11 * unit, q.y);

  vec3 body = u_c3;
  body.x += low * (0.09 * lit + (0.05 + 0.1 * u_param.w) * smoothstep(0.15, 1.0, away * (1.0 - e)) * smoothstep(0.0, 0.3, e));
  float spec = low * u_param.w * (0.75 * smoothstep(0.955, 0.998, facing) + 0.22 * smoothstep(0.915, 0.99, facing));
  spec = clamp(spec, 0.0, 1.0);
  body = mix(body, vec3(mix(0.99, 0.96, u_dark), body.yz * 0.2), spec);

  float under = meltLiquid(q - vec2(0.03, 0.07) * unit, unit, t);
  float shadow = smoothstep(0.1 * unit, -0.05 * unit, under);
  shadow = shadow * shadow * mix(0.26, 0.42, u_dark);
  vec3 dark = vec3(max(u_ground.x - mix(0.55, 0.2, u_dark), 0.0), u_c3.yz * 0.6);
  return vec4(mix(dark, body, cover), cover + (1.0 - cover) * shadow);
}`,
};
