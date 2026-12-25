/* Generated from packages/shaders-core/src. Do not edit. */
import { collect } from "./glsl";
import type { ShaderDefinition, ShaderInputKind } from "./types";

const UNIFORMS = `
uniform vec2 u_size;
uniform float u_time;
uniform float u_scale;
uniform float u_angle;
uniform float u_seed;
uniform float u_mirror;
uniform float u_dark;
uniform float u_strength;
uniform float u_density;
uniform vec3 u_pointer;
uniform vec4 u_param;
uniform vec3 u_ground;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec3 u_c4;
`;

const INPUTS: Record<ShaderInputKind, string> = {
  pointer: "uniform vec2 u_velocity;\nuniform float u_hold;\n",
  trail: [1, 2, 3, 4, 5, 6].map((index) => `uniform vec3 u_trail${index};\n`).join(""),
  taps: [1, 2, 3, 4].map((index) => `uniform vec3 u_tap${index};\n`).join(""),
  scroll: "uniform vec2 u_scroll;\n",
};

/*
 * The grid of `sim.ts`. Straight lines between its cells would show as creases
 * in the light, so it is read with a curve through four places.
 */
const SIM = `
vec3 sim(vec2 uv) {
  vec2 at = clamp(uv, 0.0, 1.0) * u_grid - 0.5;
  vec2 f = fract(at);
  vec2 i = at - f + 0.5;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f);
  vec2 w3 = f * f * f / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = 1.0 - g0;
  vec2 a = i - 1.0 + w1 / g0;
  vec2 b = i + 1.0 + w3 / g1;
  return g0.y * (g0.x * simCell(a) + g1.x * simCell(vec2(b.x, a.y))) + g1.y * (g0.x * simCell(vec2(a.x, b.y)) + g1.x * simCell(b));
}`;
const SIM_GLSL = `uniform sampler2D u_sim;\nuniform vec2 u_grid;\nvec3 simCell(vec2 at) { return texture2D(u_sim, at / u_grid).xyz; }${SIM}\n`;
const SIM_SKSL = `uniform shader u_sim;\nuniform vec2 u_grid;\nvec3 simCell(vec2 at) { return vec3(u_sim.eval(clamp(at, vec2(0.5), u_grid - 0.5)).rgb); }${SIM}\n`;

/** OKLab to sRGB (Björn Ottosson's matrices). */
const COLOR = `
vec3 labToRgb(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  vec3 v = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s), 0.0, 1.0);
  return mix(12.92 * v, 1.055 * pow(max(v, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), v));
}`;

/** One step of 8-bit noise, so that slow gradients show no bands. */
const DITHER = `
float ditherHash(vec2 v) {
  vec3 q = fract(vec3(v.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec3 dither(vec3 rgb, vec2 pixel) {
  return clamp(rgb + (ditherHash(pixel) + ditherHash(pixel + 71.7) - 1.0) / 255.0, 0.0, 1.0);
}`;

const PAINT = `
vec4 paint(vec2 at) {
  vec2 uv = at / u_size;
  uv.x = mix(uv.x, 1.0 - uv.x, u_mirror);
  vec2 px = (uv - 0.5) * u_size;
  float s = sin(u_angle);
  float c = cos(u_angle);
  px = vec2(c * px.x + s * px.y, c * px.y - s * px.x) / u_scale;
  vec4 v = shade(uv, px / min(u_size.x, u_size.y), px, u_time);
  float a = clamp(v.a, 0.0, 1.0);
  return vec4(labToRgb(mix(u_ground, v.xyz, u_strength)), a);
}`;

const body = (shader: ShaderDefinition, sim: string) => `${UNIFORMS}${shader.sim ? sim : ""}${(shader.input ?? []).map((kind) => INPUTS[kind]).join("")}${collect(shader.uses)}\n${shader.source}\n${COLOR}${DITHER}${PAINT}`;

export const VERTEX = "attribute vec2 a_position;\nvoid main() { gl_Position = vec4(a_position, 0.0, 1.0); }";

/** WebGL source. A `field` is drawn small with it, and `ENLARGE` puts it on screen. */
export function toGlsl(shader: ShaderDefinition): string {
  return `precision highp float;\nuniform float u_flip;\n${body(shader, SIM_GLSL)}
void main() {
  vec2 at = vec2(gl_FragCoord.x, u_flip - gl_FragCoord.y) / u_density;
  vec4 v = paint(at);
  gl_FragColor = vec4(dither(v.rgb, gl_FragCoord.xy) * v.a, v.a);
}`;
}

/** The second pass of a field: enlarges it with a soft filter, then dithers again. */
export const ENLARGE = `precision highp float;
uniform sampler2D u_image;
uniform vec2 u_target;
uniform vec2 u_part;
uniform vec2 u_texel;
${DITHER}
vec4 look(vec2 at) { return texture2D(u_image, clamp(at, u_texel * 0.5, u_part - u_texel * 0.5)); }
void main() {
  vec2 at = gl_FragCoord.xy / u_target * u_part;
  vec2 o = u_texel * 0.5;
  vec4 v = 0.25 * (look(at + o) + look(at - o) + look(at + vec2(o.x, -o.y)) + look(at + vec2(-o.x, o.y)));
  gl_FragColor = vec4(dither(v.rgb / max(v.a, 0.001), gl_FragCoord.xy) * v.a, v.a);
}`;

/** Skia source for React Native. `u_density` is the canvas pixels per point. */
export function toSksl(shader: ShaderDefinition): string {
  return `${body(shader, SIM_SKSL)}
half4 main(vec2 at) {
  vec4 v = paint(at / u_density);
  return half4(half3(dither(v.rgb, floor(at)) * v.a), half(v.a));
}`;
}
