## native/packages/native-utils/src/spring.ts

```tsx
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

```

## native/packages/native-primitives/src/usePresence.ts

```tsx
import { useCallback, useEffect, useState } from "react";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotion, type SpringName } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";

export interface PresenceOptions {
  /** Spring that brings it in. Default `slide`. */
  spring?: SpringName;
  /** Milliseconds to leave. Exits are shorter than entrances and never bounce. Default 150. */
  exit?: number;
  /** Hold the entrance until this is true, for content that has to be measured first. */
  ready?: boolean;
}
export interface Presence {
  /** Keep rendering while true: it stays until the exit has finished. */
  mounted: boolean;
  /** 0 closed, 1 open, a little over 1 while the spring lands. For movement. */
  progress: SharedValue<number>;
  /** 0 to 1 without overshoot. For opacity. */
  opacity: SharedValue<number>;
}

/** Enter and exit for anything that opens. */
export function usePresence(open: boolean, { spring = "slide", exit = 150, ready = true }: PresenceOptions = {}): Presence {
  const reduced = useReducedMotion();
  const [present, setPresent] = useState(open);
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);
  const gone = useCallback(() => setPresent(false), []);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open) {
      if (!ready) return;
      progress.value = springTo(1, spring, reduced);
      opacity.value = fadeTo(1, "fast");
    } else if (present) {
      if (!reduced) progress.value = fadeTo(0, exit);
      opacity.value = fadeTo(0, exit, "swift", reduced, (finished) => {
        "worklet";
        if (!finished) return;
        progress.value = 0;
        scheduleOnRN(gone);
      });
    }
  // `present` only follows `open`; reacting to it would restart the exit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ready, reduced, exit, spring]);

  return { mounted: open || present, progress, opacity };
}

```

## native/packages/native-primitives/src/useTravel.ts

```tsx
/*
 * A selection that travels: it slides on a spring, lengthens with its own speed
 * and thins across it, then gathers as it lands. A finger can pick it up and
 * drag it between items. Port of packages/utils/src/{travel,dragSelection}.ts,
 * adapted from Liquid Glass UI (MIT). See THIRD_PARTY_NOTICES.md.
 */
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { LayoutChangeEvent, ViewStyle } from "react-native";
import { GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import { useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotion } from "@virtari-packages/native-core";
import { SPRINGS, rubberBand, springTo, useEvent } from "@virtari-packages/native-utils";

export interface TravelBox { x: number; y: number; w: number; h: number }
/** `hit` is the whole item, which is what a finger grabs however small the indicator is drawn. */
type Item = TravelBox & { value: string; disabled: boolean; hit: TravelBox };

export interface TravelOptions {
  /** The selected value, or null when nothing is. */
  value: string | null;
  onSelect: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** Pick the indicator up and drag it. Default true. */
  draggable?: boolean;
  /** Where the indicator rests on an item, for an underline or an inset pill. Must be a worklet-free pure function. */
  boxOf?: (item: TravelBox) => TravelBox;
  /** Points it grows while held. Default 4. */
  lift?: number;
  /** Points it can be pulled past the ends. Default 12. */
  give?: number;
  /**
   * The track sits in a scroll view that scrolls along it. On web the track then leaves panning to the browser,
   * and the selected item must carry `touchAction: "pan-y"` (or `"pan-x"` when vertical) itself to be draggable.
   */
  scrolls?: boolean;
}

export interface Travel {
  /** Give every item this as `onLayout`. Items must be direct children of the track. */
  onItemLayout: (value: string, disabled?: boolean) => (event: LayoutChangeEvent) => void;
  /** Give every item this as `onPress`. Browsers also report a press when a drag that began on the item ends, and this drops it. */
  onItemPress: (value: string) => () => void;
  /** Call when an item unmounts. */
  removeItem: (value: string) => void;
  /** Wrap the track in `<GestureDetector gesture={travel.gesture} touchAction={vertical ? "pan-x" : "pan-y"}>`. */
  gesture: ReturnType<typeof usePanGesture>;
  /**
   * For an `Animated.View` inside a `StyleSheet.absoluteFill` parent with `direction: "ltr"`,
   * because item boxes are measured from the physical left.
   */
  indicatorStyle: ViewStyle;
  /** Value under the finger while dragging, otherwise the selected one. For labels that change with it. */
  active: SharedValue<string | null>;
  dragging: SharedValue<boolean>;
}

const REACH = 0.24;
const PER_SPEED = 1 / 4200;
/** Seconds a released indicator coasts, which is what makes a flick count. */
const COAST = 0.12;
const identity = (box: TravelBox) => box;

export function useTravel({ value, onSelect, orientation = "horizontal", draggable = true, boxOf = identity, lift = 4, give = 12, scrolls = false }: TravelOptions): Travel {
  const reduced = useReducedMotion();
  const vertical = orientation === "vertical";
  const boxes = useRef(new Map<string, Item>());
  const items = useSharedValue<Item[]>([]);
  const shape = useRef(boxOf);
  shape.current = boxOf;

  const x = useSharedValue(0), y = useSharedValue(0), w = useSharedValue(0), h = useSharedValue(0);
  const flex = useSharedValue(0), lean = useSharedValue(0), rise = useSharedValue(0);
  const shown = useSharedValue(false);
  const dragging = useSharedValue(false);
  const coast = useSharedValue(0);
  const active = useSharedValue<string | null>(value);
  const from = useSharedValue(0);
  const start = useSharedValue({ x: 0, y: 0 });
  /** A finger landed on the selection. On web a failed gesture still reports moves. */
  const held = useSharedValue(false);
  /** Set when the selection is placed rather than moved, so the jump is not read as speed. */
  const placed = useSharedValue(true);

  const settle = useCallback((animate: boolean) => {
    const item = value === null ? undefined : boxes.current.get(value);
    active.value = value;
    if (!item || !(item.w > 0 && item.h > 0)) { shown.value = false; return; }
    const move = animate && shown.value && !reduced;
    placed.value = !move;
    if (!move) flex.value = lean.value = 0;
    x.value = move ? springTo(item.x + item.w / 2, "slide") : item.x + item.w / 2;
    y.value = move ? springTo(item.y + item.h / 2, "slide") : item.y + item.h / 2;
    w.value = move ? withSpring(item.w, SIZE) : item.w;
    h.value = move ? withSpring(item.h, SIZE) : item.h;
    shown.value = true;
  }, [value, reduced, active, shown, placed, flex, lean, x, y, w, h]);

  // Reading the latest settle keeps layout callbacks stable.
  const latest = useRef(settle);
  latest.current = settle;
  useEffect(() => { settle(true); }, [settle]);

  const publish = useCallback(() => { items.value = [...boxes.current.values()]; }, [items]);
  const selected = useRef(value);
  selected.current = value;
  const onItemLayout = useCallback((id: string, disabled = false) => (event: LayoutChangeEvent) => {
    const { x: left, y: top, width, height } = event.nativeEvent.layout;
    const hit = { x: left, y: top, w: width, h: height };
    boxes.current.set(id, { ...shape.current(hit), hit, value: id, disabled });
    publish();
    if (id === selected.current && !dragging.value) latest.current(false);
  }, [publish, dragging]);
  const removeItem = useCallback((id: string) => { if (boxes.current.delete(id)) publish(); }, [publish]);

  // It trails its own front: the length comes from how fast the centre is moving.
  useAnimatedReaction(() => ({ at: vertical ? y.value : x.value, time: performance.now() }), (now, before) => {
    if (reduced || placed.value || !before) return;
    const dt = (now.time - before.time) / 1000;
    if (dt <= 0 || now.at === before.at) return;
    const speed = (now.at - before.at) / Math.max(dt, 1 / 240);
    const want = REACH * Math.tanh((Math.abs(speed) * PER_SPEED) / REACH);
    flex.value = withSpring(want, FLEX);
    lean.value = withSpring(Math.sign(speed) * want, LEAN);
  });

  const dragged = useRef(false);
  const onDrag = useCallback(() => { dragged.current = true; }, []);
  const select = useEvent(onSelect);
  const onItemPress = useCallback((id: string) => () => { if (!dragged.current) select(id); }, [select]);

  const commit = useEvent((next: string | null) => {
    if (next !== null && next !== value) onSelect(next);
    // The consumer may keep the old value, so come to rest on whatever is selected afterwards.
    requestAnimationFrame(() => latest.current(true));
    setTimeout(() => { dragged.current = false; }, 50);
  });

  const gesture = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: scrolls ? "auto" : vertical ? "pan-x" : "pan-y",
    enabled: draggable && value !== null,
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      const item = items.value.find((entry) => entry.value === active.value);
      const grab = item?.hit;
      // A finger drags only the selection. Anywhere else it may be starting a scroll or a tap.
      const pad = 8;
      if (!touch || !item || !grab || touch.x < grab.x - pad || touch.x > grab.x + grab.w + pad || touch.y < grab.y - pad - 12 || touch.y > grab.y + grab.h + pad + 12) {
        held.value = false;
        GestureStateManager.fail(event.handlerTag);
        return;
      }
      held.value = true;
      start.value = { x: touch.x, y: touch.y };
      from.value = vertical ? item.y + item.h / 2 : item.x + item.w / 2;
      if (!reduced) rise.value = springTo(lift, "press");
    },
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || dragging.value || !held.value) return;
      const along = Math.abs(vertical ? touch.y - start.value.y : touch.x - start.value.x);
      const across = Math.abs(vertical ? touch.x - start.value.x : touch.y - start.value.y);
      if (across > 12 && across > along) { held.value = false; GestureStateManager.fail(event.handlerTag); }
      else if (along > 4) GestureStateManager.activate(event.handlerTag);
    },
    onActivate: () => { "worklet"; dragging.value = true; coast.value = 0; placed.value = false; scheduleOnRN(onDrag); },
    onUpdate: (event) => {
      "worklet";
      const point = vertical ? event.y : event.x;
      const enabled = items.value.filter((entry) => !entry.disabled);
      if (!enabled.length) return;
      let over = enabled[0]!, least = Infinity, low = Infinity, high = -Infinity;
      for (const entry of enabled) {
        const head = vertical ? entry.hit.y : entry.hit.x, length = vertical ? entry.hit.h : entry.hit.w;
        const gap = Math.max(head - point, point - head - length, 0);
        if (gap < least) { least = gap; over = entry; }
        const centre = vertical ? entry.y + entry.h / 2 : entry.x + entry.w / 2;
        low = Math.min(low, centre);
        high = Math.max(high, centre);
      }
      active.value = over.value;
      const wanted = from.value + point - (vertical ? start.value.y : start.value.x);
      const kept = Math.min(high, Math.max(low, wanted));
      const at = reduced ? (vertical ? over.y + over.h / 2 : over.x + over.w / 2) : kept + rubberBand(wanted - kept, give);
      if (vertical) y.value = reduced ? at : withSpring(at, SPRINGS.drag);
      else x.value = reduced ? at : withSpring(at, SPRINGS.drag);
      w.value = reduced ? over.w : withSpring(over.w, SIZE);
      h.value = reduced ? over.h : withSpring(over.h, SIZE);
    },
    onDeactivate: (event) => { "worklet"; coast.value = (vertical ? event.velocityY : event.velocityX) * COAST; },
    onFinalize: (event) => {
      "worklet";
      rise.value = springTo(0, "press", reduced);
      if (!dragging.value) return;
      dragging.value = false;
      // Let go far off the track, the drag is called off.
      const across = Math.abs(vertical ? event.x - start.value.x : event.y - start.value.y);
      if (event.canceled || across > 96) { scheduleOnRN(commit, null); return; }
      // A flick moves on by one item at most, and never onto a disabled one.
      const centre = (entry: Item) => { "worklet"; return vertical ? entry.y + entry.h / 2 : entry.x + entry.w / 2; };
      const row = items.value.filter((entry) => !entry.disabled).sort((a, b) => centre(a) - centre(b));
      const here = row.findIndex((entry) => entry.value === active.value);
      const landing = (vertical ? y.value : x.value) + coast.value;
      const next = row[here + (landing > centre(row[here]!) ? 1 : -1)];
      const lands = next && Math.abs(landing - centre(next)) < Math.abs(landing - centre(row[here]!)) ? next : row[here];
      scheduleOnRN(commit, lands?.value ?? active.value);
    },
  });

  const indicatorStyle = useAnimatedStyle(() => {
    if (!shown.value || !w.value || !h.value) return { opacity: 0 };
    const along = 1 + flex.value, across = 1 / Math.sqrt(along);
    const back = -lean.value * 0.4;
    const sx = (w.value * (vertical ? across : along) + rise.value) / w.value;
    const sy = (h.value * (vertical ? along : across) + rise.value) / h.value;
    return {
      opacity: 1,
      position: "absolute",
      left: 0,
      top: 0,
      width: w.value,
      height: h.value,
      transform: [
        { translateX: x.value - w.value / 2 + (vertical ? 0 : back * w.value) },
        { translateY: y.value - h.value / 2 + (vertical ? back * h.value : 0) },
        { scaleX: sx },
        { scaleY: sy },
      ],
    };
  });

  return useMemo(() => ({ onItemLayout, onItemPress, removeItem, gesture, indicatorStyle: indicatorStyle as ViewStyle, active, dragging }), [onItemLayout, onItemPress, removeItem, gesture, indicatorStyle, active, dragging]);
}

const spring = (omega: number, zeta: number) => ({ mass: 1, stiffness: omega * omega, damping: 2 * zeta * omega });
const SIZE = spring(25, 1);
const FLEX = spring(26, 0.6);
const LEAN = spring(26, 1);

```

## native/packages/native-primitives/src/Collapse.tsx

```tsx
import { useState, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { useReducedMotion, type SpringName } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { usePresence } from "./usePresence";

export interface CollapseProps {
  open: boolean;
  spring?: SpringName;
  /** Keep closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  nativeID?: string;
}

/** Grows to the height of its content on a spring, and closes quickly without a bounce. */
export function Collapse({ open, spring = "settle", forceMount = false, style, children, nativeID }: CollapseProps) {
  const reduced = useReducedMotion();
  const [first] = useState(open);
  const { mounted, opacity } = usePresence(open, { exit: 250 });
  const content = useSharedValue(-1);
  const measured = useDerivedValue(() => content.value >= 0);
  // A share of the content, not a height, so a list that unfolds inside another one is never cut off by it.
  const share = useDerivedValue(() => (open ? springTo(first || measured.value ? 1 : 0, spring, reduced) : fadeTo(0, reduced ? 0 : 250, "fluid")));
  const clip = useAnimatedStyle(() => {
    // Content that starts open is laid out normally until it is measured, so it never flashes in.
    if (!measured.value) return { height: first ? undefined : 0 };
    return { height: Math.max(0, content.value * share.value) };
  });
  const fade = useAnimatedStyle(() => ({ opacity: first && open ? 1 : opacity.value }));
  if (!mounted && !forceMount) return null;
  return (
    <Animated.View
      nativeID={nativeID}
      style={[styles.clip, style, clip]}
      aria-hidden={!open || undefined}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      accessibilityElementsHidden={!open}
      pointerEvents={open ? "auto" : "none"}
    >
      <Animated.View style={[styles.content, fade]} onLayout={(event) => { content.value = event.nativeEvent.layout.height; }}>
        <View>{children}</View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  // Out of the flow, so the clip's height never squeezes what is being measured.
  content: { position: "absolute", top: 0, start: 0, end: 0 },
});

```