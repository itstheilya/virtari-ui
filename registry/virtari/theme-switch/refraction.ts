import type { Side } from "./geometry";

/**
 * Bends the page along the moving edge, like light through water. The browser
 * does the bending on the GPU, with a displacement filter behind a layer that
 * travels with the edge. The water is a raised ridge: it magnifies what is under
 * it, catches light on one side and is in shade on the other, and its surface
 * keeps changing, because two patterns of ripples slide through it in opposite
 * directions.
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

/** How far a point is pushed, each way from -1 to 1, and its light: above 0 lit, below 0 in shade. */
type Bend = (u: number, v: number) => readonly [dx: number, dy: number, light?: number];
interface Layer { bend: Bend; grid: readonly [width: number, height: number] }

function picture(width: number, height: number, paint: (u: number, v: number, into: Uint8ClampedArray, at: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!, image = context.createImageData(width, height);
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) paint((x + 0.5) / width, (y + 0.5) / height, image.data, i);
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

const fade = (t: number) => (Math.abs(t) < 1 ? (1 - t * t) ** 2 : 0);
/** `t` runs across the ridge, -1 behind the edge and 1 ahead of it. The ridge magnifies what is under it. */
const ridge = (t: number) => -0.45 * fade(t) * Math.sin(Math.PI * t);
/** Light comes from the upper left. A slope that faces it is lit, and one that faces away is in shade. */
const LIGHT = [-0.45, -0.89] as const;
const lit = (t: number, aheadX: number, aheadY: number) => 0.24 * 4 * t * (1 - t * t) * (Math.abs(t) < 1 ? 1 : 0) * (aheadX * LIGHT[0] + aheadY * LIGHT[1]) * -1;
/** The two patterns of ripples. Each is whole turns long, so its picture repeats. */
const RIPPLES = [{ turns: 3, high: 0.3, slide: 0.12 }, { turns: 5, high: 0.2, slide: -0.1 }] as const;

function filter(id: string, width: number, height: number, layers: readonly Layer[], strength: number) {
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
  // Outside a picture nothing may move, and that is the middle gray.
  add("feFlood", { ...box, "flood-color": "rgb(128,128,128)", result: "map" });
  const pictures = layers.map(({ bend, grid }, i) => {
    const href = picture(grid[0], grid[1], (u, v, into, at) => {
      const [dx, dy] = bend(u, v);
      into[at] = 128 + Math.max(-1, Math.min(1, dx)) * 127;
      into[at + 1] = 128 + Math.max(-1, Math.min(1, dy)) * 127;
      into[at + 2] = 128;
      into[at + 3] = 255;
    });
    add("feFlood", { ...box, "flood-color": "rgb(128,128,128)", result: "still" });
    const image = add("feImage", { ...box, href, preserveAspectRatio: "none", result: "picture" });
    add("feComposite", { in: "picture", in2: "still", operator: "over", result: `pushes${i}` });
    // The pushes of all pictures add up around the middle gray.
    add("feComposite", { in: "map", in2: `pushes${i}`, operator: "arithmetic", k2: 1, k3: 1, k4: -0.5, result: "map" });
    return image;
  });
  // Red, green and blue bend by different amounts, as in glass, which gives the edge its colors.
  const bends = ["1 0 0 0 0 0 0 0 0 0 0 0 0 0 0", "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0", "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0"].map((channel, i) => {
    const bent = add("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: strength * 2 * (1 + i * 0.12), xChannelSelector: "R", yChannelSelector: "G", result: `bent${i}` });
    add("feColorMatrix", { in: `bent${i}`, type: "matrix", values: `${channel} 0 0 0 1 0`, result: `color${i}` });
    return bent;
  });
  add("feComposite", { in: "color0", in2: "color1", operator: "arithmetic", k2: 1, k3: 1, result: "two" });
  add("feComposite", { in: "two", in2: "color2", operator: "arithmetic", k2: 1, k3: 1, result: "page" });
  const { bend, grid } = layers[0]!;
  const light = add("feImage", {
    ...box, preserveAspectRatio: "none", result: "light",
    href: picture(grid[0], grid[1], (u, v, into, at) => {
      const amount = bend(u, v)[2] ?? 0;
      into[at] = into[at + 1] = into[at + 2] = amount > 0 ? 255 : 0;
      into[at + 3] = Math.min(1, Math.abs(amount)) * 255;
    }),
  });
  const merge = add("feMerge", {});
  for (const from of ["page", "light"]) merge.appendChild(document.createElementNS(SVG, "feMergeNode")).setAttribute("in", from);
  document.body.appendChild(svg);
  const place = (image: Element, x: number, y: number, wide: number, high: number) => {
    for (const [key, value] of Object.entries({ x, y, width: wide, height: high })) image.setAttribute(key, String(value));
  };
  return {
    svg,
    /** Places picture `i`, and the light with the first. */
    place: (i: number, x: number, y: number, wide: number, high: number) => {
      place(pictures[i]!, x, y, wide, high);
      if (!i) place(light, x, y, wide, high);
    },
    /** Sets how far the pictures push, in pixels. */
    push: (amount: number) => bends.forEach((each, i) => each.setAttribute("scale", String(amount * 2 * (1 + i * 0.12)))),
  };
}

export interface Refraction {
  svg: SVGSVGElement;
  /** Rules for the layer. */
  css: string;
  lens: PropertyIndexedKeyframes;
  /** Outline of the new theme, which stays in the middle of the layer. */
  clip: string[];
  /** Called on every frame with the progress, 0 to 1. It moves the ripples. */
  frame: (progress: number) => void;
}

let made = 0;
const GROUP = `::view-transition-group(${LENS})`;
const layer = (id: string, width: number, height: number) =>
  `${GROUP} { animation: none; inset: 0 auto auto 0; width: ${width}px; height: ${height}px; transform: none; backdrop-filter: url(#${id}); }
::view-transition-image-pair(${LENS}) { display: none; }`;

/**
 * A swell of water that crosses the page from one side. The layer moves without
 * the main thread. Only the ripples inside it are moved by script.
 */
export function water(side: Side, width: number, height: number): Refraction {
  const id = `${LENS}-${++made}`;
  const upright = side === "top" || side === "bottom", way = side === "bottom" || side === "right" ? -1 : 1;
  const depth = upright ? height : width, length = upright ? width : height;
  const band = Math.max(160, Math.min(320, depth * 0.34)), strength = band * 0.22;
  /** `along` the edge and `t` across it, for a point of a picture. */
  const point = (u: number, v: number) => [upright ? u : v, ((upright ? v : u) * 2 - 1) * way] as const;
  const turned = (slide: number, ahead: number) => (upright ? [slide, ahead * way] as const : [ahead * way, slide] as const);
  const still: Layer = {
    grid: upright ? [8, 128] : [128, 8],
    bend: (u, v) => {
      const [, t] = point(u, v);
      return [...turned(0, ridge(t)), lit(t, upright ? 0 : way, upright ? way : 0)];
    },
  };
  const ripples = RIPPLES.map(({ turns, high, slide }, i): Layer => ({
    // Twice as long as the edge, so it can slide and still cover it.
    grid: upright ? [512, 64] : [64, 512],
    bend: (u, v) => {
      const [along, t] = point(u, v), turn = along * Math.PI * 2 * turns * 2 + i * 1.7;
      return turned(fade(t) * slide * 2 * Math.cos(turn + t * 3), fade(t) * high * Math.sin(turn));
    },
  }));
  const { svg, place } = filter(id, upright ? width : band, upright ? band : height, [still, ...ripples], strength);
  const frame = (progress: number) => RIPPLES.forEach((_, i) => {
    const at = (i ? progress * 0.55 - 1 : -progress * 0.7) * length;
    if (upright) place(i + 1, at, 0, length * 2, band);
    else place(i + 1, 0, at, band, length * 2);
  });
  frame(0);
  const travel = [way < 0 ? depth : -band, way < 0 ? -band : depth];
  const inset = (left: number) => `inset(${["top", "right", "bottom", "left"].map((each) => (each === { top: "bottom", bottom: "top", left: "right", right: "left" }[side] ? `${left}px` : "-1px")).join(" ")})`;
  return {
    svg,
    css: layer(id, upright ? width : band, upright ? band : height),
    lens: { translate: travel.map((at) => (upright ? `0 ${at}px` : `${at}px 0`)) },
    clip: [depth + band / 2, -band / 2].map(inset),
    frame,
  };
}

/** A ring that spreads from a point, as from a drop that fell into water. It filters the whole page on every frame. */
export function droplet(x: number, y: number, width: number, height: number): Refraction {
  const id = `${LENS}-${++made}`;
  const middle = 0.86, half = 0.14, reach = (Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2) / (middle - half);
  // The push grows with the ring, so the ring keeps its shape from the first frame.
  const push = 0.45 * half;
  const ring = (u: number, v: number) => {
    const px = u * 2 - 1, py = v * 2 - 1, from = Math.hypot(px, py) || 1;
    return [px / from, py / from, (from - middle) / half, Math.atan2(py, px)] as const;
  };
  const still: Layer = {
    grid: [512, 512],
    bend: (u, v) => {
      const [outX, outY, t] = ring(u, v), ahead = ridge(t);
      return [outX * ahead, outY * ahead, lit(t, outX, outY)];
    },
  };
  const ripples = [{ turns: 7, high: 0.3 }, { turns: 12, high: 0.2 }].map(({ turns, high }, i): Layer => ({
    grid: [384, 384],
    bend: (u, v) => {
      const [outX, outY, t, turn] = ring(u, v), ahead = fade(t) * high * Math.sin(turn * turns + i * 1.7), slide = fade(t) * 0.2 * Math.cos(turn * turns);
      return [outX * ahead - outY * slide, outY * ahead + outX * slide];
    },
  }));
  const { svg, place, push: pushBy } = filter(id, width, height, [still, ...ripples], 0);
  const frame = (progress: number) => {
    const radius = Math.max(0.5, progress * reach);
    // The rings of ripples breathe against each other, which moves the crests around the ring.
    [1, 1 + 0.035 * Math.sin(progress * 16), 1 - 0.03 * Math.sin(progress * 11 + 1)].forEach((breath, i) => {
      place(i, x - radius * breath, y - radius * breath, radius * breath * 2, radius * breath * 2);
    });
    pushBy(radius * push);
  };
  frame(0);
  return {
    svg,
    css: layer(id, width, height),
    lens: { opacity: [1, 1] },
    clip: [0, reach * middle].map((radius) => `circle(${radius}px at ${x}px ${y}px)`),
    frame,
  };
}
