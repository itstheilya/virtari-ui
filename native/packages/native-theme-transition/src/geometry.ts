import { Skia, type SkPathBuilder } from "react-native-skia";

export type Side = "top" | "bottom" | "left" | "right";
export type MovingEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet";

/** Milliseconds for each effect, as on the web. */
export const DURATION = { wave: 950, drip: 1000, ripple: 850, circle: 550, blinds: 700, water: 1200, droplet: 1100, fade: 250 } as const;
/** Width of the ribbon of color ahead of the new theme. */
export const RIBBON = { wave: 20, drip: 12, ripple: 14, circle: 0, blinds: 0, water: 0, droplet: 0 } as const;
export const EASE = [0.45, 0.05, 0.35, 1] as const;

export interface Scene {
  effect: MovingEffect;
  side: Side;
  width: number;
  height: number;
  /** Where ripple and circle begin. */
  x: number;
  y: number;
}

const FULL = Math.PI * 2;

/** One run of paint for each stretch of the edge: start, width and how far it runs ahead. */
export function dripRuns(length: number): [start: number, width: number, reach: number][] {
  const runs: [number, number, number][] = [];
  for (let start = 0, i = 0; start < length; i++) {
    const width = 36 + ((i * 37) % 43);
    runs.push([start, width, i % 2 ? 0.06 + ((i * 29) % 17) / 100 : 0.42 + ((i * 47) % 59) / 100]);
    start += width;
  }
  return runs;
}

/**
 * Where the new theme shows, `progress` 0 to 1. `behind` pulls the outline back:
 * 0 gives the ribbon's outer edge, 1 the page's.
 */
export function outline(scene: Scene, runs: readonly (readonly [number, number, number])[], progress: number, behind: number) {
  "worklet";
  const path = Skia.PathBuilder.Make();
  const { side, width, height, x, y } = scene;
  // Without the shader, water is a wave and a droplet is a ripple.
  const effect = scene.effect === "water" ? "wave" : scene.effect === "droplet" ? "ripple" : scene.effect;
  const ribbon = RIBBON[effect];

  if (effect === "circle" || effect === "ripple") {
    const far = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    if (effect === "circle") path.addCircle(x, y, progress * (far + 1));
    else {
      const swing = Math.max(12, Math.min(36, far * 0.045)) * Math.min(1, progress * 3);
      const radius = progress * (far + 60 + ribbon) - behind * ribbon * Math.min(1, progress * 6);
      const corners = 96;
      const point = (i: number) => {
        const turn = (i / corners) * FULL;
        const at = Math.max(0, radius + (Math.sin(turn * 9 + progress * 7) * 0.65 + Math.sin(turn * 5 - progress * 5) * 0.35) * swing);
        return [x + Math.cos(turn) * at, y + Math.sin(turn) * at] as const;
      };
      // Curves between the middles of the sides, so no corner shows on a large ring.
      let [ax, ay] = point(0);
      for (let i = 1; i <= corners + 1; i++) {
        const [bx, by] = point(i);
        if (i === 1) path.moveTo((ax + bx) / 2, (ay + by) / 2);
        else path.quadTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
        ax = bx;
        ay = by;
      }
      path.close();
    }
    return path.detach();
  }

  const upright = side === "top" || side === "bottom";
  const flip = side === "bottom" || side === "right";
  const across = upright ? width : height, depth = upright ? height : width;
  const put = (builder: SkPathBuilder, along: number, reach: number, first = false) => {
    const deep = flip ? depth - reach : reach;
    const px = upright ? along : deep, py = upright ? deep : along;
    if (first) builder.moveTo(px, py);
    else builder.lineTo(px, py);
  };

  if (effect === "blinds") {
    const slats = Math.max(5, Math.round(depth / 110)), size = depth / slats, late = 0.55;
    for (let slat = 0; slat < slats; slat++) {
      const open = Math.max(0, Math.min(1, (progress - (slat / slats) * late) / (1 - late)));
      if (!open) continue;
      const top = slat * size, end = top + open * (size + 1);
      put(path, 0, top, true);
      put(path, across, top);
      put(path, across, end);
      put(path, 0, end);
      path.close();
    }
    return path.detach();
  }

  const wave = Math.max(300, Math.min(900, across * 0.9));
  const swing = effect === "wave" ? Math.max(36, Math.min(100, depth * 0.1)) : Math.min(280, depth * 0.34);
  const front = progress * (depth + swing + ribbon);
  const drift = (progress - 0.5) * wave * 1.1;
  put(path, 0, -1, true);
  put(path, across, -1);
  let run = runs.length - 1;
  const step = effect === "wave" ? 8 : 4;
  for (let along = across; ; along = Math.max(0, along - step)) {
    let back: number;
    if (effect === "wave") {
      const turn = ((along - drift) / wave) * FULL;
      back = (0.5 - 0.36 * Math.sin(turn) - 0.14 * Math.sin(turn * 2.3 + 1.1)) * swing + behind * ribbon * (0.55 + 0.45 * Math.sin(turn * 1.5));
    } else {
      while (run > 0 && runs[run]![0] > along) run--;
      const [start, wide, reach] = runs[run]!;
      const inward = 1 - Math.abs(Math.min(1, (along - start) / wide) * 2 - 1);
      const flank = Math.min(1, inward / 0.85);
      back = (1 - reach * (flank * flank * (3 - 2 * flank) * 0.9 + Math.sin((inward * Math.PI) / 2) * 0.1)) * swing + behind * ribbon * 0.6;
    }
    put(path, along, Math.max(-1, front - back));
    if (along === 0) break;
  }
  path.close();
  return path.detach();
}
