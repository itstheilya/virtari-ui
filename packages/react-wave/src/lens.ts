const SVG = "http://www.w3.org/2000/svg";
/** Pixels of a map. It holds only smooth pushes, so a small one is enough. */
const GRID = 128;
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

/** Widths of the ring as a share of its radius, for which a map is made. The nearest one is used. */
const WIDTHS = [2.4, 1.5, 1, 0.68, 0.46, 0.32, 0.22, 0.15];

/** The page is pushed outwards along a ring, and blurred there. */
export function ringLens(svg: SVGSVGElement, width: number, height: number, x: number, y: number, rim: number) {
  const all = WIDTHS.map((wide) => {
    const reach = 1 + 2.2 * wide;
    return { wide, reach, it: lens(svg, width, height, (u, v) => {
      const dx = (u * 2 - 1) * reach, dy = (v * 2 - 1) * reach, far = Math.hypot(dx, dy) || 1, off = (far - 1) / wide;
      const push = off > 0 ? bell(off / 0.85) : bell(off / 1.5), end = Math.min(1, Math.max(0, (reach - far) / (0.4 * wide)));
      return [(-dx / far) * push * end * Math.min(1, far * 3), (-dy / far) * push * end * Math.min(1, far * 3), (off > 0 ? bell(off / 0.6) : bell(off / 1.6)) * end];
    }, rim) };
  });
  return {
    /** Returns the filter to use now. */
    set(radius: number, band: number, push: number, blur: number): string {
      const share = band / Math.max(radius, 1);
      const { it, reach, wide } = all.reduce((best, each) => (Math.abs(Math.log(each.wide / share)) < Math.abs(Math.log(best.wide / share)) ? each : best));
      // The ring keeps its place; its width is the one of the map.
      const size = Math.max(radius, band / wide) * reach;
      it.set(x - size, y - size, size * 2, size * 2, push, blur);
      return it.url;
    },
  };
}
