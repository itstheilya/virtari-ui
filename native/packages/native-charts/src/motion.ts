import { CHART_MOTION, mix, springEase, staggered } from "@virtari-packages/native-charts-core";
import { useReducedMotion } from "@virtari-packages/native-core";
import { useEffect } from "react";
import { Easing, ReduceMotion, interpolateColor, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";

export const FLUID = Easing.bezier(0.22, 1, 0.36, 1);
const LINEAR = Easing.linear;

/** Lists of numbers that describe a drawing, such as its x, y, width and height. */
export type Channels = readonly (readonly number[])[];
interface Flight { from: Channels; to: Channels; enter: boolean }
export interface Morph {
  flight: SharedValue<Flight>;
  clock: SharedValue<number>;
}

/** Stretches a list to a new length, so a line with 12 points can turn into one with 6. */
function resample(list: readonly number[], count: number): number[] {
  "worklet";
  const n = list.length;
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    const at = count < 2 || n < 2 ? 0 : (i / (count - 1)) * (n - 1);
    const low = Math.floor(at);
    const a = list[low] ?? NaN;
    const b = list[Math.min(n - 1, low + 1)] ?? a;
    result.push(Number.isNaN(b) || Number.isNaN(a) ? a : mix(a, b, at - low));
  }
  return result;
}

/** The channels right now, for a change that lands on the settle spring. An entrance shows the target. */
export function morphed(morph: Morph): number[][] {
  "worklet";
  const { from, to, enter } = morph.flight.value;
  const clock = morph.clock.value;
  if (enter || clock >= 1) return to as number[][];
  const t = springEase("settle")(clock);
  return to.map((list, c) => {
    const start = from[c] ?? list;
    return list.map((value, i) => {
      const origin = start[i];
      return origin === undefined || Number.isNaN(origin) ? value : mix(origin, value, t);
    });
  });
}

/** How far mark `index` of `count` has grown: one after another at first, then always 1. */
export function growth(morph: Morph, index: number, count: number): number {
  "worklet";
  if (!morph.flight.value.enter || morph.clock.value >= 1) return 1;
  return springEase("slide")(staggered(morph.clock.value, index, count));
}

/** 0 to 1 while a drawing enters, for a line that is drawn or a shape that opens. */
export function entrance(morph: Morph): number {
  "worklet";
  return morph.flight.value.enter ? morph.clock.value : 1;
}

/**
 * Moves a drawing to new numbers on the UI thread. The first set enters over
 * CHART_MOTION.enter. Later sets start from wherever the drawing is.
 */
export function useMorph(target: Channels, { easing = "linear", duration = CHART_MOTION.enter }: { easing?: "linear" | "fluid"; duration?: number } = {}): Morph {
  const reduced = useReducedMotion();
  const flight = useSharedValue<Flight>({ from: target, to: target, enter: true });
  const clock = useSharedValue(reduced ? 1 : 0);
  const key = JSON.stringify(target);
  useEffect(() => {
    scheduleOnUI(() => {
      "worklet";
      const first = flight.value.enter && clock.value === 0;
      if (!first) {
        const now = morphed({ flight, clock });
        flight.value = { from: now.map((list, c) => resample(list, target[c]?.length ?? 0)), to: target, enter: false };
        clock.value = 0;
      } else flight.value = { from: target, to: target, enter: true };
      clock.value = reduced ? 1 : withTiming(1, { duration: first ? duration : CHART_MOTION.update, easing: first && easing === "fluid" ? FLUID : LINEAR, reduceMotion: ReduceMotion.Never });
    });
  // The key stands for the numbers in target.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);
  return { flight, clock };
}

/** Follows a number with the glide of the cursor. */
export function useGlide(target: number, duration: number = CHART_MOTION.glide): SharedValue<number> {
  const value = useSharedValue(target);
  useEffect(() => {
    value.value = withTiming(target, { duration, easing: FLUID, reduceMotion: ReduceMotion.Never });
  }, [target, duration, value]);
  return value;
}

/** A fill that fades to its next color. */
export function useFadedColor(color: string): SharedValue<string> {
  const pair = useSharedValue<[string, string]>([color, color]);
  const t = useSharedValue(1);
  useEffect(() => {
    if (pair.value[1] === color) return;
    pair.value = [pair.value[1], color];
    t.value = 0;
    t.value = withTiming(1, { duration: 200, reduceMotion: ReduceMotion.Never });
  }, [color, pair, t]);
  return useDerivedValue(() => (t.value >= 1 ? pair.value[1] : interpolateColor(t.value, [0, 1], pair.value)));
}
