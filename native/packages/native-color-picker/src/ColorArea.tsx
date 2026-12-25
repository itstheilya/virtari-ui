import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useDirection, useReducedMotion, useTheme, useCorner } from "@virtari-packages/native-core";
import { SPRINGS, springTo, useEvent } from "@virtari-packages/native-utils";
import { useSvgId } from "./ColorFill";
import { PICKER, THUMB_LIFT, hsvaCss, thumbFrame } from "./ColorPicker.tokens";
import { adjustableProps } from "./adjustable";
import type { ColorPickerLabels } from "./labels";

export interface ColorAreaProps {
  saturation: number;
  brightness: number;
  hue: SharedValue<number>;
  s: SharedValue<number>;
  v: SharedValue<number>;
  locked: boolean;
  labels: ColorPickerLabels;
  onChange: (next: { s?: number; v?: number }, done: boolean) => void;
}

/** Saturation along, brightness up. */
export function ColorArea({ saturation, brightness, hue, s, v, locked, labels, onChange }: ColorAreaProps) {
  const theme = useTheme();
  const corner = useCorner(theme.radius.code);
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const id = useSvgId();
  const box = useSharedValue({ w: 0, h: 0 });
  /** From the finger to the middle of the thumb. */
  const grip = useSharedValue({ x: 0, y: 0 });
  const lift = useSharedValue(1);
  const held = useRef(false);
  const [released, setReleased] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (held.current) return;
    s.value = springTo(saturation, "settle", reduced);
    v.value = springTo(brightness, "settle", reduced);
  }, [saturation, brightness, released, reduced, s, v]);

  const move = useEvent((nextS: number, nextV: number) => { held.current = true; onChange({ s: nextS, v: nextV }, false); });
  const drop = useEvent(() => { held.current = false; setReleased((n) => n + 1); onChange({}, true); });
  const follow = useCallback((x: number, y: number) => {
    "worklet";
    const { w, h } = box.value;
    if (!w || !h) return;
    const along = Math.min(1, Math.max(0, (x + grip.value.x) / w));
    const nextS = (rtl ? 1 - along : along) * 100;
    const nextV = (1 - Math.min(1, Math.max(0, (y + grip.value.y) / h))) * 100;
    s.value = reduced ? nextS : withSpring(nextS, SPRINGS.drag);
    v.value = reduced ? nextV : withSpring(nextV, SPRINGS.drag);
    scheduleOnRN(move, nextS, nextV);
  }, [box, grip, s, v, rtl, reduced, move]);

  const pan = usePanGesture({
    enabled: !locked,
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      // Taken by the thumb it stays where it is under the finger. Anywhere else it comes to the finger.
      const x = (rtl ? 1 - s.value / 100 : s.value / 100) * box.value.w - event.x, y = (1 - v.value / 100) * box.value.h - event.y;
      grip.value = Math.hypot(x, y) <= PICKER.thumb / 2 ? { x, y } : { x: 0, y: 0 };
      lift.value = springTo(THUMB_LIFT, "press", reduced);
    },
    onActivate: (event) => { "worklet"; follow(event.x, event.y); },
    onUpdate: (event) => { "worklet"; follow(event.x, event.y); },
    onDeactivate: () => { "worklet"; scheduleOnRN(drop); },
    onFinalize: () => { "worklet"; lift.value = springTo(1, "press", reduced); },
  });
  const tap = useTapGesture({ enabled: !locked, maxDuration: 5000, onActivate: (event) => { "worklet"; follow(event.x, event.y); scheduleOnRN(drop); } });
  const gesture = useCompetingGestures(pan, tap);

  const base = useAnimatedStyle(() => ({ backgroundColor: hsvaCss({ h: hue.value, s: 100, v: 100, a: 1 }) }));
  const thumb = useAnimatedStyle(() => {
    const along = Math.min(1, Math.max(0, s.value / 100)), up = Math.min(1, Math.max(0, v.value / 100));
    return {
      backgroundColor: hsvaCss({ h: hue.value, s: along * 100, v: up * 100, a: 1 }),
      transform: [
        { translateX: (rtl ? 1 - along : along) * box.value.w - PICKER.thumb / 2 },
        { translateY: (1 - up) * box.value.h - PICKER.thumb / 2 },
        { scale: lift.value },
      ],
    };
  });
  const focus = { onFocus: () => setFocused(true), onBlur: () => setFocused(false) };

  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <View
        testID="color-area"
        style={{ height: PICKER.area, direction: "ltr" }}
        onLayout={({ nativeEvent: { layout } }) => { box.value = { w: layout.width, h: layout.height }; }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: corner, overflow: "hidden" },
            focused ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ring } : null,
            base,
          ]}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={`${id}s`} x1={rtl ? 1 : 0} y1={0} x2={rtl ? 0 : 1} y2={0}>
                <Stop offset="0" stopColor={theme.color.white} stopOpacity={1} />
                <Stop offset="1" stopColor={theme.color.white} stopOpacity={0} />
              </LinearGradient>
              <LinearGradient id={`${id}v`} x1={0} y1={0} x2={0} y2={1}>
                <Stop offset="0" stopColor={theme.color.black} stopOpacity={0} />
                <Stop offset="1" stopColor={theme.color.black} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id}s)`} />
            <Rect width="100%" height="100%" fill={`url(#${id}v)`} />
          </Svg>
        </Animated.View>
        {/* A screen reader adjusts one value at a time, so each half of the area is one of them. */}
        <View
          style={[styles.half, styles.quiet, { top: 0 }]}
          {...adjustableProps({ label: labels.saturation, value: saturation, text: `${Math.round(saturation)}%`, max: 100, disabled: locked, rtl, onAdjust: (next) => onChange({ s: next }, true) })}
          {...focus}
        />
        <View
          style={[styles.half, styles.quiet, { bottom: 0 }]}
          {...adjustableProps({ label: labels.brightness, value: brightness, text: `${Math.round(brightness)}%`, max: 100, disabled: locked, vertical: true, onAdjust: (next) => onChange({ v: next }, true) })}
          {...focus}
        />
        <Animated.View pointerEvents="none" style={[styles.thumb, thumbFrame(theme), thumb]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  half: { position: "absolute", left: 0, right: 0, height: "50%" },
  quiet: { outlineWidth: 0 },
  thumb: { position: "absolute", left: 0, top: 0, width: PICKER.thumb, height: PICKER.thumb, borderRadius: PICKER.thumb / 2 },
});
