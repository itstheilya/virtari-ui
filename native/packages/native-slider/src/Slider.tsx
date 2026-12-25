import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { makeMutable, useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useDirection, useFieldControl, useReducedMotion, useTheme, type Direction } from "@virtari-packages/native-core";
import { springTo, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { useAxisGate } from "@virtari-packages/native-travel";
import { SliderMark, SliderMarkLabel, type MarkItem } from "./SliderMarks";
import { SliderThumb } from "./SliderThumb";
import { GRAB, VERTICAL_LENGTH, sliderGeometry, sliderPaint } from "./Slider.tokens";
import { nearest, room, snap, toFraction, type Scale } from "./values";

export interface SliderProps extends Omit<ViewProps, "role" | "ref" | "children" | "style"> {
  /** One number for each thumb: `[40]`, or `[20, 80]` for a range. */
  value?: number[];
  /** Default `[min]`. */
  defaultValue?: number[];
  /** Runs for every step while dragging. */
  onValueChange?: (value: number[]) => void;
  /** Runs once, when the thumb is let go. Save here. */
  onValueCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Steps kept between two thumbs. Default 1. */
  minStepsBetweenThumbs?: number;
  orientation?: "horizontal" | "vertical";
  /** Swaps the two ends. */
  inverted?: boolean;
  dir?: Direction;
  disabled?: boolean;
  readOnly?: boolean;
  /** Dots on the track: `true` for every step, or a list of values, with or without a label. */
  marks?: boolean | ReadonlyArray<number | { value: number; label?: ReactNode }>;
  /** Shows the value beside a held or keyboard-focused thumb. A function formats it. */
  showValue?: boolean | ((value: number) => ReactNode);
  /** The value in words, with its unit: "40 percent". Spoken, and shown by `showValue`. */
  getValueText?: (value: number, index: number) => string;
  /** Names each thumb of a range. Give words in the app's language. */
  thumbLabels?: readonly string[];
  /** How far one swipe up or down moves it for a screen reader. Default `step`. */
  accessibilityStep?: number;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** Picks a number, or a range, by feel. */
export function Slider({
  value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, minStepsBetweenThumbs = 1, orientation = "horizontal", inverted = false,
  dir, disabled: ownDisabled, readOnly: ownReadOnly, marks = false, showValue = false, getValueText, thumbLabels = ["Minimum", "Maximum"], accessibilityStep = step,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, ref, ...props
}: SliderProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection(dir) === "rtl";
  const { disabled, readOnly, accessibilityProps } = useFieldControl({ accessibilityLabel, accessibilityLabelledBy, accessibilityHint, disabled: ownDisabled, readOnly: ownReadOnly });
  const [values, setValues] = useControllableState({ value, defaultValue: defaultValue ?? [min], onChange: onValueChange });
  const vertical = orientation === "vertical";
  /** The value grows toward the left or the top of the screen. */
  const reversed = vertical ? !inverted : rtl !== inverted;
  const { thumb, track, mark, area } = sliderGeometry(theme);
  const paint = sliderPaint(theme);
  const scale = useMemo<Scale>(() => ({ min, max, step, minGap: minStepsBetweenThumbs * step }), [min, max, step, minStepsBetweenThumbs]);

  const [length, setLength] = useState(0);
  const span = useSharedValue(0);
  const count = values.length;
  /** Where each thumb is, as a share of the way, so a new width needs no new position. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spots = useMemo(() => values.map((v) => makeMutable(toFraction(v, scale))), [count]);
  const goals = useSharedValue(values);
  const held = useSharedValue(-1);
  const dragging = useSharedValue(-1);
  const grabbed = useSharedValue(false);
  const from = useSharedValue(0);
  const start = useSharedValue(0);
  const finger = useSharedValue(0);
  /** What a thumb still has to make up when it is picked up, so it never jumps. */
  const lag = useSharedValue(0);
  const sent = useSharedValue(0);

  const live = useRef(values);
  const started = useRef(values);
  const active = useRef(-1);
  if (active.current < 0) live.current = values;

  const settle = useEvent(() => {
    goals.value = values;
    values.forEach((v, i) => {
      if (i !== active.current) spots[i]!.value = springTo(toFraction(v, scale), "settle", reduced);
    });
  });
  const key = values.join();
  const placed = useRef<unknown>(null);
  useEffect(() => {
    const first = placed.current !== spots;
    placed.current = spots;
    if (!first) settle();
    else goals.value = live.current;
  }, [key, scale, spots, settle, goals]);

  const change = useCallback((index: number, next: number) => {
    if (live.current[index] === next) return;
    live.current = live.current.map((v, i) => (i === index ? next : v));
    setValues(live.current);
  }, [setValues]);
  const commit = useEvent(() => {
    if (live.current.join() !== started.current.join()) onValueCommit?.(live.current);
    // The consumer may keep the old value, so come to rest on whatever is set afterwards.
    requestAnimationFrame(() => settle());
  });
  const begin = useCallback((index: number) => { active.current = index; started.current = live.current; }, []);
  const end = useCallback(() => { active.current = -1; commit(); }, [commit]);
  /** One move that is over at once: a tap on the track, a key, a screen reader. */
  const moveTo = useCallback((index: number, wanted: number) => {
    if (active.current >= 0) return;
    const [low, high] = room(live.current, index, scale);
    started.current = live.current;
    change(index, Math.min(high, Math.max(low, snap(wanted, scale))));
    commit();
  }, [change, commit, scale]);

  const enabled = !disabled && !readOnly;
  const pointFraction = (point: number) => {
    "worklet";
    const along = span.value > 0 ? (point - thumb / 2) / span.value : 0;
    return reversed ? 1 - along : along;
  };
  const sign = reversed ? -1 : 1;

  const gate = useAxisGate({ vertical });
  const pan = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: vertical ? "pan-x" : "pan-y",
    enabled,
    maxPointers: 1,
    manualActivation: true,
    onTouchesDown: gate.onTouchesDown,
    onTouchesMove: gate.onTouchesMove,
    onBegin: (event) => {
      "worklet";
      // Measured from here, because platforms disagree on whether a translation counts the slop.
      start.value = vertical ? event.y : event.x;
      const at = pointFraction(vertical ? event.y : event.x);
      const index = nearest(spots.map((spot) => spot.value), at);
      grabbed.value = Math.abs(at - spots[index]!.value) * span.value <= thumb / 2 + GRAB;
      held.value = grabbed.value ? index : -1;
    },
    onActivate: (event) => {
      "worklet";
      const moved = (((vertical ? event.y : event.x) - start.value) * sign) / Math.max(1, span.value);
      const at = pointFraction(vertical ? event.y : event.x);
      let index = grabbed.value ? held.value : nearest(spots.map((spot) => spot.value), at);
      // Thumbs that lie on each other: the way the finger goes says which one it means.
      while (moved < 0 && index > 0 && goals.value[index - 1] === goals.value[index]) index--;
      while (moved > 0 && index < count - 1 && goals.value[index + 1] === goals.value[index]) index++;
      from.value = spots[index]!.value;
      finger.value = grabbed.value ? from.value + moved : at;
      lag.value = from.value - finger.value;
      lag.value = springTo(0, grabbed.value ? "drag" : "settle", reduced);
      sent.value = goals.value[index]!;
      held.value = index;
      dragging.value = index;
      scheduleOnRN(begin, index);
    },
    onUpdate: (event) => {
      "worklet";
      const index = dragging.value;
      if (index < 0) return;
      const wanted = grabbed.value
        ? from.value + (((vertical ? event.y : event.x) - start.value) * sign) / Math.max(1, span.value)
        : pointFraction(vertical ? event.y : event.x);
      const [low, high] = room(goals.value, index, scale);
      finger.value = Math.min(toFraction(high, scale), Math.max(toFraction(low, scale), wanted));
      const next = Math.min(high, Math.max(low, snap(min + finger.value * (max - min), scale)));
      if (next !== sent.value) {
        sent.value = next;
        scheduleOnRN(change, index, next);
      }
    },
    onFinalize: () => {
      "worklet";
      const index = dragging.value;
      held.value = -1;
      if (index < 0) return;
      spots[index]!.value = finger.value + lag.value;
      dragging.value = -1;
      spots[index]!.value = springTo(toFraction(sent.value, scale), "settle", reduced);
      scheduleOnRN(end);
    },
  });
  const tap = useTapGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: vertical ? "pan-x" : "pan-y",
    enabled,
    maxDistance: 8,
    onActivate: (event) => {
      "worklet";
      const at = pointFraction(vertical ? event.y : event.x);
      const index = nearest(spots.map((spot) => spot.value), at);
      if (Math.abs(at - spots[index]!.value) * span.value <= thumb / 2) return;
      scheduleOnRN(moveTo, index, min + at * (max - min));
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  /** Distance of each thumb's centre from the left or top end of the track. One shared value, because a style only follows shared values it can see. */
  const places = useDerivedValue(() => spots.map((spot, index) => {
    const at = index === dragging.value ? finger.value + lag.value : spot.value;
    return thumb / 2 + (reversed ? 1 - at : at) * span.value;
  }));
  const range = useAnimatedStyle(() => {
    const near = count > 1 ? places.value[0]! : reversed ? span.value + thumb : 0;
    const far = places.value[count - 1]!;
    const head = Math.min(near, far), size = Math.abs(far - near);
    return vertical ? { top: head, height: size } : { left: head, width: size };
  });

  const items = useMemo<MarkItem[]>(() => {
    if (!marks) return [];
    if (marks !== true) return marks.map((entry) => (typeof entry === "number" ? { value: entry } : entry));
    const steps = Math.floor((max - min) / step + 1e-9);
    if (process.env.NODE_ENV !== "production" && steps > 50) console.warn(`Virtari Slider: marks for ${steps} steps are too many to read. Pass the values worth marking.`);
    return steps > 50 ? [] : Array.from({ length: steps + 1 }, (_, i) => ({ value: snap(min + i * step, { min, max, step, minGap: 0 }) }));
  }, [marks, min, max, step]);
  const labeled = items.filter((item) => item.label != null);
  const markAt = (v: number) => {
    const at = toFraction(v, scale);
    return thumb / 2 + (reversed ? 1 - at : at) * Math.max(0, length - thumb);
  };
  const within = (v: number) => v <= values[count - 1]! && (count === 1 || v >= values[0]!);
  const [depth, setDepth] = useState(0);
  const deepen = useCallback((size: number) => setDepth((now) => Math.max(now, size)), []);

  const say = (v: number, index: number) => {
    if (getValueText) return getValueText(v, index);
    const shown = typeof showValue === "function" ? showValue(v) : null;
    return typeof shown === "string" ? shown : String(v);
  };
  const name = accessibilityProps.accessibilityLabel;
  if (process.env.NODE_ENV !== "production" && !name && !accessibilityProps.accessibilityLabelledBy) console.warn("Virtari Slider: give it an accessibilityLabel, or put it in a Field.");

  return (
    <View {...props} ref={ref} style={[vertical ? { flexDirection: "row", height: VERTICAL_LENGTH } : null, disabled ? { opacity: theme.opacity.disabled } : null, style]}>
      <GestureDetector gesture={gesture} touchAction={vertical ? "pan-x" : "pan-y"}>
        <View
          collapsable={false}
          onLayout={(event) => {
            const size = vertical ? event.nativeEvent.layout.height : event.nativeEvent.layout.width;
            span.value = Math.max(0, size - thumb);
            setLength(size);
          }}
          style={[{ direction: "ltr" }, vertical ? { width: area } : { height: area }]}
        >
          <View style={[styles.track, { borderRadius: track / 2, backgroundColor: paint.track }, vertical ? { width: track, left: (area - track) / 2, top: 0, bottom: 0 } : { height: track, top: (area - track) / 2, left: 0, right: 0 }]}>
            <Animated.View style={[styles.track, { borderRadius: track / 2, backgroundColor: paint.range }, vertical ? { left: 0, right: 0 } : { top: 0, bottom: 0 }, range]} />
          </View>
          {length ? items.map((item) => (
            <SliderMark key={item.value} vertical={vertical} at={markAt(item.value)} across={area / 2} size={mark} color={within(item.value) ? paint.markInRange : paint.mark} />
          )) : null}
          {values.map((v, index) => (
            <SliderThumb
              key={index}
              index={index}
              places={places}
              held={held}
              span={span}
              vertical={vertical}
              area={area}
              size={thumb}
              bubble={showValue ? (typeof showValue === "function" ? showValue(v) : say(v, index)) : null}
              value={v}
              bounds={[count > 1 ? room(values, index, scale)[0] : min, count > 1 ? room(values, index, scale)[1] : max]}
              text={say(v, index)}
              label={count > 1 ? [name, thumbLabels[index]].filter(Boolean).join(", ") : name}
              labelledBy={accessibilityProps.accessibilityLabelledBy}
              hint={accessibilityProps.accessibilityHint}
              disabled={disabled}
              readOnly={readOnly}
              reversed={rtl !== inverted}
              inverted={inverted}
              step={step}
              readerStep={accessibilityStep}
              ends={[min, max]}
              moveTo={moveTo}
            />
          ))}
        </View>
      </GestureDetector>
      {labeled.length && length ? (
        <View style={[{ direction: "ltr" }, vertical ? { width: depth } : { height: depth }]}>
          {labeled.map((item) => <SliderMarkLabel key={item.value} vertical={vertical} at={markAt(item.value)} length={length} onDepth={deepen}>{item.label}</SliderMarkLabel>)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ track: { position: "absolute", pointerEvents: "none" } });
