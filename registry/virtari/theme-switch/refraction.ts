import type { Side } from "./geometry";

/**
 * Bends the page along the moving edge, like light through water. The browser
 * does the bending on the GPU with a displacement filter behind a small layer
 * that travels with the edge, so nothing is drawn by script while it runs.
 */
export const LENS = "vds-theme-lens";
const SVG = "http://www.w3.org/2000/svg";

/** Chromium is the only engine that applies an SVG filter to what is behind a layer. */
export function canRefract(): boolean {
  if (typeof CSS === "undefined" || !CSS.supports("backdrop-filter", "url(#a) blur(1px)")) return false;
  if (CSS.supports("-moz-appearance", "none") || CSS.supports("-webkit-touch-callout", "none")) return false;
  const brands = (navigator as { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  return brands?.length ? brands.some(({ brand }) => brand === "Chromium") : /\bChrom(e|ium)\/\d/.test(navigator.userAgent);
}

/** The layer has to be on the page when the browser takes its picture of the new theme. */
export function addLens(): HTMLElement {
  const lens = document.createElement("div");
  lens.setAttribute("aria-hidden", "true");
  for (const [name, value] of [["position", "fixed"], ["inset", "0 auto auto 0"], ["width", "1px"], ["height", "1px"], ["pointer-events", "none"], ["view-transition-name", LENS]]) {
    lens.style.setProperty(name, value, "important");
  }
  return document.body.appendChild(lens);
}

/** How far a point is pushed, each way from -1 to 1, and how much light it catches. */
type Bend = (u: number, v: number) => readonly [dx: number, dy: number, light: number];

function images(width: number, height: number, bend: Bend) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const map = context.createImageData(width, height), light = context.createImageData(width, height);
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      const [dx, dy, lit] = bend((x + 0.5) / width, (y + 0.5) / height);
      map.data[i] = 128 + Math.max(-1, Math.min(1, dx)) * 127;
      map.data[i + 1] = 128 + Math.max(-1, Math.min(1, dy)) * 127;
      map.data[i + 2] = 128;
      map.data[i + 3] = 255;
      light.data[i] = light.data[i + 1] = light.data[i + 2] = 255;
      light.data[i + 3] = Math.max(0, Math.min(1, lit)) * 255;
    }
  }
  const url = (data: ImageData) => (context.putImageData(data, 0, 0), canvas.toDataURL());
  return { map: url(map), light: url(light) };
}

const fade = (t: number) => (Math.abs(t) < 1 ? (1 - t * t) ** 2 : 0);
/** `t` runs across the edge, -1 behind it and 1 ahead. `swell` is the height of the water there, -1 to 1. */
function across(t: number, swell: number, reach: number) {
  const push = fade(t) * (swell * 0.7 - 0.5 * Math.sin(Math.PI * t));
  // Where the edge between the themes is seen, after the bending.
  const seen = t + push * reach;
  return [push, 0.6 * Math.exp(-((seen / 0.07) ** 2))] as const;
}

function filter(id: string, width: number, height: number, bend: Bend, grid: readonly [number, number], strength: number) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "fixed";
  const root = svg.appendChild(document.createElementNS(SVG, "filter"));
  const add = (name: string, attributes: Record<string, string | number>) => {
    const node = root.appendChild(document.createElementNS(SVG, name));
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  };
  const box = { x: 0, y: 0, width, height };
  for (const [key, value] of Object.entries({ id, ...box, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) root.setAttribute(key, String(value));
  const { map, light } = images(grid[0], grid[1], bend);
  // Outside the picture nothing may move, and that is the middle gray.
  add("feFlood", { ...box, "flood-color": "rgb(128,128,128)", result: "still" });
  const pushes = add("feImage", { ...box, href: map, preserveAspectRatio: "none", result: "pushes" });
  add("feComposite", { in: "pushes", in2: "still", operator: "over", result: "map" });
  const bends: Element[] = [];
  // Red, green and blue bend by different amounts, as in glass, which gives the edge its colors.
  ["1 0 0 0 0 0 0 0 0 0 0 0 0 0 0", "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0", "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0"].forEach((channel, i) => {
    bends[i] = add("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: strength * 2 * (1 + i * 0.12), xChannelSelector: "R", yChannelSelector: "G", result: `bent${i}` });
    add("feColorMatrix", { in: `bent${i}`, type: "matrix", values: `${channel} 0 0 0 1 0`, result: `color${i}` });
  });
  add("feComposite", { in: "color0", in2: "color1", operator: "arithmetic", k2: 1, k3: 1, result: "two" });
  add("feComposite", { in: "two", in2: "color2", operator: "arithmetic", k2: 1, k3: 1, result: "page" });
  const lights = add("feImage", { ...box, href: light, preserveAspectRatio: "none", result: "light" });
  const merge = add("feMerge", {});
  for (const from of ["page", "light"]) merge.appendChild(document.createElementNS(SVG, "feMergeNode")).setAttribute("in", from);
  document.body.appendChild(svg);
  /** Moves the pictures inside the layer and sets how far they push. */
  const place = (x: number, y: number, size: number, push: number) => {
    for (const image of [pushes, lights]) for (const [key, value] of Object.entries({ x, y, width: size, height: size })) image.setAttribute(key, String(value));
    bends.forEach((each, i) => each.setAttribute("scale", String(push * 2 * (1 + i * 0.12))));
  };
  return { svg, place };
}

export interface Refraction {
  svg: SVGSVGElement;
  /** Rules for the layer. */
  css: string;
  lens: PropertyIndexedKeyframes;
  /** Outline of the new theme, which stays in the middle of the layer. */
  clip: string[];
  /** For a layer that cannot simply be moved: called on every frame with the progress, 0 to 1. */
  frame?: (progress: number) => void;
}

let made = 0;
const GROUP = `::view-transition-group(${LENS})`;
const layer = (id: string, left: number, top: number, width: number, height: number) =>
  `${GROUP} { animation: none; inset: ${top}px auto auto ${left}px; width: ${width}px; height: ${height}px; transform: none; transform-origin: 50% 50%; backdrop-filter: url(#${id}); }
::view-transition-image-pair(${LENS}) { display: none; }`;

/** A swell of water that crosses the page from one side. */
export function water(side: Side, width: number, height: number): Refraction {
  const id = `${LENS}-${++made}`;
  const upright = side === "top" || side === "bottom", flip = side === "bottom" || side === "right";
  const depth = upright ? height : width;
  const band = Math.max(140, Math.min(280, depth * 0.3)), strength = band * 0.26, reach = strength / (band / 2);
  const bend: Bend = (u, v) => {
    const along = upright ? u : v, t = ((upright ? v : u) * 2 - 1) * (flip ? -1 : 1);
    const turn = along * Math.PI * 2;
    const [push, light] = across(t, 0.6 * Math.sin(turn * 1.5 + 0.6) + 0.3 * Math.sin(turn * 4 + 2.1), reach);
    const slide = fade(t) * 0.3 * Math.cos(turn * 3 + t * 3), ahead = push * (flip ? -1 : 1);
    return upright ? [slide, ahead, light] : [ahead, slide, light];
  };
  const { svg } = filter(id, upright ? width : band, upright ? band : height, bend, upright ? [320, 96] : [96, 320], strength);
  const travel = [flip ? depth : -band, flip ? -band : depth];
  const edge = [depth + band / 2, -band / 2].map((left) => `${left}px`);
  const inset = (left: string) => `inset(${["top", "right", "bottom", "left"].map((each) => (each === { top: "bottom", bottom: "top", left: "right", right: "left" }[side] ? left : "-1px")).join(" ")})`;
  return {
    svg,
    css: layer(id, 0, 0, upright ? width : band, upright ? band : height),
    lens: { translate: travel.map((at) => (upright ? `0 ${at}px` : `${at}px 0`)) },
    clip: edge.map(inset),
  };
}

/**
 * A ring that spreads from a point, as from a drop that fell into water. The ring
 * grows, so its pictures are placed again on every frame, which needs the main thread.
 */
export function droplet(x: number, y: number, width: number, height: number): Refraction {
  const id = `${LENS}-${++made}`;
  const middle = 0.88, half = 0.12, reach = (Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2) / (middle - half);
  // The push grows with the ring, so the ring keeps its shape from the first frame.
  const push = 0.4 * half, give = push / half;
  const bend: Bend = (u, v) => {
    const px = u * 2 - 1, py = v * 2 - 1, from = Math.hypot(px, py) || 1, turn = Math.atan2(py, px);
    const t = (from - middle) / half;
    if (Math.abs(t) >= 1) return [0, 0, 0];
    const [ahead, light] = across(t, 0.5 * Math.sin(turn * 7 + 1) + 0.3 * Math.sin(turn * 13), give);
    const slide = fade(t) * 0.25 * Math.cos(turn * 9);
    return [(px / from) * ahead - (py / from) * slide, (py / from) * ahead + (px / from) * slide, light];
  };
  const { svg, place } = filter(id, width, height, bend, [512, 512], 0);
  const frame = (progress: number) => {
    const radius = Math.max(0.5, progress * reach);
    place(x - radius, y - radius, radius * 2, radius * push);
  };
  frame(0);
  return {
    svg,
    css: layer(id, 0, 0, width, height),
    lens: { opacity: [1, 1] },
    clip: [0, reach * middle].map((radius) => `circle(${radius}px at ${x}px ${y}px)`),
    frame,
  };
}
