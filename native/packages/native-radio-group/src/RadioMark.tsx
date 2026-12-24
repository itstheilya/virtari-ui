import { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { MARK_BORDER, MARK_PRESS_SCALE, MARK_SIZES, choicePaint, type ChoiceSize } from "@virtari-packages/native-checkbox";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { DOT_SIZES } from "./RadioGroup.tokens";

/** The ring. Its dot springs in and shrinks away. */
export function RadioMark({ checked, size, error, pressed }: { checked: boolean; size: ChoiceSize; error: boolean; pressed: boolean }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paint = choicePaint(theme, error);
  const { box } = MARK_SIZES[size];
  const dot = DOT_SIZES[size];
  const filled = useSharedValue(checked ? 1 : 0);
  const landed = useSharedValue(1);
  const before = useRef(checked);
  useEffect(() => {
    if (before.current === checked) return;
    before.current = checked;
    filled.value = fadeTo(checked ? 1 : 0, "fast", "out", reduced);
    if (reduced) return;
    if (checked) {
      landed.value = 0.2;
      landed.value = springTo(1, "press");
    } else landed.value = fadeTo(0.4, "fast", "out");
  }, [checked, reduced, filled, landed]);

  const held = pressed && !reduced;
  const give = useDerivedValue(() => springTo(held ? MARK_PRESS_SCALE : 1, held ? "quick" : "press", reduced));
  const ring = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(filled.value, [0, 1], [paint.rest, held ? paint.solidActive : paint.solid]),
    borderColor: interpolateColor(filled.value, [0, 1], [paint.edge, held ? paint.solidActive : paint.solid]),
    transform: [{ scale: give.value }],
  }));
  const dotted = useAnimatedStyle(() => ({ opacity: filled.value, transform: [{ scale: landed.value }] }));

  return (
    <Animated.View style={[styles.ring, { width: box, height: box, borderWidth: MARK_BORDER, borderRadius: box / 2 }, ring]}>
      <Animated.View style={[{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: paint.ink }, dotted]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ ring: { alignItems: "center", justifyContent: "center", flexShrink: 0 } });
