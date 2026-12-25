/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * A calm liquid band that speaks: three see-through ribbons of liquid that run
 * through each other along one line. For listening, recording and the answer of
 * an assistant. Drive level from the loudness (smoothed, so it does not flicker),
 * pitch from how high or fast the sound is (finer waves), and listen from the
 * state: 0 is a flat thread at rest, 1 is awake and breathes even in silence.
 * Fits a strip such as 320 by 64 as well as a panel such as 390 by 240.
 */
export const voice: ShaderDefinition<"level" | "pitch" | "listen"> = {
  name: "voice",
  kind: "detail",
  uses: ["ramp"],
  params: {
    level: { default: 0.55, min: 0, max: 1 },
    pitch: { default: 0.35, min: 0, max: 1 },
    listen: { default: 1, min: 0, max: 1 },
  },
  still: 2,
  source: `
// Middle and half thickness of ribbon n at this place along the line.
vec2 voiceLine(float u, float n, float t) {
  float h = min(u_size.y, 0.5 * u_size.x);
  float level = u_param.x;
  float awake = u_param.z;
  float fine = mix(0.9, 2.9, u_param.y) * (1.0 + 0.22 * n);
  float hill = sin(3.14159 * clamp(u, 0.0, 1.0));
  hill = hill * hill * (0.4 + 0.6 * hill);
  float k = n * 2.1 + u_seed * 4.0;
  float a = sin(6.2832 * fine * u + k + (1.5 + 0.35 * n) * t);
  float b = sin(6.2832 * fine * 0.53 * u - k * 1.7 - (1.1 - 0.2 * n) * t);
  float swing = h * awake * hill * (0.035 + 0.3 * level) * (0.62 * a + 0.38 * b);
  float body = sin(6.2832 * fine * 0.41 * u + 2.0 * k - 0.8 * t);
  float thick = 0.9 + h * awake * hill * (0.036 + 0.11 * level * (0.55 + 0.45 * body)) * (1.0 - 0.18 * n);
  return vec2(swing, thick);
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float h = min(u_size.y, 0.5 * u_size.x);
  float y = (uv.y - 0.5) * u_size.y;
  float du = 1.0 / u_size.x;
  float way = 2.0 * u_dark - 1.0;
  float ends = smoothstep(0.0, 0.1, uv.x) * smoothstep(1.0, 0.9, uv.x);
  vec3 lamp = vec3(-0.3, -0.7, 0.66);
  vec3 col = u_ground;
  float alpha = 0.0;
  for (int i = 0; i < 3; i++) {
    float n = float(2 - i);
    vec2 here = voiceLine(uv.x, n, t);
    vec2 next = voiceLine(uv.x + du, n, t);
    vec2 last = voiceLine(uv.x - du, n, t);
    float slope = 0.5 * (next.x - last.x);
    float lean = 0.5 * (next.y - last.y);
    float off = y - here.x;
    float side = off < 0.0 ? -1.0 : 1.0;
    // The edge leans by the slope of the middle and of the thickness together.
    float tilt = slope + side * lean;
    float len = sqrt(1.0 + tilt * tilt);
    float sd = (abs(off) - here.y) / len;
    float cover = smoothstep(one, -one, sd);
    float e = clamp(-sd / max(here.y, 1.0), 0.0, 1.0);
    float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
    vec3 nrm = vec3(vec2(-tilt, side) / len * (1.0 - e), z);
    float lit = dot(nrm, lamp) - lamp.z;
    vec3 c = ramp(0.86 - 0.2 * n + way * 0.2 * lit + 0.08 * (1.0 - z));
    float inner = (1.0 - e) * smoothstep(0.0, 0.3, e) * max(side, 0.0);
    c.x += 0.1 * inner;
    c.yz *= 1.0 + 0.3 * inner;
    float shine = 0.6 * pow(max(dot(nrm, normalize(lamp + vec3(0.0, 0.0, 1.0))), 0.0), 24.0) * smoothstep(1.5, 5.0, here.y);
    c.x = mix(c.x, max(c.x, 0.97), shine);
    c.yz *= 1.0 - 0.5 * shine;
    // A halo of its own color, so it glows rather than sits on the surface.
    float fall = clamp(1.0 - sd / (0.1 * h * u_param.z + 2.0), 0.0, 1.0);
    float a = max(cover * mix(1.0, 0.78, u_param.z), 0.2 * fall * fall * fall * u_param.z) * ends;
    float sum = a + alpha * (1.0 - a);
    col = (c * a + col * alpha * (1.0 - a)) / max(sum, 0.0001);
    alpha = sum;
  }
  return vec4(col, alpha);
}`,
};
