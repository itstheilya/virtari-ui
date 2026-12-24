import type { Intent, Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type SpinnerVariant = "ring" | "segments" | "dots" | "bars" | "ripple" | "orbit";
export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
export type SpinnerColor = Intent | "neutral" | "current";
export type SpinnerSpeed = "slow" | "normal" | "fast";

export const SPINNER_SIZES: Record<SpinnerSize, { side: number; stroke: number; dot: number; bar: number }> = {
  xs: { side: 12, stroke: 1.5, dot: 4, bar: 2 },
  sm: { side: 16, stroke: 2, dot: 5, bar: 3 },
  md: { side: 20, stroke: 2, dot: 6, bar: 3 },
  lg: { side: 32, stroke: 3, dot: 8, bar: 4 },
  xl: { side: 48, stroke: 4, dot: 10, bar: 5 },
};

const TURN = { slow: 1400, normal: 750, fast: 450 };
/** Milliseconds for one round of each shape. */
export const PERIODS: Record<SpinnerVariant, Record<SpinnerSpeed, number>> = {
  ring: TURN,
  segments: TURN,
  orbit: TURN,
  dots: { slow: 2000, normal: 1400, fast: 900 },
  bars: { slow: 1800, normal: 1200, fast: 750 },
  ripple: { slow: 2600, normal: 1600, fast: 1000 },
};
/** Reduced motion: the shape stands still and breathes, so it still reads as working. */
export const BREATH = { period: 2400, low: 0.4 };

export function spinnerPaint({ color }: Theme, name: SpinnerColor, inherited: string | undefined): { ink: string; track: string } {
  if (name === "current") {
    const ink = inherited ?? color.text;
    return { ink, track: withAlpha(ink, 0.2) };
  }
  const ink = color[`${name}Solid`];
  return { ink, track: withAlpha(ink, 0.2) };
}
