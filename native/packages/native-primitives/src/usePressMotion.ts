/*
 * How a pressed control moves: it gives or swells under the finger, follows a held finger a little
 * way through a rubber band, stretches along the pull and swings back like gel. The laws and the
 * numbers are the web's (`liquidMotion.ts`), adapted from Liquid Glass UI (MIT, Copyright (c) 2026
 * Bilal Abdullah Gürşen) and Glass HQ's liquid-glass (MIT). See THIRD_PARTY_NOTICES.md.
 */
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Platform, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import { useAnimatedStyle, useSharedValue, withDelay, type SharedValue } from "react-native-reanimated";
import { rubberBand, springBy, springTo } from "@virtari-packages/native-utils";

/** Every number of the motion, in one place. Times are in milliseconds, lengths in points. */
export const LIQUID_PRESS = {
  /** Glass swells under a press, by `swellMax` a side at most. */
  swell: 1.08,
  swellMax: 6,
  /** A touch shows its press after this long, so a scroll that begins on a control does not light it. */
  touchDelay: 40,
  /** A press stays visible at least this long, however short the tap. */
  minPress: 130,
  /** A pulse swells width and height on their own springs, so they settle out of phase like a drop. */
  pulse: 1.8,
  pulseHold: 220,
  pulseX: { omega: 18, zeta: 0.5 },
  pulseY: { omega: 13, zeta: 0.45 },
  grow: 0.035,
  growMin: 1,
  growMax: 2,
  /** The content takes this share of what the body grows or stretches, so letters keep their shape. */
  contentShare: 0.25,
  /** Small controls follow from the press point, larger ones once the finger is past their edge. */
  smallUntil: 72,
  smallReach: 4,
  smallReachPerPx: 0.15,
  reach: 3,
  reachPerPx: 0.04,
  reachMax: 10,
  resistance: 0.55,
  follow: 0.18,
  followPerPx: 5e-4,
  /** Let go, it swings back in half a second. */
  release: { omega: (2 * Math.PI) / 0.5, zeta: 0.58 },
  stretch: 0.5,
  smallStretchMax: 0.2,
  stretchMax: 0.12,
} as const;

export interface PressMotionOptions {
  /** What the body's scale goes to under a press. 1 leaves it alone. */
  to?: number;
  /** Glass: the body swells under a press instead. */
  swell?: boolean;
  /** A held finger pulls the body after it. */
  pull?: boolean;
  reduced?: boolean;
  /** The view that moves, when it is not the one that is pressed: the bar of an attached group. */
  host?: RefObject<unknown>;
}

type Box = { w: number; h: number };
type Point = { x: number; y: number };
export type PressRect = { left: number; top: number; width: number; height: number };

export interface PressMotion {
  /** For the view that moves. */
  readonly body: StyleProp<ViewStyle>;
  /** How much of the body's change of shape its content undoes. Read it through `PressContent`. */
  readonly shape: { size: SharedValue<number>; tx: SharedValue<number>; ty: SharedValue<number>; gx: SharedValue<number>; gy: SharedValue<number>; box: SharedValue<Box> };
  measure(width: number, height: number): void;
  /** `at` is the body's box on screen, when the caller knows it better than the event does. */
  down(event?: GestureResponderEvent, at?: PressRect | null): void;
  move(event: GestureResponderEvent): void;
  up(): void;
  /** Swell once and let go, for something that has just succeeded. */
  pulse(): void;
}

/** Scale of the body each way: the press, the pulse, and the stretch of a pull. */
export function pressPose(k: number, gx: number, gy: number, tx: number, ty: number, w: number, h: number) {
  "worklet";
  if (!(w > 0 && h > 0)) return { sx: k, sy: k };
  const grow = Math.min(LIQUID_PRESS.growMax, Math.max(LIQUID_PRESS.growMin, LIQUID_PRESS.grow * h));
  const most = Math.max(w, h) <= LIQUID_PRESS.smallUntil ? LIQUID_PRESS.smallStretchMax : LIQUID_PRESS.stretchMax;
  const kx = Math.min(most, (LIQUID_PRESS.stretch * Math.abs(tx)) / w);
  const ky = Math.min(most, (LIQUID_PRESS.stretch * Math.abs(ty)) / h);
  return {
    sx: (k + (2 * grow * gx) / w) * ((1 + kx) / Math.sqrt(1 + ky)),
    sy: (k + (2 * grow * gy) / h) * ((1 + ky) / Math.sqrt(1 + kx)),
  };
}

/** Where a touch is, in the space `getBoundingClientRect` measures in. */
export function touchPoint(event: GestureResponderEvent): Point | null {
  const native = event.nativeEvent as unknown as { clientX?: number; clientY?: number; pageX?: number; pageY?: number };
  const x = native.clientX ?? native.pageX, y = native.clientY ?? native.pageY;
  return typeof x === "number" && typeof y === "number" && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

export function boxOf(target: unknown): PressRect | null {
  const rect = (target as { getBoundingClientRect?: () => PressRect } | null)?.getBoundingClientRect?.();
  return rect && rect.width > 0 && rect.height > 0 ? rect : null;
}

/**
 * The springs of one body. Everything is a shared value: a press, a move and a release write goals,
 * the UI thread does the rest, and nothing renders. Nothing runs at rest.
 */
export function usePressMotion({ to = 1, swell = false, pull = false, reduced = false, host }: PressMotionOptions): PressMotion {
  const size = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const gx = useSharedValue(0);
  const gy = useSharedValue(0);
  const box = useSharedValue<Box>({ w: 0, h: 0 });
  const measured = useRef<Box>({ w: 0, h: 0 });
  // The finger that is down: where it landed, and where the body's middle was then.
  const held = useRef<(Point & { cx: number | null; cy: number | null }) | null>(null);
  const downAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const options = useRef({ to, swell, pull, reduced });
  options.current = { to, swell, pull, reduced };

  const body = useAnimatedStyle(() => {
    const { sx, sy } = pressPose(size.value, gx.value, gy.value, tx.value, ty.value, box.value.w, box.value.h);
    return { transform: [{ translateX: tx.value }, { translateY: ty.value }, { scaleX: sx }, { scaleY: sy }] };
  });

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return useMemo<PressMotion>(() => ({
    body: body as StyleProp<ViewStyle>,
    shape: { size, tx, ty, gx, gy, box },
    measure(width, height) {
      if (measured.current.w === width && measured.current.h === height) return;
      measured.current = { w: width, h: height };
      box.value = measured.current;
    },
    down(event, at) {
      const { to: goal, swell: glass, reduced: still } = options.current;
      const { w } = measured.current;
      const point = event ? touchPoint(event) : null;
      const rect = at ?? boxOf(host?.current) ?? (event ? boxOf(event.currentTarget) : null);
      held.current = point ? { ...point, cx: rect ? rect.left + rect.width / 2 : null, cy: rect ? rect.top + rect.height / 2 : null } : null;
      downAt.current = Date.now();
      if (still) return;
      if (glass) size.value = springTo(w > 0 ? Math.min(LIQUID_PRESS.swell, 1 + (2 * LIQUID_PRESS.swellMax) / w) : 1, "press");
      else if (goal !== 1) size.value = springTo(goal, "quick");
    },
    move(event) {
      const { pull: pulled, reduced: still } = options.current;
      const from = held.current;
      const point = touchPoint(event);
      if (!pulled || still || !from || !point) return;
      const { w, h } = measured.current;
      const longer = Math.max(w, h);
      const small = longer <= LIQUID_PRESS.smallUntil || from.cx === null || from.cy === null;
      const past = (at: number, mid: number, half: number) => at - Math.min(mid + half, Math.max(mid - half, at));
      const dx = small ? point.x - from.x : past(point.x, from.cx!, w / 2);
      const dy = small ? point.y - from.y : past(point.y, from.cy!, h / 2);
      const reach = longer <= LIQUID_PRESS.smallUntil
        ? LIQUID_PRESS.smallReach + LIQUID_PRESS.smallReachPerPx * longer
        : Math.min(LIQUID_PRESS.reachMax, LIQUID_PRESS.reach + LIQUID_PRESS.reachPerPx * longer);
      // Following has no bounce, and a larger body is heavier.
      const omega = (2 * Math.PI) / (LIQUID_PRESS.follow + LIQUID_PRESS.followPerPx * longer);
      tx.value = springBy(rubberBand(dx, reach, LIQUID_PRESS.resistance), omega, 1);
      ty.value = springBy(rubberBand(dy, reach, LIQUID_PRESS.resistance), omega, 1);
    },
    up() {
      const { to: goal, swell: glass, pull: pulled, reduced: still } = options.current;
      const shown = Date.now() - downAt.current;
      held.current = null;
      if (pulled) {
        tx.value = springBy(0, LIQUID_PRESS.release.omega, LIQUID_PRESS.release.zeta, still);
        ty.value = springBy(0, LIQUID_PRESS.release.omega, LIQUID_PRESS.release.zeta, still);
      }
      if (!glass && goal === 1) return;
      const wait = still ? 0 : Math.max(0, LIQUID_PRESS.minPress - shown);
      size.value = wait ? withDelay(wait, springTo(1, "press")) : springTo(1, "press", still);
    },
    pulse() {
      if (options.current.reduced) return;
      if (timer.current) clearTimeout(timer.current);
      gx.value = springBy(LIQUID_PRESS.pulse, LIQUID_PRESS.pulseX.omega, LIQUID_PRESS.pulseX.zeta);
      gy.value = springBy(LIQUID_PRESS.pulse, LIQUID_PRESS.pulseY.omega, LIQUID_PRESS.pulseY.zeta);
      timer.current = setTimeout(() => {
        gx.value = springBy(0, LIQUID_PRESS.pulseX.omega, LIQUID_PRESS.pulseX.zeta);
        gy.value = springBy(0, LIQUID_PRESS.pulseY.omega, LIQUID_PRESS.pulseY.zeta);
      }, LIQUID_PRESS.pulseHold);
    },
  }), [body, size, tx, ty, gx, gy, box, host]);
}

/** The prop that hears a held finger move: pointer events on web, where a mouse pulls too. */
export const MOVE_EVENT = Platform.OS === "web" ? "onPointerMove" : "onTouchMove";
