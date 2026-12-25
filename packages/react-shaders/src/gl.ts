import { ENLARGE, VERTEX, toGlsl, type ShaderDefinition, type ShaderPalette, type Sim } from "@virtari-packages/shaders-core";

/*
 * One WebGL context draws every shader on the page and copies the picture into
 * each one's own 2D canvas. Browsers drop contexts after 8 to 16, and a shared
 * one compiles each shader once.
 */

export interface Frame {
  shader: ShaderDefinition;
  palette: ShaderPalette;
  /** Box in CSS pixels. */
  width: number;
  height: number;
  /** Canvas pixels per CSS pixel. */
  density: number;
  time: number;
  scale: number;
  angle: number;
  seed: number;
  mirror: boolean;
  dark: boolean;
  strength: number;
  /** Place from 0 to 1, then how strong it is. */
  pointer: readonly [number, number, number];
  /** The uniforms of the shader's inputs, from `inputUniforms`. */
  inputs?: Record<string, number | number[]>;
  /** The matter of a shader that has some. Without it the surface is at rest. */
  sim?: Sim | null;
  params: readonly [number, number, number, number];
}

interface Program { handle: WebGLProgram; at: Map<string, WebGLUniformLocation | null>; ready: boolean; failed: boolean }

export interface Painter {
  /** `wait` while the shader compiles in the background, `failed` when it can not be drawn. */
  paint(frame: Frame, target: CanvasRenderingContext2D): "done" | "wait" | "failed";
  /** Whether the browser can hand a shader the grid of a simulation. */
  matter: boolean;
  /** False when the browser draws on the processor. Then only stills are worth it. */
  fast: boolean;
}

const COMPLETION_STATUS = 0x91b1;
/** Renderers that draw on the processor. Not every browser refuses them when asked for a fast context. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
let shared: { painter: Painter; release: () => void } | null = null;
let users = 0, timer = 0;
const restored = new Set<() => void>();

function create(): { painter: Painter; release: () => void } | null {
  const canvas = document.createElement("canvas");
  const settings: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" };
  let gl = canvas.getContext("webgl", { ...settings, failIfMajorPerformanceCaveat: true }), fast = true;
  if (!gl) {
    fast = false;
    gl = document.createElement("canvas").getContext("webgl", settings);
  }
  if (!gl) return null;
  if (fast) {
    // Chromium names the real renderer only through the extension, Firefox in RENDERER itself.
    const named = String(gl.getParameter(gl.RENDERER)), info = /^webkit/i.test(named) ? gl.getExtension("WEBGL_debug_renderer_info") : null;
    fast = !SOFTWARE.test(info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : named);
  }
  const HALF = gl.getExtension("OES_texture_half_float")?.HALF_FLOAT_OES, matter = Boolean(HALF && gl.getExtension("OES_texture_half_float_linear"));
  const context = gl, surface = gl.canvas as HTMLCanvasElement;
  let parallel: unknown = null, lost = false;
  let programs = new Map<string, Program>();
  let texture: WebGLTexture | null = null, grid: WebGLTexture | null = null, buffer: WebGLFramebuffer | null = null, held: [number, number] = [0, 0];

  const start = () => {
    programs = new Map();
    held = [0, 0];
    if (matter) { context.getExtension("OES_texture_half_float"); context.getExtension("OES_texture_half_float_linear"); }
    parallel = context.getExtension("KHR_parallel_shader_compile");
    context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
    context.enableVertexAttribArray(0);
    context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0);
    buffer = context.createFramebuffer();
    [texture, grid] = [0, 1].map(() => {
      const made = context.createTexture();
      context.bindTexture(context.TEXTURE_2D, made);
      for (const [key, value] of [[context.TEXTURE_MIN_FILTER, context.LINEAR], [context.TEXTURE_MAG_FILTER, context.LINEAR], [context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE], [context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE]] as const) context.texParameteri(context.TEXTURE_2D, key, value);
      return made;
    }) as [WebGLTexture, WebGLTexture];
  };

  const program = (key: string, source: string): Program => {
    let entry = programs.get(key);
    if (!entry) {
      const handle = context.createProgram()!;
      for (const [type, text] of [[context.VERTEX_SHADER, VERTEX], [context.FRAGMENT_SHADER, source]] as const) {
        const part = context.createShader(type)!;
        context.shaderSource(part, text);
        context.compileShader(part);
        context.attachShader(handle, part);
        context.deleteShader(part);
      }
      context.bindAttribLocation(handle, 0, "a_position");
      context.linkProgram(handle);
      programs.set(key, (entry = { handle, at: new Map(), ready: false, failed: false }));
    }
    if (!entry.ready && !entry.failed && (!parallel || context.getProgramParameter(entry.handle, COMPLETION_STATUS))) {
      entry.ready = Boolean(context.getProgramParameter(entry.handle, context.LINK_STATUS));
      entry.failed = !entry.ready && !context.isContextLost();
      if (entry.failed) {
        const log = (context.getAttachedShaders(entry.handle) ?? []).map((part) => context.getShaderInfoLog(part)).join("\n");
        console.error(`Virtari shader "${key}" did not compile.\n${log}`);
      }
    }
    return entry;
  };

  const set = (entry: Program, name: string, ...value: number[]) => {
    let at = entry.at.get(name);
    if (at === undefined) entry.at.set(name, (at = context.getUniformLocation(entry.handle, name)));
    if (at === null) return;
    if (value.length === 1) context.uniform1f(at, value[0]!);
    else if (value.length === 2) context.uniform2f(at, value[0]!, value[1]!);
    else if (value.length === 3) context.uniform3f(at, value[0]!, value[1]!, value[2]!);
    else context.uniform4f(at, value[0]!, value[1]!, value[2]!, value[3]!);
  };

  const paint: Painter["paint"] = (frame, target) => {
    if (lost) return "wait";
    const { shader, palette } = frame, field = shader.kind === "field";
    const main = program(shader.name, toGlsl(shader));
    const enlarge = field ? program(" enlarge", ENLARGE) : null;
    if (main.failed || enlarge?.failed) return "failed";
    if (!main.ready || (enlarge && !enlarge.ready)) return "wait";

    const width = target.canvas.width, height = target.canvas.height;
    // Growing only: setting the size of a canvas clears and reallocates it.
    if (surface.width < width) surface.width = width;
    if (surface.height < height) surface.height = height;
    const shrink = field ? Math.min(1, (shader.resolution ?? 0.5) / frame.density) : 1;
    const w = Math.max(1, Math.round(width * shrink)), h = Math.max(1, Math.round(height * shrink));
    if (field) {
      context.bindTexture(context.TEXTURE_2D, texture);
      if (held[0] < w || held[1] < h) {
        held = [Math.max(held[0], w), Math.max(held[1], h)];
        context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, held[0], held[1], 0, context.RGBA, context.UNSIGNED_BYTE, null);
        context.bindFramebuffer(context.FRAMEBUFFER, buffer);
        context.framebufferTexture2D(context.FRAMEBUFFER, context.COLOR_ATTACHMENT0, context.TEXTURE_2D, texture, 0);
      }
      context.bindFramebuffer(context.FRAMEBUFFER, buffer);
    } else context.bindFramebuffer(context.FRAMEBUFFER, null);

    context.viewport(0, 0, w, h);
    context.useProgram(main.handle);
    set(main, "u_flip", h);
    set(main, "u_density", w / frame.width);
    set(main, "u_size", frame.width, frame.height);
    set(main, "u_time", frame.time);
    set(main, "u_scale", frame.scale);
    set(main, "u_angle", frame.angle);
    set(main, "u_seed", frame.seed);
    set(main, "u_mirror", frame.mirror ? 1 : 0);
    set(main, "u_dark", frame.dark ? 1 : 0);
    set(main, "u_strength", frame.strength);
    set(main, "u_pointer", ...frame.pointer);
    set(main, "u_param", ...frame.params);
    for (const [name, value] of Object.entries(frame.inputs ?? {})) set(main, name, ...(typeof value === "number" ? [value] : value));
    set(main, "u_ground", ...palette.ground);
    palette.colors.forEach((color, index) => set(main, `u_c${index + 1}`, ...color));
    if (shader.sim) {
      const { sim } = frame;
      context.bindTexture(context.TEXTURE_2D, grid);
      if (sim) context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, sim.columns, sim.rows, 0, context.RGBA, HALF!, sim.texels);
      else context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, 1, 1, 0, context.RGBA, context.UNSIGNED_BYTE, new Uint8Array(4));
      set(main, "u_grid", sim?.columns ?? 1, sim?.rows ?? 1);
    }
    context.drawArrays(context.TRIANGLES, 0, 3);

    if (enlarge) {
      context.bindTexture(context.TEXTURE_2D, texture);
      context.bindFramebuffer(context.FRAMEBUFFER, null);
      context.viewport(0, 0, width, height);
      context.useProgram(enlarge.handle);
      set(enlarge, "u_target", width, height);
      set(enlarge, "u_part", w / held[0], h / held[1]);
      set(enlarge, "u_texel", 1 / held[0], 1 / held[1]);
      context.drawArrays(context.TRIANGLES, 0, 3);
    }
    target.globalCompositeOperation = "copy";
    target.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height);
    return "done";
  };

  const onLost = (event: Event) => { event.preventDefault(); lost = true; };
  const onRestored = () => { lost = false; start(); restored.forEach((redraw) => redraw()); };
  surface.addEventListener("webglcontextlost", onLost);
  surface.addEventListener("webglcontextrestored", onRestored);
  start();
  return {
    painter: { paint, matter, fast },
    release: () => {
      surface.removeEventListener("webglcontextlost", onLost);
      surface.removeEventListener("webglcontextrestored", onRestored);
      context.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Borrows the shared context. The last one to return it frees it a moment later. */
export function borrowPainter(redraw: () => void): { painter: Painter; giveBack: () => void } | null {
  clearTimeout(timer);
  shared ??= create();
  if (!shared) return null;
  users++;
  restored.add(redraw);
  return {
    painter: shared.painter,
    giveBack: () => {
      users--;
      restored.delete(redraw);
      if (users === 0) timer = window.setTimeout(() => { shared?.release(); shared = null; }, 4000);
    },
  };
}
