/* Edge refraction for the "liquid" surface style: a CSS backdrop-filter that runs
   the live page behind an element through an SVG displacement map.
   The displacement map and the bezel profile are adapted from Liquid Glass UI
   (MIT), see THIRD_PARTY_NOTICES.md. */
import { useEffect } from "react";

export interface LiquidGlassOptions {
  /** Which elements may become a lens, besides those marked `data-vds-liquid`. */
  selector?: string;
  /** Width of the curved band in px. Default: grows with the element, 5 to 18. */
  depth?: number;
  /** How far the very edge looks inwards, in px. Default: 1.25 times the depth. */
  bend?: number;
  /** How far red and blue part along the bend, 0 to 0.3. Costs two more passes. Default 0. */
  split?: number;
  /** Most lenses at once; those in view win, then the largest. Default 24. */
  maxLenses?: number;
  /** Also run on touch devices, where it costs more battery. Default false. */
  allowCoarsePointer?: boolean;
}

/** Virtari's glass surfaces and larger controls. Elements without a backdrop-filter are skipped. */
export const LIQUID_GLASS_SELECTOR = [
  ".vds-card",
  ".vds-checkbox-card",
  ".vds-radio-card",
  ".vds-timeline-card",
  ".vds-stepper-content",
  ".vds-file-upload-item",
  ".vds-color-picker",
  ".vds-command",
  ".vds-dialog-content",
  ".vds-drawer-content",
  ".vds-popover-content",
  ".vds-dropdown-menu-content",
  ".vds-select-content",
  ".vds-combobox-content",
  ".vds-date-picker-content",
  ".vds-date-range-picker-content",
  ".vds-toast",
  ".vds-sidebar",
  ".vds-header__row",
  ".vds-nav__submenu",
  ".vds-nav__mega",
  ".vds-bottom-nav",
  ".vds-tabs-list",
  ".vds-segmented-control",
  ".vds-button:not([data-size='xs'], [data-size='sm'])",
  ".vds-switch-thumb",
  ".vds-slider-thumb",
].join(",");

const SVG = "http://www.w3.org/2000/svg";
const MARK = "vds-liquid-";
const MIN_SIDE = 16;
const MAP_SIDE = 512;
const MAP_CACHE = 48;
const SETTLE_MS = 120;
/** Per-element tuning, inherited like any custom property. */
const TUNING = ["--vds-liquid-depth", "--vds-liquid-bend", "--vds-liquid-split"];
const STYLE_KEYS = [...TUNING, "--vds-surface-backdrop", "--vds-overlay-backdrop", "--vds-control-backdrop", "border-radius"];

type Corners = [number, number, number, number];
interface Lens {
  id: string;
  key: string;
  filter: SVGFilterElement;
  width: number;
  height: number;
}
interface Entry {
  visible: boolean;
  lens: Lens | null;
  styleKey: string;
  settle?: ReturnType<typeof setTimeout>;
}
interface Plan {
  el: HTMLElement;
  entry: Entry;
  width: number;
  height: number;
  corners: Corners;
  own: string;
  depth: number;
  bend: number;
  split: number;
}

let nextId = 0;
const maps = new Map<string, string>();

/**
 * Only Chromium draws SVG filters behind an element. Safari ignores them and
 * Firefox accepts the value but paints nothing, and no script can read the
 * painted result, so the engine itself has to be recognised.
 */
function isChromium(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined" || !CSS.supports("backdrop-filter", "url(#a) blur(1px)")) return false;
  if (CSS.supports("-moz-appearance", "none") || CSS.supports("-webkit-touch-callout", "none")) return false;
  const brands = (navigator as { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  return brands?.length ? brands.some(({ brand }) => brand === "Chromium") : /\bChrom(e|ium)\/\d/.test(navigator.userAgent);
}

/**
 * Red and green hold the way to look (inwards, along the edge's normal), blue how
 * much of the rim shows. A point a share x of the band in from the edge looks
 * 1 - sqrt((2 - x) x) of the bend further in, which is a round bezel.
 */
function lensMap(width: number, height: number, corners: Corners, depth: number): string {
  const key = [width, height, ...corners, depth].join();
  const known = maps.get(key);
  if (known) {
    maps.delete(key);
    maps.set(key, known);
    return known;
  }
  const shrink = Math.min(1, MAP_SIDE / Math.max(width, height));
  const w = Math.max(1, Math.round(width * shrink));
  const h = Math.max(1, Math.round(height * shrink));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "rgb(128 128 0)";
  ctx.fillRect(0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  const half = Math.min(width, height) / 2;
  // A corner rounder than the band bends along its radius; a tighter one would crease at 45 degrees.
  const radii = corners.map((r) => Math.min(half, Math.max(r, depth)));
  for (let j = 0; j < h; j++) {
    const y = ((j + 0.5) * height) / h;
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5) * width) / w;
      const right = x > width / 2;
      const low = y > height / 2;
      const r = radii[low ? (right ? 2 : 3) : right ? 1 : 0];
      const dx = r - (right ? width - x : x);
      const dy = r - (low ? height - y : y);
      let inset: number;
      let nx = 0;
      let ny = 0;
      if (dx > 0 && dy > 0) {
        const length = Math.hypot(dx, dy) || 1;
        inset = r - length;
        nx = dx / length;
        ny = dy / length;
      } else {
        inset = r - Math.max(dx, dy);
        if (dx > dy) nx = 1;
        else ny = 1;
      }
      if (inset >= depth) continue;
      const t = Math.max(0, inset / depth);
      const pull = 127 * (1 - Math.sqrt((2 - t) * t));
      const at = (j * w + i) * 4;
      image.data[at] = Math.round(128 + (right ? -nx : nx) * pull);
      image.data[at + 1] = Math.round(128 + (low ? -ny : ny) * pull);
      image.data[at + 2] = Math.round(255 * (1 - t * t * (3 - 2 * t)));
    }
  }
  ctx.putImageData(image, 0, 0);
  const href = canvas.toDataURL();
  maps.set(key, href);
  if (maps.size > MAP_CACHE) maps.delete(maps.keys().next().value!);
  return href;
}

/* ── The element's own backdrop-filter, as SVG primitives ── */

const COLOR: Record<string, (amount: number) => string> = {
  saturate: (s) => {
    const row = (r: number, g: number, b: number) => `${r} ${g} ${b} 0 0`;
    const [r, g, b] = [0.213 * (1 - s), 0.715 * (1 - s), 0.072 * (1 - s)];
    return `${row(r + s, g, b)} ${row(r, g + s, b)} ${row(r, g, b + s)} 0 0 0 1 0`;
  },
  contrast: (c) => linear(c, 0.5 - 0.5 * c),
  brightness: (b) => linear(b, 0),
};
function linear(k: number, add: number) {
  return `${k} 0 0 0 ${add} 0 ${k} 0 0 ${add} 0 0 ${k} 0 ${add} 0 0 0 1 0`;
}

type Step = { name: string; amount: number };

/** Null when it holds something this file cannot repeat, so the element is left as it is. */
function parseFilter(value: string): Step[] | null {
  const steps: Step[] = [];
  const rest = value.replace(/([a-z-]+)\(\s*(-?[\d.]+)(px|%)?\s*\)/g, (_, name: string, number: string, unit?: string) => {
    if (name === "blur" || name in COLOR) steps.push({ name, amount: unit === "%" ? Number(number) / 100 : Number(number) });
    else return "?";
    return "";
  });
  return rest.trim() ? null : steps;
}

function node(name: string, attributes: Record<string, string | number>) {
  const el = document.createElementNS(SVG, name);
  for (const key in attributes) el.setAttribute(key, String(attributes[key]));
  return el;
}

/**
 * The page is bent once and then drawn twice: as the CSS asks, blurred and toned, so
 * text on the glass stays readable; and much sharper for the rim, because a bend
 * cannot be seen through a wide blur.
 */
function buildFilter(id: string, { width, height, corners, depth, bend, split }: Plan, steps: Step[]): SVGFilterElement {
  const box = { x: 0, y: 0, width, height };
  const filter = node("filter", { id, ...box, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" }) as SVGFilterElement;
  const add = (name: string, attributes: Record<string, string | number>) => filter.append(node(name, attributes));
  const matrix = (from: string, values: string, result: string) => add("feColorMatrix", { in: from, type: "matrix", values, result });
  // A blur fades towards the filter's edge; full alpha brings the color back.
  const opaque = "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1";

  add("feImage", { ...box, href: lensMap(width, height, corners, depth), preserveAspectRatio: "none", result: "map" });

  const blur = Math.min(1.2, (steps.find(({ name }) => name === "blur")?.amount ?? 0) / 6);
  let from = "SourceGraphic";
  if (blur > 0) {
    add("feGaussianBlur", { in: from, stdDeviation: blur, result: "soft" });
    matrix("soft", opaque, "clear");
    from = "clear";
  }
  const displace = (scale: number, result: string) =>
    add("feDisplacementMap", { in: from, in2: "map", scale: scale * 2, xChannelSelector: "R", yChannelSelector: "G", result });
  if (split > 0) {
    [1 + split, 1, 1 - split].forEach((share, i) => {
      displace(bend * share, `bent${i}`);
      const row = (channel: number) => [0, 1, 2, 3, 4].map((column) => (column === channel && channel === i ? 1 : 0)).join(" ");
      matrix(`bent${i}`, `${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0`, `part${i}`);
    });
    add("feBlend", { in: "part0", in2: "part1", mode: "screen", result: "part01" });
    add("feBlend", { in: "part01", in2: "part2", mode: "screen", result: "bent" });
  } else displace(bend, "bent");

  from = "bent";
  steps.forEach(({ name, amount }, i) => {
    if (name === "blur") {
      add("feGaussianBlur", { in: from, stdDeviation: amount, result: `blur${i}` });
      matrix(`blur${i}`, opaque, `body${i}`);
    } else matrix(from, COLOR[name](amount), `body${i}`);
    from = `body${i}`;
  });
  const body = from;

  from = "bent";
  // Part of the tone: the rim keeps the page's colors, yet small text over it still has 4.5:1.
  steps.forEach(({ name, amount }, i) => {
    if (name === "blur") return;
    matrix(from, COLOR[name](name === "saturate" ? amount : amount + (1 - amount) * 0.4), `rim${i}`);
    from = `rim${i}`;
  });

  matrix("map", "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0", "mask");
  add("feComposite", { in: from, in2: "mask", operator: "in", result: "rim" });
  add("feComposite", { in: "rim", in2: body, operator: "over" });
  return filter;
}

function cornersOf(style: CSSStyleDeclaration, width: number, height: number): Corners {
  const read = (value: string) => (value.includes("%") ? (parseFloat(value) / 100) * Math.min(width, height) : parseFloat(value) || 0);
  const raw = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(read);
  return raw.map((r) => Math.round(Math.min(r, width / 2, height / 2))) as Corners;
}

const isOurs = (value: string) => value.includes(`#${MARK}`);

function start(root: Document | HTMLElement, options: LiquidGlassOptions): () => void {
  const doc = root.ownerDocument ?? (root as Document);
  const top = root === doc ? doc.documentElement : (root as HTMLElement);
  const selector = `${options.selector ?? LIQUID_GLASS_SELECTOR},[data-vds-liquid]`;
  const maxLenses = options.maxLenses ?? 24;
  const entries = new Map<HTMLElement, Entry>();
  const dirty = new Set<HTMLElement>();
  let frame = 0;
  let gone = false;
  let sheet: SVGSVGElement | null = null;

  const schedule = () => {
    frame ||= requestAnimationFrame(run);
  };
  const mark = (el: HTMLElement) => {
    dirty.add(el);
    schedule();
  };

  const seen = new IntersectionObserver((records) => {
    for (const { target, isIntersecting } of records) {
      const entry = entries.get(target as HTMLElement);
      if (!entry || entry.visible === isIntersecting) continue;
      entry.visible = isIntersecting;
      // A lens that scrolls away is kept: it is not painted there, and scrolling back is free.
      if (!entry.lens) mark(target as HTMLElement);
    }
  }, { rootMargin: "100px" });

  const sized = new ResizeObserver((records) => {
    for (const { target, borderBoxSize } of records) {
      const entry = entries.get(target as HTMLElement);
      const box = borderBoxSize[0];
      if (!entry?.lens || !box) continue;
      const vertical = getComputedStyle(target).writingMode !== "horizontal-tb";
      const width = Math.round(vertical ? box.blockSize : box.inlineSize);
      const height = Math.round(vertical ? box.inlineSize : box.blockSize);
      const { lens } = entry;
      if (width === lens.width && height === lens.height) continue;
      // Stretched while it changes, drawn anew once it rests.
      lens.width = width;
      lens.height = height;
      for (const part of [lens.filter, lens.filter.firstElementChild!]) {
        part.setAttribute("width", String(width));
        part.setAttribute("height", String(height));
      }
      clearTimeout(entry.settle);
      entry.settle = setTimeout(() => mark(target as HTMLElement), SETTLE_MS);
    }
  });

  const changed = new MutationObserver((records) => {
    for (const { type, target, attributeName, addedNodes, removedNodes } of records) {
      if (type === "childList") {
        addedNodes.forEach((added) => added instanceof HTMLElement && collect(added, added.parentElement === doc.body));
        gone ||= removedNodes.length > 0;
        if (gone) schedule();
        continue;
      }
      const el = target as HTMLElement;
      if (attributeName === "data-surface-style" || attributeName === "data-theme") {
        entries.forEach((_, known) => el.contains(known) && mark(known));
        continue;
      }
      const entry = entries.get(el);
      if (!entry) {
        if (attributeName !== "style" && el instanceof HTMLElement && el.matches(selector)) track(el);
      } else if (attributeName !== "style" || styleKeyOf(el) !== entry.styleKey) mark(el);
    }
  });

  /** What of the inline style matters here, so a drag that writes `translate` costs nothing. */
  function styleKeyOf(el: HTMLElement) {
    return [...STYLE_KEYS, "backdrop-filter"].map((name) => el.style.getPropertyValue(name)).join("|");
  }

  function track(el: HTMLElement, portalled = false) {
    if (entries.has(el)) return;
    entries.set(el, { visible: false, lens: null, styleKey: "" });
    seen.observe(el);
    // Asked here once, because the observer answers a frame late and a menu would flash.
    // Popups are placed off screen until they are measured, so those count at once.
    const { top: y, bottom, left, right } = el.getBoundingClientRect();
    if (portalled || (bottom > -100 && right > -100 && y < innerHeight + 100 && left < innerWidth + 100)) {
      entries.get(el)!.visible = true;
      mark(el);
    }
  }

  function collect(from: HTMLElement, portalled = false) {
    if (from.matches(selector)) track(from, portalled);
    from.querySelectorAll<HTMLElement>(selector).forEach((el) => track(el, portalled));
  }

  function release(el: HTMLElement, entry: Entry) {
    clearTimeout(entry.settle);
    if (!entry.lens) return;
    if (isOurs(el.style.backdropFilter)) el.style.removeProperty("backdrop-filter");
    sized.unobserve(el);
    entry.lens.filter.remove();
    entry.lens = null;
  }

  function run() {
    frame = 0;
    if (gone) {
      gone = false;
      entries.forEach((entry, el) => {
        if (el.isConnected) return;
        release(el, entry);
        seen.unobserve(el);
        entries.delete(el);
        dirty.delete(el);
      });
    }

    // Write: uncover each element's own value. Read: everything at once. Write: the lenses.
    const asked: [HTMLElement, Entry][] = [];
    for (const el of dirty) {
      const entry = entries.get(el);
      if (!entry || (!entry.visible && !entry.lens)) continue;
      const liquid = el.closest<HTMLElement>("[data-surface-style]")?.dataset.surfaceStyle === "liquid-glass";
      const inline = el.style.backdropFilter;
      if (!liquid || el.dataset.vdsLiquid === "off" || !el.matches(selector) || (inline && !isOurs(inline))) {
        release(el, entry);
        entry.styleKey = styleKeyOf(el);
        continue;
      }
      if (inline) el.style.removeProperty("backdrop-filter");
      asked.push([el, entry]);
    }
    dirty.clear();

    const blurred = new Map<Element, boolean>();
    const underGlass = (el: Element | null): boolean => {
      if (!el) return false;
      let answer = blurred.get(el);
      if (answer === undefined) {
        answer = getComputedStyle(el).backdropFilter !== "none" || underGlass(el.parentElement);
        blurred.set(el, answer);
      }
      return answer;
    };
    const plans = asked.map(([el, entry]): Plan | null => {
      const style = getComputedStyle(el);
      const own = style.backdropFilter;
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      const short = Math.min(width, height);
      if (!own || own === "none" || short < MIN_SIDE || underGlass(el.parentElement)) return null;
      const tuned = (name: string) => {
        const value = parseFloat(style.getPropertyValue(name));
        return Number.isFinite(value) ? Math.max(0, value) : undefined;
      };
      const depth = Math.min(short / 2, tuned(TUNING[0]) ?? options.depth ?? Math.min(18, Math.max(5, short * 0.24)));
      const bend = tuned(TUNING[1]) ?? options.bend ?? depth * 1.25;
      const split = Math.min(0.3, tuned(TUNING[2]) ?? options.split ?? 0);
      if (!depth || !bend) return null;
      return { el, entry, width, height, corners: cornersOf(style, width, height), own, depth: Math.round(depth * 2) / 2, bend, split };
    });

    asked.forEach(([el, entry], i) => {
      const plan = plans[i];
      const steps = plan && parseFilter(plan.own);
      if (!plan || !steps || (!entry.lens && !makeRoom(plan))) release(el, entry);
      else attach(plan, steps);
      entry.styleKey = styleKeyOf(el);
    });
    changed.takeRecords();
  }

  /** At the cap, a lens out of view goes first, then the smallest if the new one is larger. */
  function makeRoom({ width, height }: Plan): boolean {
    const lenses = [...entries].filter(([, { lens }]) => lens);
    if (lenses.length < maxLenses) return true;
    const area = ([, { lens, visible }]: [HTMLElement, Entry]) => (visible ? lens!.width * lens!.height : 0);
    const smallest = lenses.reduce((a, b) => (area(b) < area(a) ? b : a), lenses[0]);
    if (!smallest || area(smallest) >= width * height) return false;
    release(...smallest);
    return true;
  }

  function attach(plan: Plan, steps: Step[]) {
    const { el, entry, width, height } = plan;
    const key = [width, height, ...plan.corners, plan.depth, plan.bend, plan.split, plan.own].join();
    if (entry.lens?.key !== key) {
      // A new id each time: Chromium may keep painting the old picture of a changed filter.
      const id = MARK + ++nextId;
      const filter = buildFilter(id, plan, steps);
      if (!sheet) {
        sheet = node("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute;pointer-events:none" }) as SVGSVGElement;
        doc.body.append(sheet);
      }
      sheet.append(filter);
      if (entry.lens) entry.lens.filter.remove();
      else sized.observe(el);
      entry.lens = { id, key, filter, width, height };
    }
    el.style.setProperty("backdrop-filter", `url("#${entry.lens.id}")`);
  }

  collect(top);
  changed.observe(top, {
    subtree: true,
    childList: true,
    attributeFilter: ["class", "style", "data-surface-style", "data-theme", "data-vds-liquid", "data-variant", "data-size"],
  });
  // Styles that arrive late give a backdrop to elements that had none.
  const refresh = () => entries.forEach((_, el) => mark(el));
  if (doc.readyState !== "complete") addEventListener("load", refresh, { once: true });

  return () => {
    removeEventListener("load", refresh);
    cancelAnimationFrame(frame);
    changed.disconnect();
    seen.disconnect();
    sized.disconnect();
    entries.forEach((entry, el) => release(el, entry));
    entries.clear();
    sheet?.remove();
  };
}

/**
 * Bends the page at the rounded edges of Virtari's glass while the surface style is
 * "liquid". Chromium only; every other browser keeps the CSS blur. Off for reduced
 * transparency, more contrast, forced colors and, by default, touch. Follows all of
 * these live. `data-vds-liquid` opts an element in, `data-vds-liquid="off"` out, and
 * `--vds-liquid-depth`, `--vds-liquid-bend` and `--vds-liquid-split` tune it (plain
 * numbers, px for the first two). Returns the cleanup.
 */
export function enableLiquidGlass(root?: Document | HTMLElement, options: LiquidGlassOptions = {}): () => void {
  if (!isChromium()) return () => {};
  const against = [
    "(prefers-reduced-transparency: reduce)",
    "(prefers-contrast: more)",
    "(forced-colors: active)",
    ...(options.allowCoarsePointer ? [] : ["(pointer: coarse)"]),
  ].map((query) => matchMedia(query));
  let stop: (() => void) | null = null;
  const sync = () => {
    const allowed = !against.some(({ matches }) => matches);
    if (allowed) stop ??= start(root ?? document, options);
    else {
      stop?.();
      stop = null;
    }
  };
  against.forEach((query) => query.addEventListener("change", sync));
  sync();
  return () => {
    against.forEach((query) => query.removeEventListener("change", sync));
    stop?.();
    stop = null;
  };
}

/** `enableLiquidGlass` for the whole document, for as long as the component is mounted. */
export function useLiquidGlass({ selector, depth, bend, split, maxLenses, allowCoarsePointer }: LiquidGlassOptions = {}) {
  useEffect(
    () => enableLiquidGlass(document, { selector, depth, bend, split, maxLenses, allowCoarsePointer }),
    [selector, depth, bend, split, maxLenses, allowCoarsePointer],
  );
}
