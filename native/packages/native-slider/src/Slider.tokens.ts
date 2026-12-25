import type { Theme } from "@virtari-packages/native-core";

export const sliderGeometry = (theme: Theme) => (theme.density === "touch"
  ? { thumb: 28, track: 6, mark: 4, area: theme.targetMin }
  : { thumb: 20, track: 4, mark: 3, area: theme.targetMin });

/** Length of a vertical slider without a height of its own. */
export const VERTICAL_LENGTH = 200;
/** How much larger the thumb is while held. */
export const SWELL = 1.3;
/** Longest the thumb gets while it glides, and how fast it must go for that. */
export const STRETCH = 0.12;
export const STRETCH_PER_SPEED = 1.2e-4;
/** The held thumb as a lens: 120 to 68 as tall as the thumb, and 245 to 120 long to tall, along the track. */
export const LENS = { tall: 120 / 68, long: 245 / 120 };
/** A touch this far from the edge of a thumb still picks it up. */
export const GRAB = 10;

export const sliderPaint = ({ color, shadow }: Theme) => ({
  track: color.border,
  range: color.primarySolid,
  thumb: color.white,
  ring: color.primarySolid,
  shadow: shadow.sm,
  bubble: color.primarySolid,
  onBubble: color.onPrimary,
  mark: color.borderInteractive,
  markInRange: color.onPrimary,
});
