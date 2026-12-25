import { flushSync } from "react-dom";
import { createShaderLayer, type ShaderPaletteInput } from "../shaders";
import { BURST_TIME, burst, burstFront, type BurstFront } from "../../lib/shaders-core/shaders/burst";
import { SURGE_TIME, surge, surgeFront } from "../../lib/shaders-core/shaders/surge";
import { prefersReducedMotion } from "../../lib/utils/spring";
import { canBend, leanLens, lensHost, frontLens } from "./lens";

export type WaveFrom = "origin" | "top" | "bottom" | "start" | "end";
type Point = { x: number; y: number };

export interface WaveOptions {
  /** The box the wave crosses, such as a card. Default the whole page. */
  target?: Element | null;
  /**
   * Changes the content. React state set inside is rendered at once, and the new
   * content shows behind the wave. Without it the wave only passes, as for a confirmation.
   */
  update?: () => void;
  /** `origin`, a ring that leaves one place, or a side, from which a broad band crosses. Default `origin`. */
  from?: WaveFrom;
  /** What was pressed, or a point in the viewport. The ring leaves from it, and a band is centered on it. Default the middle. */
  origin?: Element | Point | null;
  /**
   * A palette of the shaders, or one to four CSS colors. Default `brand`, the
   * colors of the box around it. When the
   * update changes the theme, give one for each theme that it can turn to.
   */
  palette?: ShaderPaletteInput | { dark: ShaderPaletteInput; light: ShaderPaletteInput };
  /** Before a band crosses, the page leans towards `origin` for a moment. Default true for the page, false for a box. */
  lean?: boolean;
}

/** Milliseconds the page leans before a band leaves. */
const LEAN = 340;
/** How long the first wave may wait for its shader before the change goes on without it. */
const PATIENCE = 700;
const SIDES = ["top", "bottom", "start", "end"] as const;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/** Everything outside a soft outline with round corners: four corners and the four strips between them. */
function cutOut({ left, top, right, bottom, round, soft }: BurstFront, width: number, height: number): string {
  if (!soft) return "";
  const r = Math.max(round, soft), snap = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio, size = (value: number) => Math.max(0, value);
  // Whole pixels of the screen, so that no line shows where two parts meet.
  const x1 = snap(left + r), x2 = Math.max(x1, snap(right - r)), y1 = snap(top + r), y2 = Math.max(y1, snap(bottom - r));
  const from = (r - soft).toFixed(1), to = (r + soft).toFixed(1), parts: [image: string, x: number, y: number, wide: number, high: number][] = [];
  const add = (x: number, y: number, x3: number, y3: number, image: (cx: number, cy: number) => string) => {
    const [a, b, c, d] = [size(x), size(y), Math.min(width, x3), Math.min(height, y3)];
    if (c > a && d > b) parts.push([image(a, b), a, b, c - a, d - b]);
  };
  const corner = (cx: number, cy: number) => (a: number, b: number) => `radial-gradient(circle at ${cx - a}px ${cy - b}px, transparent ${from}px, #000 ${to}px)`;
  const strip = (way: string, length: number) => () => `linear-gradient(to ${way}, transparent ${(length + +from).toFixed(1)}px, #000 ${(length + +to).toFixed(1)}px)`;
  add(0, 0, x1, y1, corner(x1, y1));
  add(x2, 0, width, y1, corner(x2, y1));
  add(0, y2, x1, height, corner(x1, y2));
  add(x2, y2, width, height, corner(x2, y2));
  add(x1, 0, x2, y1, strip("top", Math.min(0, height - y1)));
  add(x1, y2, x2, height, strip("bottom", Math.min(0, y2)));
  add(0, y1, x1, y2, strip("left", Math.min(0, width - x1)));
  add(x2, y1, width, y2, strip("right", Math.min(0, x2)));
  if (!parts.length) return "mask-image: linear-gradient(transparent, transparent);";
  const list = (each: (part: (typeof parts)[number]) => string) => parts.map(each).join(", ");
  return `mask-image: ${list(([image]) => image)}; mask-position: ${list(([, x, y]) => `${x}px ${y}px`)}; mask-size: ${list(([, , , wide, high]) => `${wide}px ${high}px`)}; mask-repeat: no-repeat;`;
}

const motionIsOff = () => prefersReducedMotion() || document.documentElement.hasAttribute("data-vds-no-micro");
/** Whoever asks for more contrast gets plain surfaces, as with every shader. */
const plain = () => motionIsOff() || matchMedia("(prefers-contrast: more), (forced-colors: active)").matches;
let count = 0;
/** The wave that crosses each target now. A newer one ends the wait of an older one. */
const turns = new WeakMap<Element, number>();

function adopt() {
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  return { sheet, drop: () => { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet); } };
}

/** A layer over everything, dialogs included. It takes no press. */
function openStage() {
  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden", "true");
  stage.setAttribute("data-vds-wave-stage", "");
  // Some browsers and embedded views have no popover. There it lies on top by its order alone.
  stage.popover = "manual";
  stage.style.cssText = "position:fixed;inset:0 auto auto 0;display:block;margin:0;padding:0;border:0;max-width:none;max-height:none;background:none;overflow:hidden;pointer-events:none;z-index:2147483647";
  document.body.append(stage);
  stage.showPopover?.();
  return stage;
}

/** Compiles the shaders ahead, so that the first wave starts at once. Call it when a control that starts one is hovered or focused. */
export function prepareWave(from: WaveFrom = "origin"): void {
  if (typeof document === "undefined" || plain()) return;
  const layer = from === "origin" ? createShaderLayer(burst) : createShaderLayer(surge);
  if (!layer) return;
  layer.color(document.body, "dusk");
  void layer.ready.then(() => layer.dispose());
}

/**
 * Sends a wave of color across the page or one box, and shows the change behind
 * it. Resolves when the new content is fully there; the last light fades after
 * that. With reduced motion, more contrast, animations turned off or no WebGL
 * the change happens in one step. See THIRD_PARTY_NOTICES.md.
 */
export async function playWave(options: WaveOptions = {}): Promise<void> {
  const { target = null, update, from = "origin", origin, palette = "brand", lean = !target } = options;
  if (typeof document === "undefined") return update?.();
  const change = () => { if (update) flushSync(update); };
  const root = document.documentElement, host = (target ?? document.body) as HTMLElement;
  const ring = from === "origin", layer = plain() || document.hidden ? null : ring ? createShaderLayer(burst) : createShaderLayer(surge);
  if (!layer) return change();

  const turn = ++count, id = `vds-wave-${turn}`, stage = openStage();
  turns.set(host, turn);
  const bends = canBend(), svg = bends ? lensHost() : null, { sheet, drop } = adopt();
  let cleaned = false;
  const clean = () => {
    if (cleaned) return;
    cleaned = true;
    layer.dispose();
    stage.remove();
    svg?.remove();
    drop();
  };

  // Where it is. A box is followed, since the page may scroll under it.
  // A right-to-left page in a frame has its scrollbar on the left, and a fixed layer starts after it.
  const edge = stage.getBoundingClientRect().left;
  let left = 0, top = 0, width = 1, height = 1, corner = 0;
  const place = () => {
    const box = target ? target.getBoundingClientRect() : { left: edge, top: 0, width: root.clientWidth, height: innerHeight };
    ({ left, top } = box);
    if (box.width !== width || box.height !== height) {
      ({ width, height } = box);
      corner = target ? parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0 : 0;
      stage.style.width = `${width}px`;
      stage.style.height = `${height}px`;
      stage.style.borderRadius = `${corner}px`;
      layer.resize(width, height);
    }
    stage.style.translate = `${left - edge}px ${top}px`;
  };
  place();
  stage.append(layer.canvas);
  /** Until the theme has turned, the colors are already those of the theme that comes. */
  const color = (turned: boolean) => {
    if (typeof palette === "string" || !("dark" in palette)) return layer.color(host, palette);
    const dark = layer.color(host, palette.dark) === turned;
    return dark || layer.color(host, palette.light);
  };
  color(false);

  const start = origin instanceof Element ? origin.getBoundingClientRect() : null;
  const at = start ? { x: start.left + start.width / 2 - left, y: start.top + start.height / 2 - top } : origin ? { x: (origin as Point).x - left, y: (origin as Point).y - top } : { x: width / 2, y: height / 2 };
  at.x = Math.min(width, Math.max(0, at.x));
  at.y = Math.min(height, Math.max(0, at.y));
  const mirror = getComputedStyle(host).direction === "rtl", side = Math.max(0, SIDES.indexOf(from as (typeof SIDES)[number]));
  const across = side > 1, backwards = across ? (side === 2) === mirror : side === 1;
  const middle = across ? at.y / height : at.x / width;

  const leaning = !ring && lean && svg ? leanLens(svg, width, height, at.x, at.y) : null;
  const ringing = ring && svg ? frontLens(svg, width, height, (progress) => burstFront(progress, width, height, at.x, at.y, corner), target ? 3 : 0, corner) : null;
  let transition: ViewTransition | null = null, holding = false, filter = "";
  /** While the browser holds the old content, only the group of the layer can bend what is behind it. */
  const bend = (next: string) => {
    if (next === filter) return;
    filter = next;
    if (!holding) stage.style.backdropFilter = next;
  };

  const paint = (progress: number, light: number, pull: number) => {
    if (ring) {
      const front = burstFront(progress, width, height, at.x, at.y, corner);
      layer.paint({ progress, x: mirror ? 1 - at.x / width : at.x / width, y: at.y / height, corner }, { mirror });
      if (ringing) bend(front.force > 0.01 ? ringing.set(front, 20 * front.unit * front.force, 9 * front.unit * front.force) : "");
      return front.gone;
    }
    layer.paint({ progress, side, at: !across && mirror ? 1 - middle : middle, light }, { mirror });
    if (leaning) {
      leaning.set(pull);
      bend(pull > 0.01 ? leaning.url : "");
    }
    return surgeFront(progress).gone;
  };

  /** What is left of the old content: a soft edge where the front is. */
  const mask = (progress: number): string => {
    // What the browser holds of the whole page begins under that scrollbar.
    const shift = target ? 0 : edge;
    if (ring) {
      const front = burstFront(progress, width, height, at.x, at.y, corner);
      return cutOut({ ...front, left: front.left + shift, right: front.right + shift }, width + shift, height);
    }
    // A wide ellipse, whose tip has the same bow as the band.
    const { at: front, soft } = surgeFront(progress), tall = 1.94, long = across ? height : width, deep = across ? width : height;
    const center = (backwards ? 1 - (front - tall) : front - tall) * deep, size = [2 * long, tall * deep], spot = [middle * long, center];
    if (across) { size.reverse(); spot.reverse(); }
    spot[0]! += shift;
    return `mask-image: radial-gradient(${size.map((each) => `${each.toFixed(0)}px`).join(" ")} at ${spot.map((each) => `${each.toFixed(1)}px`).join(" ")}, transparent ${(100 * (1 - soft / tall)).toFixed(2)}%, #000 ${(100 * (1 + soft / tall)).toFixed(2)}%);`;
  };

  /* The old and the new content carry different names, so each gets a box of its
     own. The old one lies on top and is cut along the front. For one box, the rest
     of the page is not held at all. Names of the application's own would lift
     elements out of the content. */
  const subject = target ? `[data-vds-wave="${id}"]` : ":root";
  const names = (which: "old" | "new") => `
:root { view-transition-name: ${target ? "none" : `${id}-${which}`} !important; }
:root *:not([data-vds-wave-stage="${id}"]) { view-transition-name: none !important; }
${target ? `:root ${subject}${subject} { view-transition-name: ${id}-${which} !important; }` : ""}
[data-vds-wave-stage="${id}"] { view-transition-name: ${id} !important; }
@keyframes ${id} { from { opacity: 1 } to { opacity: 1 } }
::view-transition { pointer-events: none; }
::view-transition-group(*) { animation: ${id} 60s both; }
::view-transition-old(*), ::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
::view-transition-old(${id}) { display: none; }
::view-transition-group(${id}-new) { z-index: 1; }
::view-transition-group(${id}-old) { z-index: 2; }
::view-transition-group(${id}) { z-index: 3; }`;
  const cut = (progress: number) => sheet.replaceSync(`${names("new")}
::view-transition-image-pair(${id}-old) { ${mask(progress)} }
::view-transition-group(${id}) { backdrop-filter: ${filter || "none"}; }`);

  const frames = (each: (passed: number) => boolean) => new Promise<void>((resolve) => {
    let began = -1;
    const tick = (now: number) => {
      if (began < 0) began = now;
      if (cleaned || !each(now - began)) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  try {
    const ready = await Promise.race([layer.ready, new Promise<false>((resolve) => { setTimeout(() => resolve(false), PATIENCE); })]);
    if (!ready || turns.get(host) !== turn) { clean(); return change(); }
    if (!ring) {
      const wait = lean ? LEAN : 90;
      await frames((passed) => {
        place();
        const k = ease(passed / wait);
        paint(0, 0.65 * k, lean ? k : 0);
        return passed < wait && turns.get(host) === turn;
      });
    }
    if (update && document.startViewTransition && turns.get(host) === turn) {
      stage.setAttribute("data-vds-wave-stage", id);
      target?.setAttribute("data-vds-wave", id);
      sheet.replaceSync(names("old"));
      transition = document.startViewTransition(() => {
        sheet.replaceSync(names("new"));
        change();
        place();
        // The colors of the new theme, when that is what changed.
        color(true);
        holding = true;
        stage.style.backdropFilter = "";
        cut(0);
      });
      transition.finished.catch(() => {}).then(() => {
        holding = false;
        transition = null;
        target?.removeAttribute("data-vds-wave");
        stage.removeAttribute("data-vds-wave-stage");
        if (!cleaned) { sheet.replaceSync(""); stage.style.backdropFilter = filter; }
      });
      // Skipped, by a newer transition or by the browser: the content has changed all the same.
      await transition.ready.catch(() => {});
    } else change();

    const time = ring ? BURST_TIME : SURGE_TIME;
    await new Promise<void>((there) => {
      void frames((passed) => {
        const progress = Math.min(1, passed / time);
        if (target && !target.isConnected) { transition?.skipTransition(); there(); return false; }
        place();
        const gone = paint(progress, 0.65 + 0.35 * ease(passed / 160), lean ? (1 - Math.min(1, passed / 260)) ** 2 : 0);
        if (holding) cut(progress);
        if (gone || progress === 1) { transition?.skipTransition(); there(); }
        return progress < 1;
      }).then(clean);
    });
  } catch (error) {
    transition?.skipTransition();
    clean();
    throw error;
  }
}
