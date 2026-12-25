import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useDirection } from "../../lib/utils/useDirection";
import {
  SHADER_LIMITS, SIM_CELLS, createInput, createSim, densityFor, grainTile, inputUniforms, moveInput, paramsOf, placeInput, pressInput, readSim, releaseInput, scrollInput, stepInput, stepSim, strengthOf,
  type ShaderDefinition, type ShaderPalette, type ShaderStrength, type Sim,
} from "../../lib/shaders-core";
import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type Ref } from "react";
import { readPalette, toCss, type ShaderPaletteInput } from "./color";
import { borrowPainter, type Painter } from "./gl";
import { addTask } from "./ticker";

type ShaderParams<P extends string> = Partial<Record<P, number>>;

export interface ShaderProps<P extends string = string> extends HTMLAttributes<HTMLDivElement> {
  /** The image to draw, such as `mesh` or `silk`. Import only the ones you use. */
  shader: ShaderDefinition<P>;
  /** A named palette, which follows the theme, or one to four CSS colors from faint to strong. */
  palette?: ShaderPaletteInput;
  /** How strong it stands out from the surface. Keep `quiet` under body text. */
  strength?: ShaderStrength | number;
  /**
   * `auto` moves slowly while on screen. `hover` moves only under the pointer.
   * `still` draws one frame. Reduced motion always draws one frame.
   */
  motion?: "auto" | "hover" | "still";
  /** 1 is the intended pace. */
  speed?: number;
  /** Size of the pattern. 1 is the intended size. */
  scale?: number;
  /** Turn of the pattern in degrees. */
  angle?: number;
  /** Another arrangement of the same shader. */
  seed?: number;
  /** Fine film grain, 0 to 1. Each shader has its own default. */
  grain?: number;
  /**
   * The numbers of this shader. Pass a function to drive them without a render, as from the spring of a control.
   * It is called on every frame while on screen, and the image follows it also under reduced motion.
   */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: "none" | "top" | "bottom" | "start" | "end" | "edges";
  /**
   * React to the finger, the pointer and scrolling, in shaders that list them in `input`.
   * On by default for those. Reduced motion turns it off.
   */
  interactive?: boolean;
  /** Lie behind the other children of a positioned parent, such as a Card, instead of wrapping content. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  ref?: Ref<HTMLDivElement>;
}

let grainUrl = "";
function grainImage(): string {
  if (!grainUrl) {
    const size = 128, canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d")!, image = context.createImageData(size, size);
    image.data.set(grainTile(size));
    context.putImageData(image, 0, 0);
    grainUrl = `url(${canvas.toDataURL()})`;
  }
  return grainUrl;
}

/** Frames in a row that came late before the image is drawn smaller, then held still. */
const PATIENCE = 45;

/** A themed background or texture, drawn on the graphics chip. Decorative: it has no meaning to announce. */
export function Shader<P extends string = string>({
  shader, palette = "brand", strength = "soft", motion = "auto", speed = 1, scale = 1, angle = 0, seed = 0, grain, params, fade = "none",
  interactive = true, fill = false, time, className, children, style, ref, ...rest
}: ShaderProps<P>) {
  const host = useRef<HTMLDivElement>(null), art = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), noise = useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(host, ref);
  const rtl = useDirection(host) === "rtl";
  const latest = { palette, strength, motion, speed, scale, angle, seed, params, interactive, time, rtl };
  const props = useRef(latest);
  const redraw = useRef<(recolor: boolean) => void>(() => {});
  const paletteKey = typeof palette === "string" ? palette : palette.join("|");
  const strengthValue = strengthOf(strength), grainValue = grain ?? shader.grain ?? 0;

  useEffect(() => { props.current = latest; });
  useEffect(() => { redraw.current(true); }, [paletteKey]);
  useEffect(() => { redraw.current(false); });

  useEffect(() => {
    if (grainValue > 0 && noise.current) noise.current.style.backgroundImage = grainImage();
  }, [grainValue]);

  useEffect(() => {
    const box = host.current, layer = art.current, target = canvas.current, context = target?.getContext("2d");
    if (!box || !layer || !target || !context) return;
    const area = layer;
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)"), scheme = matchMedia("(prefers-color-scheme: dark)");
    const active = (fill ? box.parentElement : box) ?? box;
    let colors: { palette: ShaderPalette; dark: boolean } | null = null;
    let width = 0, height = 0, visible = false, hovered = false, stale = true, stopTask: (() => void) | null = null;
    let clock = shader.still, before = 0, drawn = 0, late = 0, quality = 1, broken = false;
    let painter: Painter | null = null;
    const kinds = shader.input ?? [], hand = kinds.some((kind) => kind !== "scroll"), scrolls = kinds.includes("scroll");
    const input = createInput(), rest = createInput();
    let sim: Sim | null = null, moving = false, offset: number | null = null;
    let numbers: ReturnType<typeof paramsOf> | null = null;
    const reacts = () => kinds.length > 0 && props.current.interactive && !calm.matches && painter!.fast;

    const wake = () => { stale = true; broken = false; if (painter && visible && !stopTask) { before = 0; stopTask = addTask(tick); } };
    // Without WebGL there is no painter. The plain gradient stays, and still follows the theme.
    const lease = borrowPainter(wake);
    painter = lease?.painter ?? null;

    const recolor = () => {
      colors = readPalette(area, props.current.palette);
      const [a, b, c] = colors.palette.colors;
      area.style.setProperty("--shader-fallback", `linear-gradient(${toCss(a)}, ${toCss(b)} 55%, ${toCss(c)})`);
      wake();
    };
    const moves = () => {
      const { motion, time, speed } = props.current;
      return time === undefined && speed !== 0 && motion !== "still" && !calm.matches && !broken && painter!.fast && quality > 0 && (motion === "auto" || hovered);
    };

    function tick(now: number) {
      const { speed, strength, scale, angle, seed, params, time, rtl } = props.current;
      const passed = before ? now - before : 0;
      const playing = moves();
      const reacting = reacts(), driven = typeof params === "function";
      const next = paramsOf(shader, driven ? params() : params);
      // A control moved its numbers since the last drawn frame.
      const led = driven && next.some((value, index) => value !== numbers?.[index]);
      if (!playing && !stale && !driven && !(reacting && moving)) { stopTask?.(); stopTask = null; return; }
      if (!stale && !playing && !led && !(reacting && moving)) return;
      const live = (reacting && moving) || (led && painter!.fast);
      if (!stale && now - drawn < 1000 / (live ? SHADER_LIMITS.liveFps : SHADER_LIMITS.fps) - 4) return;
      // Late frames mean that the device has other work. Give way: smaller first, then still.
      if (playing && passed) {
        late = passed > 58 ? late + 1 : Math.max(0, late - 1);
        if (late > PATIENCE) { late = 0; quality = quality === 1 ? 0.6 : 0; }
      }
      before = drawn = now;
      if (playing) clock += (Math.min(passed, 100) / 1000) * speed;
      if (reacting) {
        const seconds = Math.max(passed, 8) / 1000;
        moving = stepInput(input, seconds);
        if (shader.sim && painter!.matter && width && height) {
          sim ??= createSim(shader.sim.kind, width, height, SIM_CELLS[shader.sim.kind][touch.matches ? "phone" : "desktop"]);
          if (stepSim(sim, input, seconds, shader.sim)) moving = true;
          readSim(sim);
        }
      } else sim = null;
      if (!colors || !width || !height) return;

      const wanted = shader.kind === "field" ? Math.max(1, shader.resolution ?? 1) : Math.min(devicePixelRatio || 1, SHADER_LIMITS.density);
      const density = densityFor(width, height, wanted, touch.matches ? SHADER_LIMITS.pixels.phone : SHADER_LIMITS.pixels.desktop) * (quality || 0.6);
      const w = Math.max(1, Math.round(width * density)), h = Math.max(1, Math.round(height * density));
      if (target!.width !== w || target!.height !== h) { target!.width = w; target!.height = h; }
      const result = painter!.paint({
        shader, palette: colors.palette, dark: colors.dark, width, height, density, time: time ?? clock, scale, angle: (angle * Math.PI) / 180, seed, mirror: rtl,
        strength: strengthOf(strength, colors.palette), pointer: reacting ? input.place : rest.place, inputs: inputUniforms(reacting ? input : rest, kinds), sim, params: next,
      }, context!);
      if (result === "wait") return;
      stale = false;
      numbers = next;
      if (result === "done") {
        area.dataset.ready = "";
        // Glass in front of it keeps a picture of the page, which is out of date now.
        target!.dispatchEvent(new Event("vds-picture", { bubbles: true }));
      }
      // It did not compile. The plain gradient stays, and the loop ends with the next frame.
      else broken = true;
    }

    const sizes = new ResizeObserver(([entry]) => {
      width = entry!.contentRect.width;
      height = entry!.contentRect.height;
      sim = null;
      wake();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      if (scrolls) { offset = null; scroll(); }
      if (visible) wake();
      else { stopTask?.(); stopTask = null; }
    }, { rootMargin: "64px" });
    // Themes are attributes on the root or on any wrapper.
    const themes = new MutationObserver(recolor);
    for (let element: HTMLElement | null = box; element; element = element.parentElement) themes.observe(element, { attributeFilter: ["data-theme", "data-brand", "data-surface-style"] });

    const react = () => { if (reacts()) { moving = true; wake(); } };
    const at = (event: PointerEvent): [number, number] => {
      const rect = area.getBoundingClientRect(), x = (event.clientX - rect.left) / rect.width;
      return [props.current.rtl ? 1 - x : x, (event.clientY - rect.top) / rect.height];
    };
    const move = (event: PointerEvent) => { moveInput(input, ...at(event)); react(); };
    const press = (event: PointerEvent) => { pressInput(input, ...at(event)); react(); };
    // A finger that lifts is gone. A mouse stays over the box. `pointercancel` comes when the browser starts to scroll.
    const release = (event: PointerEvent) => { releaseInput(input, event.pointerType !== "mouse" || event.type === "pointercancel"); react(); };
    const scroll = () => {
      if (!visible) { offset = null; return; }
      const rect = area.getBoundingClientRect(), place = (innerHeight - rect.top) / (innerHeight + rect.height);
      if (offset === null) placeInput(input, place);
      else scrollInput(input, place, offset - rect.top);
      offset = rect.top;
      react();
    };
    const enter = (event: PointerEvent) => { if (event.pointerType !== "touch") { hovered = true; wake(); } };
    const leave = () => { hovered = false; releaseInput(input, true); react(); };

    recolor();
    if (painter) {
      sizes.observe(area);
      sight.observe(area);
      if (hand) {
        active.addEventListener("pointermove", move, { passive: true });
        active.addEventListener("pointerdown", press, { passive: true });
        active.addEventListener("pointerup", release);
        active.addEventListener("pointercancel", release);
      }
      // Captured, so that the scrolling of any container around the box counts.
      if (scrolls) document.addEventListener("scroll", scroll, { passive: true, capture: true });
      active.addEventListener("pointerenter", enter);
      active.addEventListener("pointerleave", leave);
      calm.addEventListener("change", wake);
    }
    scheme.addEventListener("change", recolor);
    // Styles that arrive after the script bring the real colors with them.
    if (document.readyState !== "complete") window.addEventListener("load", recolor, { once: true });
    redraw.current = (fresh) => (fresh ? recolor() : wake());
    return () => {
      redraw.current = () => {};
      stopTask?.();
      sizes.disconnect();
      sight.disconnect();
      themes.disconnect();
      window.removeEventListener("load", recolor);
      active.removeEventListener("pointermove", move);
      active.removeEventListener("pointerdown", press);
      active.removeEventListener("pointerup", release);
      active.removeEventListener("pointercancel", release);
      document.removeEventListener("scroll", scroll, { capture: true });
      active.removeEventListener("pointerenter", enter);
      active.removeEventListener("pointerleave", leave);
      calm.removeEventListener("change", wake);
      scheme.removeEventListener("change", recolor);
      lease?.giveBack();
    };
  }, [shader, fill]);

  return (
    <div {...rest} ref={composed} className={cn("vds-shader", className)} data-fill={fill || undefined} style={style}>
      <div ref={art} className="vds-shader__art" data-fade={fade === "none" ? undefined : fade} aria-hidden="true" style={{ "--shader-strength": strengthValue, "--shader-grain": grainValue } as CSSProperties}>
        <div className="vds-shader__plain" />
        <canvas ref={canvas} className="vds-shader__canvas" />
        {grainValue > 0 && <div ref={noise} className="vds-shader__grain" />}
      </div>
      {children}
    </div>
  );
}
