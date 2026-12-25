/* Generated from packages/shaders-core/src. Do not edit. */
/*
 * Shared shader functions, written in the part of GLSL that WebGL and Skia
 * (SkSL) both accept: no preprocessor, no derivatives, no textures, loops with
 * constant bounds, and no global variables other than uniforms.
 */

/** Pseudo-random value 0 to 1. Without sin(), whose precision differs between phones. */
export const hash = `
float hash(vec2 v) {
  vec3 q = fract(vec3(v.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}`;

/** Smooth noise, -1 to 1, with gradients so that no grid shows. */
export const noise = `
vec2 noiseGradient(vec2 v) {
  float a = hash(v) * 6.2831853;
  return vec2(cos(a), sin(a));
}
float noise(vec2 v) {
  vec2 i = floor(v);
  vec2 f = v - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(noiseGradient(i), f);
  float b = dot(noiseGradient(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(noiseGradient(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(noiseGradient(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 1.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`;

/** Three octaves of noise, turned between octaves. */
export const fbm = `
float fbm(vec2 v) {
  float sum = 0.0;
  float gain = 0.55;
  for (int i = 0; i < 3; i++) {
    sum += gain * noise(v);
    v = vec2(0.8 * v.x - 0.6 * v.y, 0.6 * v.x + 0.8 * v.y) * 2.03 + 17.3;
    gain *= 0.5;
  }
  return sum;
}`;

export const rotate = `
vec2 rotate(vec2 v, float a) {
  float s = sin(a);
  float c = cos(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}`;

/** 0 is the ground, 1 the strongest color. Eased a little at each stop: enough to hide the corner, too little to form a flat band. */
export const ramp = `
float rampStep(float x) {
  x = clamp(x, 0.0, 1.0);
  return mix(x, x * x * (3.0 - 2.0 * x), 0.4);
}
vec3 ramp(float x) {
  x = clamp(x, 0.0, 1.0) * 4.0;
  vec3 c = mix(u_ground, u_c1, rampStep(x));
  c = mix(c, u_c2, rampStep(x - 1.0));
  c = mix(c, u_c3, rampStep(x - 2.0));
  return mix(c, u_c4, rampStep(x - 3.0));
}`;

/** The surface of water under a light wind: ten waves, each as fast as waves of its length are. */
export const wind = `
// Slope of the wind waves at a place in pixels, and how the surface curves: (sx, sy), (xx, yy, xy).
void wind(vec2 q, float t, out vec2 slope, out vec3 curve) {
  slope = vec2(0.0);
  curve = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    float n = float(i);
    float turn = 0.7 + 2.39996 * n + u_seed;
    vec2 dir = vec2(cos(turn), sin(turn));
    float k = 6.2831853 / (330.0 * pow(0.83, n));
    // Deep water: long waves run faster than short ones.
    float at = dot(q, dir) * k - sqrt(110.0 * k) * t + n * 5.1 + u_seed * 3.0;
    float steep = 0.05 * pow(0.96, n);
    slope += dir * steep * cos(at);
    curve -= steep * k * sin(at) * vec3(dir * dir, dir.x * dir.y);
  }
}`;

const LIBRARY: Record<string, { code: string; needs?: readonly string[] }> = {
  hash: { code: hash },
  noise: { code: noise, needs: ["hash"] },
  fbm: { code: fbm, needs: ["noise"] },
  rotate: { code: rotate },
  ramp: { code: ramp },
  wind: { code: wind },
};

/** The functions named, with what they need, each once and in order. */
export function collect(names: readonly string[] = []): string {
  const done = new Set<string>();
  let out = "";
  const add = (name: string) => {
    if (done.has(name)) return;
    const entry = LIBRARY[name];
    if (!entry) throw new Error(`Unknown shader function "${name}"`);
    done.add(name);
    entry.needs?.forEach(add);
    out += entry.code;
  };
  names.forEach(add);
  return out;
}
