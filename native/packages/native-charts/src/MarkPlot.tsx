import { useEvent } from "@virtari-packages/native-utils";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureDetector, useHoverGesture, usePanGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { Canvas, Group } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { FrameState } from "./ChartFrame";
import { claimReading, dropReading } from "./context";

interface MarkPlotProps {
  state: FrameState;
  height: number;
  /** How many marks a screen reader can walk through. */
  count: number;
  active: number | null;
  onActive: (index: number | null) => void;
  /** The mark at a point, or null. */
  hit: (x: number, y: number, width: number) => number | null;
  /** Words for the active mark. */
  words?: string;
  /** Called when a mark is tapped, besides making it active. */
  onPress?: (index: number) => void;
  /** For a height or a layout that depends on the width. */
  onWidth?: (width: number) => void;
  children: (width: number) => ReactNode;
  /** Text and other views over the drawing. */
  overlay?: (width: number) => ReactNode;
}

/** A canvas whose marks are read by touch: tap one, or drag sideways across them. */
export function MarkPlot({ state, height, count, active, onActive, hit, words, onPress, onWidth, children, overlay }: MarkPlotProps) {
  const [width, setWidth] = useState(0);
  const last = useSharedValue(-1);
  useEffect(() => { last.value = active ?? -1; }, [active, last]);

  const move = useEvent((x: number, y: number) => {
    const next = hit(x, y, width);
    if (next !== active) onActive(next);
  });
  const tap = useEvent((x: number, y: number) => {
    const next = hit(x, y, width);
    onActive(next === active && Platform.OS !== "web" ? null : next);
    if (next !== null) onPress?.(next);
  });
  const leave = useEvent(() => onActive(null));
  useEffect(() => {
    if (active === null) return;
    claimReading(leave);
    return () => dropReading(leave);
  }, [active, leave]);

  const pan = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    activeOffsetX: [-6, 6],
    failOffsetY: [-10, 10],
    onActivate: (event) => { "worklet"; scheduleOnRN(move, event.x, event.y); },
    onUpdate: (event) => { "worklet"; scheduleOnRN(move, event.x, event.y); },
    onDeactivate: () => { "worklet"; scheduleOnRN(leave); },
  });
  const press = useTapGesture({
    // @ts-expect-error As on the pan: each gesture of the three sets it on the same view.
    touchAction: "pan-y",
    onActivate: (event) => { "worklet"; scheduleOnRN(tap, event.x, event.y); },
  });
  const hover = useHoverGesture({
    // @ts-expect-error As on the pan: each gesture of the three sets it on the same view.
    touchAction: "pan-y",
    enabled: Platform.OS === "web",
    onUpdate: (event) => { "worklet"; scheduleOnRN(move, event.x, event.y); },
    onDeactivate: () => { "worklet"; scheduleOnRN(leave); },
  });
  const gesture = useSimultaneousGestures(pan, press, hover);
  const step = useCallback((by: number) => count > 0 && onActive(Math.max(0, Math.min(count - 1, (active ?? (by > 0 ? -1 : count)) + by))), [active, count, onActive]);

  return (
    <View style={{ height }} onLayout={(event) => { setWidth(event.nativeEvent.layout.width); onWidth?.(event.nativeEvent.layout.width); }}>
      {width > 0 && (
        <Canvas style={{ position: "absolute", left: -BLEED, top: -BLEED, width: width + BLEED * 2, height: height + BLEED * 2 }}>
          <Group transform={SHIFT}>{children(width)}</Group>
        </Canvas>
      )}
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View
          accessible accessibilityRole="adjustable" accessibilityLabel={state.description} accessibilityValue={{ text: words }}
          accessibilityActions={ACTIONS} onAccessibilityAction={(event) => step(event.nativeEvent.actionName === "increment" ? 1 : -1)}
          style={StyleSheet.absoluteFill}
        />
      </GestureDetector>
      {width > 0 && overlay ? <View pointerEvents="none" style={StyleSheet.absoluteFill}>{overlay(width)}</View> : null}
    </View>
  );
}
/** The canvas is a little larger than the plot, so an active mark at the edge can grow. */
const BLEED = 6;
const SHIFT = [{ translateX: BLEED }, { translateY: BLEED }];
const ACTIONS = [{ name: "increment" }, { name: "decrement" }];

/** Which mark is being read, told to the card headline as well. */
export function useMark(state: FrameState, point: (index: number) => { label: string; value: number; row: Record<string, unknown> } | null) {
  const [active, setActive] = useState<number | null>(null);
  const onActive = (index: number | null) => {
    setActive(index);
    const now = index === null ? null : point(index);
    state.setActive(now && index !== null ? { index, ...now } : null);
  };
  return { active, onActive };
}
