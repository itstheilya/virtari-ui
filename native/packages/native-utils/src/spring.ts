/*
 * Spring laws come from the web tokens, so both platforms move alike. They follow
 * Liquid Glass UI (MIT, Copyright (c) 2026 Bilal Abdullah Gürşen) and Glass HQ's
 * liquid-glass (MIT). See THIRD_PARTY_NOTICES.md.
 */
import { Easing, ReduceMotion, withSpring, withTiming, type WithSpringConfig } from "react-native-reanimated";
import { durations, easings, springLaws, type SpringName } from "@virtari-packages/native-tokens";

/* The provider decides about reduced motion, so the library default must not add a second opinion. */
const law = ({ omega, zeta }: { omega: number; zeta: number }): WithSpringConfig => ({
  mass: 1,
  stiffness: omega * omega,
  damping: 2 * zeta * omega,
  reduceMotion: ReduceMotion.Never,
});

/**
 * quick: pressing down, a highlight between rows, closing. press: letting go of a press,
 * a toast, a check mark. slide: menus, a switch knob, a selection indicator, an accordion.
 * glide: dialogs, drawers, sheets, sidebars, a carousel. settle: lists making room.
 * bud: a small part arriving. swell: growth. gel: a pulled control swinging back.
 * drag: following a finger.
 * Springs move things. Opacity and color use `fadeTo`.
 */
export const SPRINGS = Object.fromEntries(
  Object.entries(springLaws).map(([name, value]) => [name, law(value)]),
) as Record<SpringName, WithSpringConfig>;

const curve = Object.fromEntries(
  Object.entries(easings).map(([name, p]) => [name, Easing.bezier(p[0], p[1], p[2], p[3])]),
) as Record<keyof typeof easings, ReturnType<typeof Easing.bezier>>;

/** Spring to a value, or be there at once when motion is reduced. Runs on either thread. */
export function springTo(value: number, name: SpringName = "settle", reduced = false, velocity = 0, done?: (finished?: boolean) => void) {
  "worklet";
  if (reduced) return withTiming(value, { duration: 0, reduceMotion: ReduceMotion.Never }, done);
  return withSpring(value, { ...SPRINGS[name], velocity }, done);
}

/** Spring by a law that is not a token: `omega` is how fast, `zeta` how damped. Runs on either thread. */
export function springBy(value: number, omega: number, zeta: number, reduced = false) {
  "worklet";
  if (reduced) return withTiming(value, { duration: 0, reduceMotion: ReduceMotion.Never });
  return withSpring(value, { mass: 1, stiffness: omega * omega, damping: 2 * zeta * omega, reduceMotion: ReduceMotion.Never });
}

/** Timed change for opacity and color. Reduced motion keeps a short fade, because a fade is not movement. */
export function fadeTo(
  value: number,
  duration: keyof typeof durations | number = "fast",
  easing: keyof typeof easings = "swift",
  reduced = false,
  done?: (finished?: boolean) => void,
) {
  "worklet";
  const time = typeof duration === "number" ? duration : durations[duration];
  return withTiming(value, { duration: reduced ? Math.min(time, 100) : time, easing: curve[easing], reduceMotion: ReduceMotion.Never }, done);
}

/** A short pull follows almost one to one. A long one nears `limit` and never reaches it. */
export function rubberBand(offset: number, limit: number, resistance = 0.55): number {
  "worklet";
  if (!(limit > 0)) return 0;
  return Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * resistance) / limit + 1));
}
