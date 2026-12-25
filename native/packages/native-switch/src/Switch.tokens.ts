import type { Theme } from "@virtari-packages/native-core";

export type SwitchSize = "sm" | "md" | "lg";
interface Geometry { width: number; height: number; knob: number }

/* The knob fills the track but for an even gap, so the two curves stay concentric. */
export const SWITCH_GAP = 2;
const touch: Record<SwitchSize, Geometry> = {
  sm: { width: 40, height: 24, knob: 20 },
  md: { width: 48, height: 28, knob: 24 },
  lg: { width: 56, height: 32, knob: 28 },
};
const compact: Record<SwitchSize, Geometry> = {
  sm: { width: 32, height: 18, knob: 14 },
  md: { width: 44, height: 24, knob: 20 },
  lg: { width: 56, height: 32, knob: 28 },
};
export const switchGeometry = ({ density }: Theme, size: SwitchSize) => (density === "touch" ? touch : compact)[size];

/** How a held knob widens and lifts. */
export const HELD = { x: 0.26, y: 0.12 };
/**
 * The held knob as a lens: 1.55 times as tall as the knob, 125 to 79 wide to tall and no wider than 125/137 of the track.
 * A knob that crosses by itself is one too until it is within `landed` of the way from its end.
 */
export const LENS = { tall: 1.55, wide: 125 / 79, ofTrack: 125 / 137, landed: 0.08 };
export const switchLens = ({ width, knob }: Geometry) => {
  const tall = knob * LENS.tall;
  return { x: Math.min(tall * LENS.wide, width * LENS.ofTrack) / knob - 1, y: LENS.tall - 1 };
};

/** Points the knob can be pulled past the end of its track. */
export const OVERPULL = 5;
/** It lands on the side it would reach after this many seconds at the speed it is let go. */
export const GLIDE = 0.1;

export const switchPaint = ({ color, shadow }: Theme) => ({
  off: color.borderInteractive,
  on: color.primarySolid,
  knob: color.white,
  rest: shadow.sm,
  lifted: shadow.md,
});
