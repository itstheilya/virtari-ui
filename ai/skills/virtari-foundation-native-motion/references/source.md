## native/packages/native-utils/src/spring.ts

```tsx
/*
 * Spring laws come from the web tokens, so both platforms move alike.
 * Notices: THIRD_PARTY_NOTICES.md.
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

## native/packages/native-travel/src/useTravel.ts

```tsx
/*
 * A selection that travels: it slides on a spring, lengthens with its own speed
 * and thins across it, then gathers as it lands. A finger can pick it up and
 * drag it between items. Port of packages/utils/src/{travel,dragSelection}.ts.
 * Notices: THIRD_PARTY_NOTICES.md.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LayoutChangeEvent, ViewStyle } from "react-native";
import { GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import { cancelAnimation, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useGlassLens, useReducedMotion } from "@virtari-packages/native-core";
import { SPRINGS, rubberBand, springTo, useEvent } from "@virtari-packages/native-utils";

export interface TravelBox { x: number; y: number; w: number; h: number }
/** `hit` is the whole item, which is what a finger grabs however small the indicator is drawn. */
type Item = TravelBox & { value: string; disabled: boolean; hit: TravelBox };

/** What a label lies on. */
export type TravelGround = "fill" | "between" | "page";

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
  /** In a mode with a lens the selection becomes it while it is up, and an item held for a moment draws it over. False for a line. Default true. */
  lens?: boolean;
  /** The resting fill needs a label color of its own, such as white on the primary color. Then ask `ground` for each label. Default false. */
  solid?: boolean;
  /** Points from its item at which a selection on its way has landed. Default 6 % of the item's length. */
  near?: number;
  /** Milliseconds a selection sent off by a press stays up at the least. Default 0. */
  hang?: number;
}

/** Where the selection is and how it is stretched, for a part that follows it. */
export interface TravelShape {
  /** Centre, from the physical left and the top of the track. */
  x: SharedValue<number>;
  y: SharedValue<number>;
  w: SharedValue<number>;
  h: SharedValue<number>;
  /** Share it lengthens by along its way, and how far it leans back. */
  flex: SharedValue<number>;
  lean: SharedValue<number>;
  shown: SharedValue<boolean>;
  vertical: boolean;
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
  /** Value under the selection while dragging, otherwise the selected one. For labels that change with it. */
  active: SharedValue<string | null>;
  dragging: SharedValue<boolean>;
  /**
   * 0 at rest, toward 1 while the selection is held, dragged or on its way after a press, and back to 0 as it lands.
   * It overshoots a little, and stays 0 with reduced motion and where the selection takes no lens.
   */
  lift: SharedValue<number>;
  /** The item whose label reads as the selected one in place of `value`: the one under a dragged or lifted selection. Null at rest. */
  hot: string | null;
  /** The selection is a lens now: a label under it lies on clear glass. */
  raised: boolean;
  /**
   * What an item's label lies on now, with `solid`: the resting `fill`, the bare `page`, or `between` while the fill is partly under it
   * or fading. Only on `fill` is the color made for the fill readable. Elsewhere use one that reads on the page and on the fill.
   */
  ground: (value: string) => TravelGround;
  /** The mode has a lens and this selection takes it. `indicatorStyle` then fades as `lift` rises. */
  lensed: boolean;
  shape: TravelShape;
}

/** Share of an item the fill must cover, and how opaque it must be, before a label may take the color made for the fill. */
const COVERED = 0.85;
const OPAQUE = 0.8;
const REACH = 0.24;
const PER_SPEED = 1 / 4200;
/** Seconds a released indicator coasts, which is what makes a flick count. */
const COAST = 0.12;
/** Share of an item's length within which a selection on its way has landed. */
const LANDED = 0.06;
/** Milliseconds a finger rests on another item before the lens comes to it. */
const HOLD = 100;
/** Milliseconds the lens takes to come over, during which a finger that moves on does not yank it. */
const ARRIVE = 260;
const identity = (box: TravelBox) => box;

export function useTravel({ value, onSelect, orientation = "horizontal", draggable = true, boxOf = identity, lift: grow = 4, give = 12, scrolls = false, lens = true, solid = false, near, hang = 0 }: TravelOptions): Travel {
  const reduced = useReducedMotion();
  const lensed = useGlassLens() !== null && lens && !reduced;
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
  const start = useSharedValue<{ x: number; y: number; id?: number }>({ x: 0, y: 0 });
  /** A finger landed on the selection. On web a failed gesture still reports moves. */
  const held = useSharedValue(false);
  /** Set when the selection is placed rather than moved, so the jump is not read as speed. */
  const placed = useSharedValue(true);
  /** On its way after a press or a drag. `goal` is where to along the axis, and how near counts as there. */
  const going = useSharedValue(false);
  const goal = useSharedValue<{ at: number; near: number } | null>(null);
  const upAt = useSharedValue(0);
  /** The item under the centre of a lens on its way. */
  const under = useSharedValue<string | null>(null);
  /** A finger rests on another item: `waiting` until the lens comes over, `apart` once it has. */
  const waiting = useSharedValue<string | null>(null);
  const apart = useSharedValue(false);
  const clock = useSharedValue(0);
  /** When it set off for the item a finger rests on. Until it is there it follows the finger softly instead of leaping to it. */
  const cameAt = useSharedValue(-Infinity);

  const lift = useDerivedValue<number>(() => {
    // Nothing reads it without a lens, so no spring runs for it there.
    if (!lensed) return 0;
    if (held.value || dragging.value || going.value) return withSpring(1, SPRINGS.press);
    const left = hang - (performance.now() - upAt.value);
    return left > 0 ? withDelay(left, withSpring(0, SPRINGS.press)) : withSpring(0, SPRINGS.press);
  });
  const [hot, setHot] = useState<string | null>(null);
  const [raised, setRaised] = useState(false);
  useAnimatedReaction(
    () => (dragging.value ? active.value : going.value || apart.value ? under.value : null),
    (now, before) => { if (now !== before) scheduleOnRN(setHot, now); },
  );
  useAnimatedReaction(
    () => lensed && lift.value > 0.5,
    (now, before) => { if (now !== before && before !== null) scheduleOnRN(setRaised, now); },
  );
  /** The labels the fill is under: 2 is covered, 1 is partly. Null until the first item is measured. */
  const [grounds, setGrounds] = useState<Record<string, 1 | 2> | null>(null);
  useAnimatedReaction(
    () => {
      if (!solid || !shown.value) return "";
      const seen = lensed ? 1 - Math.min(1, Math.max(0, lift.value)) : 1;
      const at = vertical ? y.value : x.value, half = (vertical ? h.value : w.value) / 2;
      const found: Record<string, 1 | 2> = {};
      if (seen > 0.1) {
        for (const entry of items.value) {
          const head = vertical ? entry.y : entry.x, length = vertical ? entry.h : entry.w;
          const share = (Math.min(at + half, head + length) - Math.max(at - half, head)) / length;
          if (share > 0.05) found[entry.value] = share >= COVERED && seen >= OPAQUE ? 2 : 1;
        }
      }
      return JSON.stringify(found);
    },
    (now, before) => { if (now !== before && (now || before)) scheduleOnRN(setGrounds, now ? JSON.parse(now) : null); },
  );
  const ground = useCallback((id: string): TravelGround => {
    const under = grounds ? grounds[id] : id === (hot ?? value) ? 2 : undefined;
    return under === 2 ? "fill" : under ? "between" : "page";
  }, [grounds, hot, value]);
  /** A press or a drag chose the value that comes next. One chosen by a key or from outside slides flat. */
  const pointed = useRef(0);
  const last = useRef(value);
  /** Where along the axis the selection was last placed without moving. Null once it has moved. */
  const placedAt = useRef<number | null>(null);
  const hotNow = useRef(hot);
  hotNow.current = hot;

  const settle = useCallback((animate: boolean) => {
    const item = value === null ? undefined : boxes.current.get(value);
    active.value = value;
    // With nothing to land on it is not on its way either, or the lens would stay up.
    if (!item || !(item.w > 0 && item.h > 0)) { shown.value = going.value = false; under.value = null; return; }
    const move = animate && shown.value && !reduced;
    const centre = vertical ? item.y + item.h / 2 : item.x + item.w / 2;
    // Put there by a new layout just now, it has no way to go: the jump must not stretch it.
    const there = !move || placedAt.current === centre;
    placedAt.current = there ? centre : null;
    placed.value = there;
    if (there) flex.value = lean.value = 0;
    const up = move && Date.now() - pointed.current < 600;
    if (up) {
      upAt.value = performance.now();
      goal.value = { at: centre, near: near ?? (vertical ? item.hit.h : item.hit.w) * LANDED };
      if (lensed) under.value = hotNow.current ?? last.current;
    } else {
      under.value = null;
      setHot(null);
    }
    going.value = up;
    last.current = value;
    const landed = (finished?: boolean) => { "worklet"; if (finished) { going.value = false; under.value = null; } };
    x.value = move ? springTo(item.x + item.w / 2, "slide", false, 0, vertical ? undefined : landed) : item.x + item.w / 2;
    y.value = move ? springTo(item.y + item.h / 2, "slide", false, 0, vertical ? landed : undefined) : item.y + item.h / 2;
    w.value = move ? withSpring(item.w, SIZE) : item.w;
    h.value = move ? withSpring(item.h, SIZE) : item.h;
    shown.value = true;
  }, [value, reduced, lensed, vertical, near, active, shown, placed, flex, lean, x, y, w, h, going, goal, upAt, under]);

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
    if (going.value || apart.value) {
      // It has landed once it is near enough, and does not rise again for the spring's last swing.
      if (going.value && goal.value && Math.abs(now.at - goal.value.at) <= goal.value.near) { going.value = false; under.value = null; }
      else if (lensed) {
        for (const entry of items.value) {
          const head = vertical ? entry.hit.y : entry.hit.x;
          if (now.at >= head && now.at < head + (vertical ? entry.hit.h : entry.hit.w)) { under.value = entry.value; break; }
        }
      }
    }
    const speed = (now.at - before.at) / Math.max(dt, 1 / 240);
    const want = REACH * Math.tanh((Math.abs(speed) * PER_SPEED) / REACH);
    flex.value = withSpring(want, FLEX);
    lean.value = withSpring(Math.sign(speed) * want, LEAN);
  });

  const dragged = useRef(false);
  const onDrag = useCallback(() => { dragged.current = true; placedAt.current = null; }, []);
  const select = useEvent(onSelect);
  const onItemPress = useCallback((id: string) => () => {
    if (dragged.current) return;
    pointed.current = Date.now();
    const before = selected.current;
    // The label keeps its color until the lens is over it. The owner may also keep the old value.
    if (lensed && before !== null && before !== id) {
      setHot((now) => now ?? before);
      requestAnimationFrame(() => { if (selected.current === before) setHot(null); });
    }
    select(id);
  }, [select, lensed]);

  const commit = useEvent((next: string | null) => {
    pointed.current = Date.now();
    if (next !== null && next !== value) onSelect(next);
    // The consumer may keep the old value, so come to rest on whatever is selected afterwards.
    requestAnimationFrame(() => latest.current(true));
    setTimeout(() => { dragged.current = false; }, 50);
  });

  /** After the press that may follow has chosen, it comes to rest on whatever is selected. */
  const goBack = useEvent(() => {
    placedAt.current = null;
    pointed.current = Date.now();
    requestAnimationFrame(() => requestAnimationFrame(() => latest.current(true)));
  });

  /** The lens leaves the selection for the item a finger rests on. */
  const comeOver = () => {
    "worklet";
    const item = items.value.find((entry) => entry.value === waiting.value);
    waiting.value = null;
    if (!item) return;
    apart.value = held.value = true;
    cameAt.value = performance.now();
    placed.value = false;
    if (under.value === null) under.value = active.value;
    from.value = vertical ? item.y + item.h / 2 : item.x + item.w / 2;
    x.value = withSpring(item.x + item.w / 2, SPRINGS.slide);
    y.value = withSpring(item.y + item.h / 2, SPRINGS.slide);
    w.value = withSpring(item.w, SIZE);
    h.value = withSpring(item.h, SIZE);
  };

  const gesture = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: scrolls ? "auto" : vertical ? "pan-x" : "pan-y",
    enabled: draggable && value !== null,
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      // One finger holds the selection. Another one landing must not move where the drag is measured from.
      if (event.numberOfTouches > 1) return;
      const touch = event.changedTouches[0];
      const item = items.value.find((entry) => entry.value === active.value);
      const grab = item?.hit;
      const pad = 8;
      const inside = (box: TravelBox, x: number, y: number, slack: number) => { "worklet"; return x >= box.x - slack && x <= box.x + box.w + slack && y >= box.y - slack - 12 && y <= box.y + box.h + slack + 12; };
      // The selection is grabbed on its item, or where it is while it is on its way.
      const onIt = touch && item && grab && (inside(grab, touch.x, touch.y, pad)
        || (going.value && inside({ x: x.value - w.value / 2, y: y.value - h.value / 2, w: w.value, h: h.value }, touch.x, touch.y, pad)));
      if (touch && item && !onIt && lensed) {
        // Rested on another item, the lens comes over to it. A finger that moves on first may be scrolling.
        const other = items.value.find((entry) => !entry.disabled && inside(entry.hit, touch.x, touch.y, 0));
        if (other) {
          start.value = { x: touch.x, y: touch.y, id: touch.id };
          waiting.value = other.value;
          clock.value = 0;
          clock.value = withTiming(1, { duration: HOLD }, (finished) => { "worklet"; if (finished) comeOver(); });
          return;
        }
      }
      // A finger drags only the selection. Anywhere else it may be starting a scroll or a tap.
      if (!touch || !item || !onIt) {
        held.value = false;
        GestureStateManager.fail(event.handlerTag);
        return;
      }
      held.value = true;
      start.value = { x: touch.x, y: touch.y, id: touch.id };
      // From where it is, so one picked up on its way does not jump.
      from.value = shown.value ? (vertical ? y.value : x.value) : vertical ? item.y + item.h / 2 : item.x + item.w / 2;
      if (!reduced && !lensed) rise.value = springTo(grow, "press");
    },
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches.find((entry) => entry.id === start.value.id);
      if (!touch || dragging.value) return;
      const along = Math.abs(vertical ? touch.y - start.value.y : touch.x - start.value.x);
      const across = Math.abs(vertical ? touch.x - start.value.x : touch.y - start.value.y);
      if (waiting.value !== null) {
        if (along <= 4 && across <= 12) return;
        cancelAnimation(clock);
        // In a row that scrolls, a finger that moves before the lens came is scrolling it.
        if (scrolls || across > along) { waiting.value = null; GestureStateManager.fail(event.handlerTag); return; }
        comeOver();
      }
      if (!held.value) return;
      // A slanted scroll passes the short slop of the drag too: it is a drag only when it goes further along than across.
      if (across > 8 && across > along) { held.value = false; GestureStateManager.fail(event.handlerTag); }
      else if (along > 4 && along >= across) GestureStateManager.activate(event.handlerTag);
    },
    onActivate: () => { "worklet"; dragging.value = true; going.value = false; coast.value = 0; placed.value = false; scheduleOnRN(onDrag); },
    onUpdate: (event) => {
      "worklet";
      const wanted = from.value + (vertical ? event.y - start.value.y : event.x - start.value.x);
      const enabled = items.value.filter((entry) => !entry.disabled);
      if (!enabled.length) return;
      // The item under the middle of the selection, not under the finger: held by its edge, it would jump to the next item's size too soon.
      let over = enabled[0]!, least = Infinity, low = Infinity, high = -Infinity;
      for (const entry of enabled) {
        const head = vertical ? entry.hit.y : entry.hit.x, length = vertical ? entry.hit.h : entry.hit.w;
        const gap = Math.max(head - wanted, wanted - head - length, 0);
        if (gap < least) { least = gap; over = entry; }
        const centre = vertical ? entry.y + entry.h / 2 : entry.x + entry.w / 2;
        low = Math.min(low, centre);
        high = Math.max(high, centre);
      }
      active.value = over.value;
      const kept = Math.min(high, Math.max(low, wanted));
      const at = reduced ? (vertical ? over.y + over.h / 2 : over.x + over.w / 2) : kept + rubberBand(wanted - kept, give);
      const follow = performance.now() - cameAt.value < ARRIVE ? SPRINGS.slide : SPRINGS.drag;
      if (vertical) y.value = reduced ? at : withSpring(at, follow);
      else x.value = reduced ? at : withSpring(at, follow);
      w.value = reduced ? over.w : withSpring(over.w, SIZE);
      h.value = reduced ? over.h : withSpring(over.h, SIZE);
    },
    onDeactivate: (event) => { "worklet"; coast.value = (vertical ? event.velocityY : event.velocityX) * COAST; },
    onFinalize: (event) => {
      "worklet";
      rise.value = springTo(0, "press", reduced);
      cancelAnimation(clock);
      waiting.value = null;
      held.value = false;
      const wasApart = apart.value;
      apart.value = false;
      if (!dragging.value) {
        // Let go where the lens came over: the press that follows chooses the item, or the lens goes back.
        if (wasApart) { goal.value = null; upAt.value = performance.now(); going.value = true; scheduleOnRN(goBack); }
        return;
      }
      // It stays up until it has landed.
      if (!reduced) { goal.value = null; upAt.value = performance.now(); under.value = lensed ? active.value : null; going.value = true; }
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
    // Under a lens the flat shape gives way to it.
    const seen = lensed ? 1 - Math.min(1, Math.max(0, lift.value)) : 1;
    const along = 1 + flex.value, across = 1 / Math.sqrt(along);
    const back = -lean.value * 0.4;
    const sx = (w.value * (vertical ? across : along) + rise.value) / w.value;
    const sy = (h.value * (vertical ? along : across) + rise.value) / h.value;
    return {
      opacity: seen,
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

  const parts = useMemo<TravelShape>(() => ({ x, y, w, h, flex, lean, shown, vertical }), [x, y, w, h, flex, lean, shown, vertical]);
  return useMemo(
    () => ({ onItemLayout, onItemPress, removeItem, gesture, indicatorStyle: indicatorStyle as ViewStyle, active, dragging, lift, hot, raised: raised && lensed, ground, lensed, shape: parts }),
    [onItemLayout, onItemPress, removeItem, gesture, indicatorStyle, active, dragging, lift, hot, raised, ground, lensed, parts],
  );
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