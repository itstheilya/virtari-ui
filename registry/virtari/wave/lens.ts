import type { BurstFront } from "../../lib/shaders-core/shaders/burst";

const SVG = "http://www.w3.org/2000/svg";
/** Pixels of a map. It holds only smooth pushes, so a small one is enough. */
const GRID = 64;
let made = 0;

/**
 * Chromium is the only engine that bends what is behind a layer. A phone is left
 * out too: there the bend would cost more than the color it accompanies.
 */
export function canBend(): boolean {
  if (matchMedia("(pointer: coarse)").matches || !CSS.supports("backdrop-filter", "url(#a) blur(1px)")) return false;
  if (CSS.supports("-moz-appearance", "none") || CSS.supports("-webkit-touch-callout", "none")) return false;
  const brands = (navigator as { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  return brands?.length ? brands.some(({ brand }) => brand === "Chromium") : /\bChrom(e|ium)\/\d/.test(navigator.userAgent);
}

/** How far a point is pushed, each way from -1 to 1, and how blurred it is, 0 to 1. `x` and `y` run from 0 to 1. */
type Push = (x: number, y: number) => readonly [dx: number, dy: number, blur: number];

function map(push: Push): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRID;
  const context = canvas.getContext("2d")!, image = context.createImageData(GRID, GRID);
  for (let y = 0, i = 0; y < GRID; y++) for (let x = 0; x < GRID; x++, i += 4) {
    const [dx, dy, blur] = push((x + 0.5) / GRID, (y + 0.5) / GRID);
    image.data.set([128 + dx * 127, 128 + dy * 127, blur * 255, 255], i);
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export interface Lens {
  /** For `backdrop-filter`. */
  url: string;
  /** Places the map and sets how far it pushes and how much it blurs, in pixels. */
  set(x: number, y: number, width: number, height: number, push: number, blur: number): void;
}

/** A filter that pushes and blurs what is behind a layer of this size. */
function lens(svg: SVGSVGElement, width: number, height: number, push: Push, rim = 0): Lens {
  const id = `vds-wave-lens-${++made}`, filter = svg.appendChild(document.createElementNS(SVG, "filter"));
  const add = (name: string, attributes: Record<string, string | number>) => {
    const node = filter.appendChild(document.createElementNS(SVG, name));
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  };
  const box = { x: 0, y: 0, width, height };
  for (const [key, value] of Object.entries({ id, ...box, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) filter.setAttribute(key, String(value));
  // Outside the map nothing may move, and that is the middle gray.
  add("feFlood", { ...box, "flood-color": "rgb(128,128,0)", result: "still" });
  const image = add("feImage", { ...box, href: map(push), preserveAspectRatio: "none", result: "picture" });
  // The rim of a box, where its border is, keeps its place.
  add("feFlood", { x: rim, y: rim, width: Math.max(0, width - 2 * rim), height: Math.max(0, height - 2 * rim), "flood-color": "rgb(0,0,0)", result: "inner" });
  add("feComposite", { in: "picture", in2: "inner", operator: "in", result: "moved" });
  add("feComposite", { in: "moved", in2: "still", operator: "over", result: "map" });
  const bend = add("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: 0, xChannelSelector: "R", yChannelSelector: "G", result: "bent" });
  const soft = add("feGaussianBlur", { in: "bent", stdDeviation: 0, result: "soft" });
  // The blue of the map says where the blurred copy lies over the sharp one.
  add("feColorMatrix", { in: "map", type: "matrix", values: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0", result: "where" });
  add("feComposite", { in: "soft", in2: "where", operator: "in", result: "patch" });
  add("feComposite", { in: "patch", in2: "bent", operator: "over" });
  return {
    url: `url(#${id})`,
    set(x, y, wide, high, far, blur) {
      for (const [key, value] of Object.entries({ x, y, width: wide, height: high })) image.setAttribute(key, value.toFixed(1));
      bend.setAttribute("scale", (far * 2.008).toFixed(2));
      soft.setAttribute("stdDeviation", blur.toFixed(2));
    },
  };
}

export function lensHost(): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "fixed";
  return document.body.appendChild(svg);
}

const bell = (x: number) => Math.exp(-x * x);

/** The page is drawn in towards a point, which itself stays where it is. */
export function leanLens(svg: SVGSVGElement, width: number, height: number, x: number, y: number) {
  const reach = 0.45 * Math.min(width, height) * 1.6, most = 0.16 * reach;
  const it = lens(svg, width, height, (u, v) => {
    const dx = u * width - x, dy = v * height - y, far = Math.hypot(dx, dy) || 1;
    // Largest at `reach`, where it is 1.
    const push = (far / reach) * Math.exp(1 - far / reach);
    return [(dx / far) * push, (dy / far) * push, push * push * Math.min(1, far / reach)];
  });
  return { url: it.url, set: (amount: number) => it.set(0, 0, width, height, (most / Math.E) * amount, 5 * amount) };
}

/** The moments, as shares of the time, for which a map of the front is made. Between them the nearest one is stretched. */
const MOMENTS = [0.07, 0.085, 0.11, 0.15, 0.2, 0.28, 0.4];

/** The page is pushed outwards along the front, and blurred there. */
export function frontLens(svg: SVGSVGElement, width: number, height: number, frontAt: (progress: number) => BurstFront, rim: number, edge: number) {
  const box = Math.min(edge, width / 2, height / 2);
  /** The border of a box keeps its place, round corners included. */
  const held = (x: number, y: number) => {
    if (!rim) return 1;
    const qx = Math.abs(x - width / 2) - width / 2 + box, qy = Math.abs(y - height / 2) - height / 2 + box;
    const inside = box - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
    return Math.min(1, Math.max(0, (inside - rim - 8) / 12));
  };
  const all = MOMENTS.map((moment) => {
    const front = frontAt(moment), { left, top, right, bottom, round } = front, band = 90 * front.unit, margin = 2.2 * band;
    const x0 = left - margin, y0 = top - margin, wide = right - left + 2 * margin, high = bottom - top + 2 * margin;
    const it = lens(svg, width, height, (u, v) => {
      const px = x0 + u * wide, py = y0 + v * high, dx = px - (left + right) / 2, dy = py - (top + bottom) / 2;
      const qx = Math.abs(dx) - (right - left) / 2 + round, qy = Math.abs(dy) - (bottom - top) / 2 + round;
      const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), off = (corner + Math.min(Math.max(qx, qy), 0) - round) / band;
      // Straight away from the outline: along the round corner, or along the nearer side.
      const ax = corner ? Math.max(qx, 0) / corner : qx > qy ? 1 : 0, ay = corner ? Math.max(qy, 0) / corner : qx > qy ? 0 : 1;
      const push = off > 0 ? bell(off / 0.85) : bell(off / 0.8) * Math.min(1, corner / (0.3 * round + 1)), end = Math.min(1, Math.max(0, (2.2 - off) / 0.4)) * held(px, py);
      return [-Math.sign(dx) * ax * push * end, -Math.sign(dy) * ay * push * end, (off > 0 ? bell(off / 0.6) : bell(off / 0.7)) * end];
    }, rim);
    return { it, left, top, right, bottom, margin };
  });
  return {
    /** Returns the filter to use now. */
    set({ left, top, right, bottom }: BurstFront, push: number, blur: number): string {
      const wide = right - left;
      const near = all.reduce((best, each) => (Math.abs(each.right - each.left - wide) < Math.abs(best.right - best.left - wide) ? each : best));
      const sx = wide / (near.right - near.left), sy = (bottom - top) / (near.bottom - near.top);
      near.it.set(left - near.margin * sx, top - near.margin * sy, wide + 2 * near.margin * sx, bottom - top + 2 * near.margin * sy, push, blur);
      return near.it.url;
    },
  };
}
