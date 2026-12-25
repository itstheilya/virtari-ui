/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderDefinition } from "../types";

/**
 * The liquid front behind a row that is swiped aside. It fills the part of the
 * row that is uncovered, with a lit lip that bulges where the finger holds it
 * and leans with the speed. Drive reach from the offset of the row (positive
 * uncovers from the start edge, negative from the end edge), y from the finger,
 * speed from the velocity of the drag, and commit from the spring that runs when
 * the action is taken: at 1 the whole row is filled. Put it behind the row, in a
 * box of the same size, with the icon of the action above it.
 */
export const swipe: ShaderDefinition<"reach" | "y" | "speed" | "commit"> = {
  name: "swipe",
  kind: "detail",
  uses: ["noise", "ramp"],
  params: {
    reach: { default: 0.42, min: -1, max: 1 },
    y: { default: 0.5, min: 0, max: 1 },
    speed: { default: 0.25, min: -1, max: 1 },
    commit: { default: 0, min: 0, max: 1 },
  },
  still: 3,
  source: `
float swipeBell(float x) {
  return exp(-x * x);
}
float swipeFront(float y, float t) {
  float h = u_size.y;
  float w = u_size.x;
  float open = abs(u_param.x);
  float side = u_param.x < 0.0 ? -1.0 : 1.0;
  float commit = u_param.w;
  float lead = clamp(u_param.z * side, -1.0, 1.0);
  float amount = smoothstep(0.0, 0.12, open) * (1.0 - smoothstep(0.86, 1.0, open)) * (1.0 - commit);
  float off = (y - u_param.y * h) / h;
  // The lip: a broad bulge at the finger, pushed further out when it moves forward, and drawn back at the two sides of the row.
  float bulge = exp(-off * off / 0.2);
  float u = 2.0 * y / h - 1.0;
  float tuck = 1.0 - u * u * u * u * (0.45 + 0.55 * u * u);
  float wave = 0.5 * noise(vec2(y / h * 1.7 + u_seed * 3.0, 0.35 * t)) + 0.3 * sin(6.2832 * y / h * 1.5 + 1.4 * t) * abs(lead);
  float lip = h * amount * (0.15 * bulge * (1.0 + 0.9 * lead) + 0.3 * (tuck - 1.0) + 0.04 * wave);
  float edge = open * w + lip - 0.3 * h * amount * (1.0 - smoothstep(0.0, 0.5, open * w / h));
  return mix(edge, w + 0.5 * h, commit * commit * (3.0 - 2.0 * commit)) - 2.0 * (1.0 - smoothstep(0.0, 0.02, open + commit));
}
vec4 shade(vec2 uv, vec2 p, vec2 px, float t) {
  float one = 1.0 / u_density;
  float h = u_size.y;
  float side = u_param.x < 0.0 ? -1.0 : 1.0;
  // Measured from the edge that is uncovered.
  vec2 q = vec2((side > 0.0 ? uv.x : 1.0 - uv.x) * u_size.x, uv.y * h);
  float front = swipeFront(q.y, t);
  float slope = 0.5 * (swipeFront(q.y + 1.0, t) - swipeFront(q.y - 1.0, t));
  float len = sqrt(1.0 + slope * slope);
  float sd = (q.x - front) / len;
  vec2 dir = vec2(1.0, -slope) / len;
  float cover = smoothstep(one, -one, sd);

  // Rounded towards the lip over about a third of the row, flat behind it.
  float depth = 0.36 * h;
  float e = clamp(-sd / depth, 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - e) * (1.0 - e), 0.0));
  vec3 n = vec3(dir * (1.0 - e), z);
  vec3 lamp = vec3(-0.42 * side, -0.62, 0.66);
  float lit = dot(n, lamp) - lamp.z;
  float way = 2.0 * u_dark - 1.0;
  // Deeper color towards the edge it came from, so the fill is not flat.
  float back = clamp(q.x / max(front, 1.0), 0.0, 1.0);
  float flow = noise(vec2(q.x / h * 0.9 - 0.2 * t, q.y / h * 1.3 + u_seed));
  back = back * back * (3.0 - 2.0 * back);
  vec3 c = ramp(0.64 + way * (0.2 * back - 0.1) + 0.04 * flow + way * 0.22 * lit + 0.08 * (1.0 - z));
  float inner = smoothstep(0.1, 1.0, (1.0 - e)) * smoothstep(0.0, 0.3, e);
  c.x += 0.1 * inner;
  c.yz *= 1.0 + 0.3 * inner;
  // The light on the lip: a soft line just inside the edge.
  float line = swipeBell((-sd - 0.1 * h) / (0.045 * h)) * (0.55 + 0.45 * max(-dir.y, 0.0));
  vec3 mid = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float shine = clamp(0.5 * line + 0.4 * pow(max(dot(n, mid), 0.0), 40.0), 0.0, 1.0) * (1.0 - u_param.w);
  c.x = mix(c.x, max(c.x, 0.97), shine);
  c.yz *= 1.0 - 0.55 * shine;

  // A soft shadow ahead of the lip, on the row surface behind.
  float fall = clamp(1.0 - sd / (0.42 * h), 0.0, 1.0);
  float shadow = mix(0.17, 0.3, u_dark) * fall * fall * fall * smoothstep(0.0, 0.08, abs(u_param.x)) * (1.0 - u_param.w);
  vec3 dim = mix(ramp(0.5), u_ground, u_dark);
  dim.x -= 0.1;
  return vec4(mix(dim, c, cover), mix(shadow, 1.0, cover));
}`,
};
