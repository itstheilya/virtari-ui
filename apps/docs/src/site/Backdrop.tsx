import { useEffect, useRef } from "react";

export type BackdropName = "hero" | "glass" | "quiet";

/* The picture is `screen(X, folds * Y)`: X and Y are one radial gradient each and `folds` is a grey light map.
   The stylesheet composes the same three layers from a still of the map (see "Backdrop" in site.css), so the
   first live frame equals the still. Keep these numbers and the CSS in step; assets/mesh/render.mjs reads them. */
const SHAPES = {
  hero: { map: 0, cx: 0.5, cy: -0.1, rx: 1.05, ry: 1.1, mid: 0.5 },
  glass: { map: 1, cx: 0.3, cy: 0.2, rx: 1.5, ry: 1.5, mid: 0.45 },
  quiet: { map: 0, cx: 0.5, cy: -0.1, rx: 1.4, ry: 1.6, mid: 0.5 },
} as const;

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

/* Only sines: every GPU gives the same folds, so the still and the live frame agree. */
const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_map;
uniform float u_gray;
uniform vec2 u_pointer;
uniform vec4 u_geo;
uniform float u_mid;
uniform vec3 u_xa, u_xb, u_xc, u_ya, u_yb;

float height(vec2 p, float t) {
  vec2 q = p * mix(1.6, 2.2, u_map);
  q += 0.55 * sin(q.yx * 1.1 + vec2(0.6, 2.1) + t * vec2(0.21, -0.17));
  q += 0.28 * sin(q.yx * 1.9 + vec2(3.9, 1.2) + t * vec2(-0.13, 0.19));
  float along = q.x * 0.75 + q.y * 1.25;
  float sway = 1.2 * sin(q.x * 0.9 - q.y * 0.5 + 1.7 + t * 0.07);
  return 0.6 * sin(along * 1.3 + sway) + 0.28 * sin(along * 2.9 - sway * 0.6 + q.x * 0.8 + 0.9) + 0.09 * sin(along * 4.7 + q.y * 1.1 + 2.4);
}

vec3 ramp(vec3 a, vec3 b, vec3 c, float t) {
  return t < u_mid ? mix(a, b, t / u_mid) : mix(b, c, clamp((t - u_mid) / (1.0 - u_mid), 0.0, 1.0));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  /* The still is 16:10 and laid out with background-size: cover. */
  vec2 p = (frag - 0.5 * u_res) / max(u_res.x / 1.6, u_res.y);
  p += u_pointer * 0.018;
  float e = 0.004;
  float h = height(p, u_time);
  vec2 slope = vec2(height(p + vec2(e, 0.0), u_time) - h, height(p + vec2(0.0, e), u_time) - h) / e;
  vec2 from = normalize(vec2(-0.55 + u_pointer.x * 0.12, 0.83 - u_pointer.y * 0.12));
  float d = dot(slope, from) * mix(0.44, 0.62, u_map);
  float lit = d / sqrt(1.0 + d * d);
  float m = 0.46 + 0.43 * lit;
  m += mix(0.08, 0.1, u_map) * pow(max(lit, 0.0), 4.0);
  m = clamp(m, 0.0, 1.0);
  if (u_gray > 0.5) { gl_FragColor = vec4(vec3(m), 1.0); return; }

  vec2 uv = vec2(frag.x / u_res.x, 1.0 - frag.y / u_res.y);
  float t = length((uv - u_geo.xy) / u_geo.zw);
  vec3 x = ramp(u_xa, u_xb, u_xc, t);
  vec3 y = ramp(u_ya, u_yb, vec3(0.0), t);
  vec3 color = 1.0 - (1.0 - x) * (1.0 - m * y);
  /* The colour field is small and stretched; half a step of noise keeps its ramps from banding. */
  float dither = fract(52.9829189 * fract(dot(frag, vec2(0.06711056, 0.00583715)))) - 0.5;
  gl_FragColor = vec4(color + dither / 255.0, 1.0);
}`;

const SIDE = 640;
const PIXELS = 150_000;
const GRAIN = 192;

type Rgb = [number, number, number];
type Layer = {
  canvas: HTMLCanvasElement; pen: CanvasRenderingContext2D; name: BackdropName;
  width: number; height: number; seen: boolean; shown: boolean; colors: Rgb[] | null;
};

const layers = new Set<Layer>();
let gl: WebGLRenderingContext | null = null;
let surface: HTMLCanvasElement | null = null;
let uniform: Record<string, WebGLUniformLocation | null> = {};
let dead = false;
let ticking = 0;
let last = 0;
let clock = 0;
let stale = true;
const aim = [0, 0];
const pointer = [0, 0];
let watcher: MutationObserver | null = null;
let ink: CanvasRenderingContext2D | null = null;
const inks = new Map<string, Rgb | null>();

function program(context: WebGLRenderingContext) {
  const made = context.createProgram();
  for (const [type, source] of [[context.VERTEX_SHADER, VERTEX], [context.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = context.createShader(type);
    if (!shader || !made) return false;
    context.shaderSource(shader, source);
    context.compileShader(shader);
    context.attachShader(made, shader);
  }
  if (!made) return false;
  context.linkProgram(made);
  if (!context.getProgramParameter(made, context.LINK_STATUS)) return false;
  context.useProgram(made);
  context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
  const corner = context.getAttribLocation(made, "a");
  context.enableVertexAttribArray(corner);
  context.vertexAttribPointer(corner, 2, context.FLOAT, false, 0, 0);
  uniform = {};
  for (const name of ["res", "time", "map", "gray", "pointer", "geo", "mid", "xa", "xb", "xc", "ya", "yb"]) uniform[name] = context.getUniformLocation(made, `u_${name}`);
  return true;
}

/** One context serves every backdrop on the page; each one copies its frame out of it. */
function start() {
  if (gl || dead) return !dead;
  surface = document.createElement("canvas");
  surface.width = surface.height = SIDE;
  /* Software rendering would cost more than the still is worth. `backdropSoftware` is for machines without a GPU. */
  const options: WebGLContextAttributes = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !("backdropSoftware" in window) };
  gl = surface.getContext("webgl", options);
  if (!gl || !program(gl)) { gl = null; dead = true; return false; }
  surface.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    gl = null;
    for (const layer of layers) show(layer, false);
  });
  surface.addEventListener("webglcontextrestored", () => {
    gl = surface!.getContext("webgl", options);
    if (!gl || !program(gl)) { gl = null; dead = true; return; }
    wake();
  });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("pointermove", event => { aim[0] = (event.clientX / innerWidth) * 2 - 1; aim[1] = (event.clientY / innerHeight) * 2 - 1; }, { passive: true });
  }
  document.addEventListener("visibilitychange", wake);
  /* A theme or brand change arrives as an attribute on some ancestor. */
  watcher = new MutationObserver(() => { stale = true; });
  watcher.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-theme", "style"] });
  return true;
}

function rgb(value: string): Rgb | null {
  if (inks.has(value)) return inks.get(value)!;
  ink ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  let found: Rgb | null = null;
  if (ink && CSS.supports("color", value)) {
    ink.canvas.width = ink.canvas.height = 1;
    ink.fillStyle = value;
    ink.fillRect(0, 0, 1, 1);
    const [r, g, b] = ink.getImageData(0, 0, 1, 1).data;
    found = [r / 255, g / 255, b / 255];
  }
  inks.set(value, found);
  return found;
}

/** The stylesheet resolves the palette on the canvas itself, so nested themes and brands need no code. */
function palette(layer: Layer) {
  const style = getComputedStyle(layer.canvas);
  const a = rgb(style.color), b = rgb(style.outlineColor), ground = rgb(style.textDecorationColor);
  if (!a || !b || !ground) return null;
  const night = parseFloat(style.getPropertyValue("--bd-night")) > 50;
  const white: Rgb = [1, 1, 1];
  return night ? [ground, ground, ground, a, b] : [a, b, ground, white, white];
}

function show(layer: Layer, on: boolean) {
  if (layer.shown === on) return;
  layer.shown = on;
  layer.canvas.toggleAttribute("data-live", on);
}

function draw(layer: Layer) {
  if (!gl || !surface) return;
  if (stale || !layer.colors) layer.colors = palette(layer);
  if (!layer.colors) return show(layer, false);
  const shape = SHAPES[layer.name];
  const { width, height } = layer;
  gl.viewport(0, 0, width, height);
  gl.uniform2f(uniform.res, width, height);
  gl.uniform1f(uniform.time, clock);
  gl.uniform1f(uniform.map, shape.map);
  gl.uniform1f(uniform.gray, 0);
  gl.uniform2f(uniform.pointer, pointer[0], pointer[1]);
  gl.uniform4f(uniform.geo, shape.cx, shape.cy, shape.rx, shape.ry);
  gl.uniform1f(uniform.mid, shape.mid);
  (["xa", "xb", "xc", "ya", "yb"] as const).forEach((name, index) => gl!.uniform3fv(uniform[name], layer.colors![index]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  layer.pen.drawImage(surface, 0, SIDE - height, width, height, 0, 0, width, height);
  show(layer, true);
}

function frame(now: number) {
  ticking = 0;
  if (!gl || document.hidden) return;
  let any = false;
  for (const layer of layers) any ||= layer.seen;
  if (!any) return;
  ticking = requestAnimationFrame(frame);
  /* About 30 frames a second on any display. */
  if (now - last < 29) return;
  clock += Math.min(now - last, 100) / 1000;
  last = now;
  pointer[0] += (aim[0] - pointer[0]) * 0.06;
  pointer[1] += (aim[1] - pointer[1]) * 0.06;
  for (const layer of layers) if (layer.seen) draw(layer);
  stale = false;
}

function wake() {
  if (!ticking && gl && !document.hidden) ticking = requestAnimationFrame(frame);
}

/** Fills its positioned parent with a soft moving mesh. Decorative. */
export function Backdrop({ name = "hero", className }: { name?: BackdropName; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current, root = node?.parentElement;
    if (!node || !root) return;
    /* The grain is one image pixel to one device pixel, whatever the density. */
    document.documentElement.style.setProperty("--bd-grain-size", `${GRAIN / devicePixelRatio}px`);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let layer: Layer | null = null;
    let sight: IntersectionObserver | null = null;
    let size: ResizeObserver | null = null;

    const stop = () => {
      sight?.disconnect(); size?.disconnect();
      if (layer) { layers.delete(layer); show(layer, false); }
      layer = null;
    };
    const begin = () => {
      stop();
      /* Under reduced motion, and for thumbnails, the still is the picture. */
      if (calm.matches || root.clientWidth < 280 || root.clientHeight < 160) return;
      const pen = node.getContext("2d");
      if (!pen || !start()) return;
      const made: Layer = { canvas: node, pen, name, width: 0, height: 0, seen: false, shown: false, colors: null };
      layer = made;
      layers.add(made);
      size = new ResizeObserver(() => {
        const w = root.clientWidth, h = root.clientHeight;
        if (!w || !h) return;
        const scale = Math.min(1, Math.sqrt(PIXELS / (w * h)), SIDE / w, SIDE / h);
        made.width = node.width = Math.max(2, Math.round(w * scale));
        made.height = node.height = Math.max(2, Math.round(h * scale));
        if (made.shown) draw(made);
      });
      size.observe(root);
      sight = new IntersectionObserver(([entry]) => { made.seen = entry.isIntersecting; wake(); }, { rootMargin: "80px" });
      sight.observe(root);
    };

    /* Not while the page is still loading: the still is already there. */
    const patient = "requestIdleCallback" in window;
    const idle = patient ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200);
    calm.addEventListener("change", begin);
    return () => {
      if (patient) cancelIdleCallback(idle); else clearTimeout(idle);
      calm.removeEventListener("change", begin);
      stop();
    };
  }, [name]);

  return <div className={["backdrop", className].filter(Boolean).join(" ")} data-backdrop={name} aria-hidden="true"><canvas ref={canvas} /></div>;
}
