import { flushSync } from "react-dom";
import { prefersReducedMotion } from "@virtari-packages/utils";
import { blinds, circle, ripple, sweep, type Side } from "./geometry";
import { LENS, addLens, canRefract, droplet, water } from "./refraction";

export type ThemeTransitionEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet" | "fade" | "none";
export type ThemeTransitionSide = "top" | "bottom" | "start" | "end";

/** An effect from outside this package, such as `themeWave()` of `react-wave`. It runs `update` once and resolves when done. */
export interface ThemeTransitionPlayer {
  (update: () => void, options: Pick<ThemeTransitionOptions, "from" | "origin">): Promise<void>;
  /** Called when the switch is hovered, focused or touched, to load what the effect needs. */
  prepare?: () => void;
}

/**
 * Milliseconds between the press and the effect. The control shows its new state
 * at once, and the page follows when that has been seen.
 */
export const THEME_LEAD = 240;

export interface ThemeTransitionOptions {
  /**
   * `wave` and `drip` cross the page from one side, `blinds` opens slats from one
   * side, `ripple` and `circle` grow from `origin`. `water` and `droplet` are those
   * two with the page bent by the edge, as through water: they need Chromium, and
   * are `wave` and `ripple` elsewhere. Default `wave`.
   */
  effect?: ThemeTransitionEffect | ThemeTransitionPlayer;
  /** Where `wave`, `drip` and `blinds` begin. Default `top`. */
  from?: ThemeTransitionSide;
  /** Where `ripple` and `circle` begin. Default the middle of the page. */
  origin?: Element | { x: number; y: number } | null;
  /** In milliseconds. Each effect has its own default. */
  duration?: number;
  /** Color of the ribbon ahead of `wave`, `drip` and `ripple`. Default the primary color. `false` leaves it out. */
  crest?: string | false;
  /**
   * Wait this long, in milliseconds, before the effect starts. For a control that
   * shows its new state first: set that state, then call with `THEME_LEAD`. `ThemeSwitch` does this by itself.
   */
  lead?: number;
}

const DURATION = { wave: 950, drip: 1000, ripple: 850, circle: 550, blinds: 700, water: 1200, droplet: 1100, fade: 250 };
const RIBBON = { wave: 26, drip: 14, ripple: 16 };
const EASE = "cubic-bezier(0.45, 0.05, 0.35, 1)";

const OLD = "vds-theme-old", NEW = "vds-theme-new";
const GROUP = `::view-transition-group(${NEW})`, PAIR = `::view-transition-image-pair(${NEW})`, PAGE = `::view-transition-new(${NEW})`;

/* Every component fades its own colors when the theme changes. Under a moving
   edge that reads as a page in two themes at once, so the colors land at once.
   The switch keeps its motion. */
const REST = ":not([data-vds-theme-switch], [data-vds-theme-switch] *)";
const STILL = `:root, :root *${REST}, :root *${REST}::before, :root *${REST}::after { transition: none !important; }`;

/* The page before and the page after carry different names, so each gets a box
   of its own and the new one can be moved and clipped as a whole. Names the
   application gives to its own elements would lift them out of the page. */
const named = (name: string) => `
:root { view-transition-name: ${name} !important; }
:root *:not([style*="${LENS}"]) { view-transition-name: none !important; }
::view-transition { pointer-events: none; }
::view-transition-group(${OLD}), ${GROUP}, ::view-transition-old(${OLD}), ${PAGE} { animation: none; mix-blend-mode: normal; }`;

/** An adopted sheet needs no `<style>` element, so a strict content security policy allows it. */
function adopt() {
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  return { sheet, drop: () => { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet); } };
}

export const motionIsOff = () => prefersReducedMotion() || document.documentElement.hasAttribute("data-vds-no-micro");

function centerOf(origin: ThemeTransitionOptions["origin"], width: number, height: number) {
  if (!origin) return { x: width / 2, y: height / 2 };
  if (!(origin instanceof Element)) return origin;
  const box = origin.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function sideOf(from: ThemeTransitionSide): Side {
  if (from === "top" || from === "bottom") return from;
  const rtl = getComputedStyle(document.documentElement).direction === "rtl";
  return (from === "start") === rtl ? "right" : "left";
}

/**
 * Changes the theme behind a moving edge. `update` sets the new theme; React
 * state set inside is rendered at once. Without support for view transitions,
 * or with reduced motion, the theme changes in one step. Resolves when done.
 */
export async function startThemeTransition(update: () => void, options: ThemeTransitionOptions = {}): Promise<void> {
  const { from = "top", origin, lead = 0, crest = "var(--vds-color-primary-solid)" } = options;
  let { effect = "wave" } = options;
  if ((effect === "water" || effect === "droplet") && !canRefract()) effect = effect === "water" ? "wave" : "ripple";
  const apply = () => flushSync(update);
  if (typeof document === "undefined") return update();

  if (lead > 0 && effect !== "none" && !motionIsOff() && !document.hidden) await new Promise((resolve) => { setTimeout(resolve, lead); });

  const { sheet, drop } = adopt();
  const settle = () => requestAnimationFrame(() => requestAnimationFrame(drop));
  if (typeof effect === "function" && !motionIsOff()) {
    try { await effect(() => { sheet.replaceSync(STILL); try { update(); } finally { settle(); } }, { from, origin }); } catch (error) { drop(); throw error; }
    return;
  }
  if (typeof effect === "function" || effect === "none" || motionIsOff() || document.hidden || !document.startViewTransition) {
    sheet.replaceSync(STILL);
    try { apply(); } finally { settle(); }
    return;
  }

  const moving = effect;
  // Measured now, because the update may move the control.
  const point = centerOf(origin, innerWidth, innerHeight);
  sheet.replaceSync(named(OLD));
  const added: Element[] = [];
  const transition = document.startViewTransition(() => {
    sheet.replaceSync(named(NEW) + STILL);
    if (moving === "water" || moving === "droplet") added.push(addLens());
    apply();
  });

  let running: Animation[] = [];
  try {
    await transition.ready;
    running = play(moving, sideOf(from), point, options.duration ?? DURATION[moving], crest, sheet, added);
  } catch {
    // Skipped, by a newer transition or by the browser. The theme has changed all the same.
  }
  try { await transition.finished; } finally {
    // A finished animation would hold its last frame and apply it to the next transition too.
    running.forEach((each) => each.cancel());
    added.forEach((each) => each.remove());
    drop();
  }
}

function play(
  effect: Exclude<ThemeTransitionEffect, "none">, side: Side, { x, y }: { x: number; y: number },
  duration: number, crest: string | false, sheet: CSSStyleSheet, added: Element[],
): Animation[] {
  const root = document.documentElement;
  const box = getComputedStyle(root, GROUP);
  const width = parseFloat(box.width) || innerWidth, height = parseFloat(box.height) || innerHeight;
  const animate = (pseudoElement: string, keyframes: PropertyIndexedKeyframes, easing = EASE) =>
    root.animate(keyframes, { pseudoElement, duration, easing, fill: "both" });
  /* The shadow continues the ribbon's color past the box while the box is off center. */
  const ribbon = crest ? `${GROUP} { background: ${crest}; box-shadow: 0 0 0 100vmax ${crest}; }` : "";

  if (effect === "wave" || effect === "drip") {
    const { crest: ahead, page, from, to } = sweep(effect, side, width, height, crest ? RIBBON[effect] : 0);
    sheet.replaceSync(`${named(NEW)}${ribbon} ${GROUP} { clip-path: ${ahead}; } ${PAIR} { clip-path: ${page}; }`);
    const px = ([a, b]: readonly [number, number], sign = 1) => `${a * sign}px ${b * sign}px`;
    // The box carries the outline across, and the page inside moves back by as much, so it stands still.
    return [animate(GROUP, { translate: [px(from), px(to)] }), animate(PAGE, { translate: [px(from, -1), px(to, -1)] })];
  }
  if (effect === "water" || effect === "droplet") {
    const { svg, css, lens, clip, frame } = effect === "water" ? water(side, width, height) : droplet(x, y, width, height);
    added.push(svg);
    sheet.replaceSync(named(NEW) + css);
    // The edge and the layer that bends it move at one speed, so they stay together.
    const edge = animate(GROUP, { clipPath: clip }, "linear");
    const follow = () => {
      if (!svg.isConnected) return;
      frame(edge.effect?.getComputedTiming().progress ?? 1);
      requestAnimationFrame(follow);
    };
    follow();
    return [edge, animate(`::view-transition-group(${LENS})`, lens, "linear")];
  }
  sheet.replaceSync(named(NEW) + (effect === "ripple" ? ribbon : ""));
  if (effect === "ripple") {
    const rings = ripple(x, y, width, height, crest ? RIBBON.ripple : 0);
    return [animate(GROUP, { clipPath: rings.crest }), animate(PAIR, { clipPath: rings.page })];
  }
  if (effect === "circle") return [animate(GROUP, { clipPath: circle(x, y, width, height) })];
  if (effect === "blinds") return [animate(GROUP, { clipPath: blinds(side, width, height) })];
  return [animate(GROUP, { opacity: [0, 1] }, "ease-out")];
}
