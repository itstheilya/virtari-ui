import type { Theme } from "@virtari-packages/native-core";

/** Width of each size. `full` takes its parent's. */
export const WIDTH = { sm: 192, md: 256, lg: 340 } as const;

/* The drawing, on a grid of 100. The same shares of the width as on the web. */
export const GRID = 100;
export const BAND = { outer: 44, inner: 35.86 };
/** How far out the bead sits, and its radius. */
export const BEAD = { at: 39.8, r: 8 };
/** The drop that trails it, how much the held bead swells, and the dot and marks on them, as parts of the bead. */
export const LATE = 0.72;
export const SWELL = 1.18;
export const DOT = 0.36;
export const MARK = 0.14;
/** Radius of the liquid neck where the bead meets the band. */
export const NECK = 3;
export const CORE = 25;
/** One-color pieces the band is made of. */
export const PIECES = 120;
/** Lightness and chroma of the band and the bead. */
export const TONE = { l: 0.68, c: 0.17 };

/** Closer to the middle than this part of the width a touch belongs to the page, not to the ring. */
export const HOLE = 0.25;
/** Closer than this a small move is a large angle: the bead waits. */
export const BLIND = 0.1;
/** A finger this close to the bead takes it from there: in degrees, and at least so many points. */
export const GRAB = 14;
export const FINGER = 24;
/** A bead let go this close to a mark, in degrees, rests on it. */
export const PULL = 7;

export const ringPaint = ({ color, shadow }: Theme) => ({ ink: color.white, dot: color.white, shade: color.black, dotShadow: shadow.sm });
