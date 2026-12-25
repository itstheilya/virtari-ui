/**
 * Outlines for the page transitions, as `clip-path` polygons. An outline is
 * where the new theme shows. `crest` is the ribbon of color that runs ahead of
 * it, so every effect returns the ribbon's outline and the page's.
 */
export type Side = "top" | "bottom" | "left" | "right";
type Point = readonly [x: number, y: number];

const polygon = (points: Point[]) => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

/** Depth of the edge behind its deepest point, 0 to 1. */
type Edge = (along: number) => number;

const swell = (length: number): Edge => (along) => {
  const turn = (along / length) * Math.PI * 2;
  return 0.5 - 0.36 * Math.sin(turn) - 0.14 * Math.sin(turn * 2.3 + 1.1);
};

/** Paint running down: every run has its own width and length. */
function runs(length: number): Edge {
  const drips: { start: number; width: number; reach: number }[] = [];
  for (let start = 0, i = 0; start < length; i++) {
    const width = 44 + ((i * 37) % 53);
    drips.push({ start, width, reach: i % 2 ? 0.06 + ((i * 29) % 17) / 100 : 0.42 + ((i * 47) % 59) / 100 });
    start += width;
  }
  return (along) => {
    const at = Math.max(0, Math.min(length, along));
    const drip = drips.filter((each) => each.start <= at).at(-1) ?? drips[0];
    const inward = 1 - Math.abs(Math.min(1, (at - drip.start) / drip.width) * 2 - 1);
    // Hollow where two runs meet, round at the tip.
    const side = Math.min(1, inward / 0.85), body = side * side * (3 - 2 * side);
    return 1 - drip.reach * (body * 0.9 + Math.sin((inward * Math.PI) / 2) * 0.1);
  };
}

export interface Sweep {
  /** Fixed outlines, larger than the page. Only `translate` moves them. */
  crest: string;
  page: string;
  from: Point;
  to: Point;
}

/**
 * An edge that crosses the page. The outlines never change, so the browser can
 * move them without repainting and without the main thread.
 */
export function sweep(kind: "wave" | "drip", side: Side, width: number, height: number, ribbon: number): Sweep {
  const upright = side === "top" || side === "bottom";
  const [across, depth] = upright ? [width, height] : [height, width];
  const wave = Math.max(360, Math.min(900, across * 0.7));
  const drift = kind === "wave" ? wave * 0.55 : 0;
  const swing = kind === "wave" ? Math.max(40, Math.min(120, depth * 0.11)) : Math.min(320, depth * 0.36);
  const edge = kind === "wave" ? swell(wave) : runs(across);
  const flip = side === "bottom" || side === "right";
  const place = (along: number, reach: number): Point => {
    const y = flip ? depth - reach : reach;
    return upright ? [along, y] : [y, along];
  };
  const outline = (behind: (along: number) => number) => {
    const step = kind === "wave" ? 12 : 4;
    const points = [place(-drift, -depth), place(across + drift, -depth)];
    for (let along = across + drift; along > -drift; along -= step) points.push(place(along, depth - edge(along) * swing - behind(along)));
    points.push(place(-drift, depth - edge(-drift) * swing - behind(-drift)));
    return polygon(points);
  };
  const shift = (along: number, reach: number): Point => (upright ? [along, flip ? -reach : reach] : [flip ? -reach : reach, along]);
  return {
    crest: outline(() => 0),
    page: outline((along) => (kind === "wave" ? ribbon * (0.55 + 0.45 * Math.sin((along / wave) * Math.PI * 3)) : ribbon * 0.6)),
    from: shift(-drift, -depth),
    to: shift(drift, swing + ribbon),
  };
}

const reachFrom = (x: number, y: number, width: number, height: number) => Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

/** A ring of water: it leaves the control round, breaks into waves and calms down on the way out. */
export function ripple(x: number, y: number, width: number, height: number, ribbon: number) {
  const far = reachFrom(x, y, width, height);
  const swing = Math.max(14, Math.min(44, far * 0.045));
  const steps = 14, corners = 180;
  const frame = (progress: number, behind: number) => {
    const radius = progress * (far + swing + ribbon + 8) - behind * Math.min(1, progress * 6);
    const high = swing * Math.min(1, progress * 3);
    return polygon(Array.from({ length: corners }, (_, i): Point => {
      const turn = (i / corners) * Math.PI * 2;
      const lift = Math.sin(turn * 9 + progress * 7) * 0.65 + Math.sin(turn * 5 - progress * 5) * 0.35;
      const at = Math.max(0, radius + lift * high);
      return [x + Math.cos(turn) * at, y + Math.sin(turn) * at];
    }));
  };
  const frames = (behind: number) => Array.from({ length: steps + 1 }, (_, i) => frame(i / steps, behind));
  return { crest: frames(0), page: frames(ribbon) };
}

export function circle(x: number, y: number, width: number, height: number) {
  return [0, Math.ceil(reachFrom(x, y, width, height))].map((radius) => `circle(${radius}px at ${x}px ${y}px)`);
}

/** Slats that open one after another. */
export function blinds(side: Side, width: number, height: number) {
  const upright = side === "top" || side === "bottom";
  const [across, depth] = upright ? [width, height] : [height, width];
  const slats = Math.max(5, Math.round(depth / 130)), size = depth / slats, late = 0.55, steps = 12;
  const flip = side === "bottom" || side === "right";
  return Array.from({ length: steps + 1 }, (_, i) => {
    const points: [number, number][] = [];
    for (let slat = 0; slat < slats; slat++) {
      const open = Math.max(0, Math.min(1, (i / steps - (slat / slats) * late) / (1 - late)));
      const top = slat * size, end = top + open * (size + 1);
      points.push([0, top], [across, top], [across, end], [0, end]);
    }
    return polygon(points.map(([along, reach]) => {
      const y = flip ? depth - reach : reach;
      return upright ? [along, y] : [y, along];
    }));
  });
}
