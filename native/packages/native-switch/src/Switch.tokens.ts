import type { Theme } from "@virtari-packages/native-core";

export type SwitchSize = "sm" | "md" | "lg";
interface Geometry { width: number; height: number; knob: number }

/* The knob is a pill, 1.4 times as wide as it is tall, and fills the track but for an even gap, so the two curves stay concentric. */
export const SWITCH_GAP = 2;
const KNOB_WIDE = 1.4;
const touch: Record<SwitchSize, Geometry> = {
  sm: { width: 50, height: 24, knob: 20 },
  md: { width: 58, height: 28, knob: 24 },
  lg: { width: 66, height: 32, knob: 28 },
};
const compact: Record<SwitchSize, Geometry> = {
  sm: { width: 38, height: 18, knob: 14 },
  md: { width: 50, height: 24, knob: 20 },
  lg: { width: 66, height: 32, knob: 28 },
};
export const switchGeometry = ({ density }: Theme, size: SwitchSize) => {
  const box = (density === "touch" ? touch : compact)[size];
  return { ...box, wide: box.knob * KNOB_WIDE };
};

/** How much a held knob grows without a lens. */
export const HELD = 0.12;
/**
 * The held knob as a lens: 1.6 times the knob, and no wider than 0.91 of the track. It shows the whole track at 0.84, with the
 * page around it. A knob that crosses by itself is one too until it is within `landed` of the way from its end.
 */
export const LENS = { grown: 1.6, ofTrack: 0.91, zoom: 0.84, landed: 0.08 };
export const switchLens = ({ width, wide }: ReturnType<typeof switchGeometry>) => ({ x: Math.min(LENS.grown, (width * LENS.ofTrack) / wide) - 1, y: LENS.grown - 1 });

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
