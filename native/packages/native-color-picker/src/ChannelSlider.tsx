import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg from "react-native-svg";
import { useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { useAxisGate } from "@virtari-packages/native-travel";
import { SPRINGS, springTo, useEvent } from "@virtari-packages/native-utils";
import { PICKER, THUMB_LIFT, hsvaCss, thumbFrame } from "./ColorPicker.tokens";
import { adjustableProps } from "./adjustable";
import type { HsvaColor } from "./types";

export interface ChannelSliderProps {
  label: string;
  value: number;
  /** Spoken value, unit included. */
  text: string;
  max: number;
  /** Lives here so the area and the other thumbs can follow it on the UI thread. */
  position: SharedValue<number>;
  /** Color of the thumb. */
  thumb: { [K in keyof HsvaColor]: SharedValue<number> | number };
  locked: boolean;
  /** SVG for the track. `x(0)` and `x(1)` are where the thumb rests at the ends. */
  track: (x: (fraction: number) => number, width: number) => ReactNode;
  onChange: (value: number, done: boolean) => void;
  testID?: string;
}

const EDGE = PICKER.track / 2;
const read = (value: SharedValue<number> | number) => { "worklet"; return typeof value === "number" ? value : value.value; };

export function ChannelSlider({ label, value, text, max, position, thumb: { h, s, v, a }, locked, track, onChange, testID }: ChannelSliderProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const [width, setWidth] = useState(0);
  const [released, setReleased] = useState(0);
  const [focused, setFocused] = useState(false);
  const span = useSharedValue(0);
  /** From the finger to the middle of the thumb. */
  const grip = useSharedValue(0);
  const lift = useSharedValue(1);
  const held = useRef(false);

  useEffect(() => { if (!held.current) position.value = springTo(value, "settle", reduced); }, [value, released, reduced, position]);

  const move = useEvent((next: number) => { held.current = true; onChange(next, false); });
  const drop = useEvent((next: number) => { held.current = false; setReleased((n) => n + 1); onChange(next, true); });
  const follow = useCallback((x: number, done: boolean) => {
    "worklet";
    if (span.value <= 0) return;
    const along = Math.min(1, Math.max(0, (x + grip.value - EDGE) / span.value));
    const next = Math.round((rtl ? 1 - along : along) * max * 10) / 10;
    position.value = reduced ? next : withSpring(next, SPRINGS.drag);
    scheduleOnRN(done ? drop : move, next);
  }, [span, grip, rtl, max, position, reduced, move, drop]);

  const gate = useAxisGate();
  const pan = usePanGesture({
    enabled: !locked,
    // Up and down stays with the page.
    manualActivation: true,
    onTouchesDown: gate.onTouchesDown,
    onTouchesMove: gate.onTouchesMove,
    onBegin: (event) => {
      "worklet";
      // Taken by the thumb it stays where it is under the finger. Anywhere else it comes to the finger.
      const along = Math.min(1, Math.max(0, position.value / max)), middle = EDGE + (rtl ? 1 - along : along) * span.value;
      grip.value = Math.abs(event.x - middle) <= PICKER.thumb / 2 ? middle - event.x : 0;
      lift.value = springTo(THUMB_LIFT, "press", reduced);
    },
    onUpdate: (event) => { "worklet"; follow(event.x, false); },
    onDeactivate: (event) => { "worklet"; follow(event.x, true); },
    onFinalize: () => { "worklet"; lift.value = springTo(1, "press", reduced); },
  });
  const tap = useTapGesture({ enabled: !locked, maxDuration: 5000, onActivate: (event) => { "worklet"; follow(event.x, true); } });
  const gesture = useCompetingGestures(pan, tap);

  const moving = useAnimatedStyle(() => {
    const along = Math.min(1, Math.max(0, position.value / max));
    return {
      backgroundColor: hsvaCss({ h: read(h), s: read(s), v: read(v), a: read(a) }),
      transform: [{ translateX: EDGE + (rtl ? 1 - along : along) * span.value - PICKER.thumb / 2 }, { scale: lift.value }],
    };
  });
  const x = (fraction: number) => EDGE + (rtl ? 1 - fraction : fraction) * Math.max(0, width - EDGE * 2);

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        testID={testID}
        style={[styles.row, { direction: "ltr", minHeight: Math.max(PICKER.thumb, theme.targetMin) }]}
        {...adjustableProps({ label, value, text, max, disabled: locked, rtl, onAdjust: (next) => onChange(next, true) })}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onLayout={({ nativeEvent: { layout } }) => { span.value = layout.width - EDGE * 2; setWidth(layout.width); }}
      >
        <View
          pointerEvents="none"
          style={[styles.track, focused ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ring } : null]}
        >
          {width > 0 ? <Svg width={width} height={PICKER.track}>{track(x, width)}</Svg> : null}
        </View>
        <Animated.View pointerEvents="none" style={[styles.thumb, thumbFrame(theme), moving]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: "center", outlineWidth: 0 },
  track: { height: PICKER.track, borderRadius: PICKER.track / 2, overflow: "hidden" },
  thumb: { position: "absolute", left: 0, width: PICKER.thumb, height: PICKER.thumb, borderRadius: PICKER.thumb / 2 },
});
