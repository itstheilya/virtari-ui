import { useEffect, useMemo, useRef } from "react";
import { PixelRatio, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { rubberBand, springTo, useEvent } from "@virtari-packages/native-utils";
import { WHEEL } from "./DatePicker.tokens";

export interface ScrollWheelProps {
  /** Spoken name, and the caption when `showHeader` is on. */
  label: string;
  values: number[];
  value: number;
  formatValue: (value: number) => string;
  onChange: (value: number) => void;
  /** `number` and `period` hug their text. `year` fills the row. */
  variant?: "number" | "period" | "year";
  showHeader?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A column that is flicked and comes to rest on a value. It reports the value
 * it is heading for as soon as the finger lifts, so a button pressed while it
 * still spins reads the right one.
 */
export function ScrollWheel({ label, values, value, formatValue, onChange, variant = "number", showHeader = true, disabled = false, style }: ScrollWheelProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const item = Math.round(WHEEL.item * Math.min(PixelRatio.getFontScale(), WHEEL.maxScale));
  const pad = ((WHEEL.rows - 1) / 2) * item;
  const count = values.length;
  const index = Math.max(0, values.indexOf(value));

  const offset = useSharedValue(index * item);
  const from = useSharedValue(0);
  const goal = useSharedValue(index);
  const dragging = useSharedValue(false);
  const heading = useRef(index);
  const first = useRef(true);

  useEffect(() => {
    if (heading.current === index && !first.current) return;
    heading.current = index;
    goal.value = index;
    offset.value = first.current ? index * item : springTo(index * item, "settle", reduced);
    first.current = false;
  }, [index, item, reduced, goal, offset]);

  const pick = useEvent((next: number) => {
    heading.current = next;
    const picked = values[next];
    if (picked !== undefined && picked !== value) onChange(picked);
  });
  const step = (by: number) => {
    const next = Math.min(count - 1, Math.max(0, heading.current + by));
    goal.value = next;
    offset.value = springTo(next * item, "settle", reduced);
    pick(next);
  };

  const pan = usePanGesture({
    enabled: !disabled && count > 1,
    activeOffsetY: [-6, 6],
    failOffsetX: [-24, 24],
    onBegin: () => { "worklet"; cancelAnimation(offset); },
    // Whether a translation counts the way to activation differs by platform.
    onActivate: (event) => { "worklet"; dragging.value = true; from.value = offset.value + event.translationY; },
    onUpdate: (event) => {
      "worklet";
      const wanted = from.value - event.translationY, last = (count - 1) * item;
      const kept = Math.min(last, Math.max(0, wanted));
      offset.value = kept + rubberBand(wanted - kept, item * 1.5);
    },
    onFinalize: () => {
      "worklet";
      // A touch that caught the wheel without dragging it lets it go on to where it was heading.
      if (dragging.value) dragging.value = false;
      else offset.value = springTo(goal.value * item, "settle", reduced);
    },
    onDeactivate: (event) => {
      "worklet";
      const last = (count - 1) * item, speed = -event.velocityY;
      const landing = Math.min(last, Math.max(0, offset.value + speed * WHEEL.glide));
      const next = Math.round(landing / item), to = next * item, travel = Math.abs(to - offset.value);
      goal.value = next;
      // A flick decelerates from the speed it was thrown at. Anything slower just snaps.
      if (!reduced && Math.abs(speed) > WHEEL.flick && travel > item) {
        offset.value = withTiming(to, { duration: Math.min(1100, Math.max(220, (3000 * travel) / Math.abs(speed))), easing: Easing.out(Easing.cubic) });
      } else {
        offset.value = springTo(to, "settle", reduced, speed);
      }
      scheduleOnRN(pick, next);
    },
  });
  const tap = useTapGesture({
    enabled: !disabled && count > 1,
    maxDistance: 6,
    onActivate: (event) => {
      "worklet";
      const row = Math.floor(event.y / item) - (WHEEL.rows - 1) / 2;
      const next = Math.min(count - 1, Math.max(0, Math.round(offset.value / item) + row));
      goal.value = next;
      offset.value = springTo(next * item, "settle", reduced);
      scheduleOnRN(pick, next);
    },
  });
  const gesture = useSimultaneousGestures(pan, tap);

  const above = useAnimatedStyle(() => ({ transform: [{ translateY: pad - offset.value }] }));
  const lens = useAnimatedStyle(() => ({ transform: [{ translateY: -offset.value }] }));
  const below = useAnimatedStyle(() => ({ transform: [{ translateY: -item - offset.value }] }));

  const labels = useMemo(() => values.map(formatValue), [values, formatValue]);
  const quiet = [theme.type("lg"), { color: theme.color.textMuted }];
  const loud = [theme.type("xl", "semibold"), { color: theme.color.text }];
  const strip = (strong: boolean) => labels.map((text, at) => (
    <View key={values[at]} style={[styles.row, { height: item }]}>
      <BaseText numberOfLines={1} maxFontSizeMultiplier={WHEEL.maxScale} style={[strong ? loud : quiet, styles.figures]}>{text}</BaseText>
    </View>
  ));

  const keys: object | null = Platform.OS === "web" ? {
    tabIndex: disabled ? -1 : 0,
    onKeyDown: (event: { key: string; preventDefault(): void }) => {
      const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : event.key === "PageDown" ? 5 : event.key === "PageUp" ? -5 : 0;
      if (!by) return;
      event.preventDefault();
      step(by);
    },
  } : null;

  return (
    <View style={[variant === "year" ? styles.wide : styles.hug, style]}>
      {showHeader ? <BaseText aria-hidden style={[theme.type("xs", "medium"), styles.caption, { color: theme.color.textMuted, marginBottom: theme.spacing.labelGap }]}>{label}</BaseText> : null}
      <GestureDetector gesture={gesture} touchAction="pan-x">
        <View
          {...keys}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ text: labels[index] ?? "" }}
          aria-valuetext={labels[index] ?? ""}
          accessibilityState={{ disabled }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            if (disabled) return;
            if (event.nativeEvent.actionName === "increment") step(1);
            if (event.nativeEvent.actionName === "decrement") step(-1);
          }}
          style={[styles.window, { height: item * WHEEL.rows, minWidth: variant === "year" ? undefined : theme.size.xl, paddingHorizontal: theme.space[2] }, disabled ? { opacity: theme.opacity.disabled } : null]}
        >
          <View pointerEvents="none" style={[styles.band, { top: pad, height: item, borderRadius: theme.radius.timePickerInner, backgroundColor: theme.color.bgMuted }]} />
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" aria-hidden style={styles.fill}>
            <View style={[styles.clip, { height: pad }]}><Animated.View style={above}>{strip(false)}</Animated.View></View>
            <View style={[styles.clip, { height: item }]}><Animated.View style={lens}>{strip(true)}</Animated.View></View>
            <View style={[styles.clip, { height: pad }]}><Animated.View style={below}>{strip(false)}</Animated.View></View>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wide: { alignSelf: "stretch" },
  hug: { flexShrink: 0 },
  window: { overflow: "hidden" },
  clip: { overflow: "hidden" },
  band: { position: "absolute", start: 0, end: 0 },
  row: { alignItems: "center", justifyContent: "center" },
  caption: { textAlign: "center" },
  figures: { fontVariant: ["tabular-nums"], textAlign: "center" },
});

/** Height of a wheel's window at the current text size, for things that sit beside one. */
export const wheelHeight = () => Math.round(WHEEL.item * Math.min(PixelRatio.getFontScale(), WHEEL.maxScale)) * WHEEL.rows;
