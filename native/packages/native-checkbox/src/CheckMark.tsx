import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { MARK_BORDER, MARK_PRESS_SCALE, MARK_SIZES, choicePaint, markRadius, type ChoiceSize } from "./Checkbox.tokens";
import { Glyph } from "./parts";

/** The box. The tick is uncovered from its first stroke to its last, as if drawn. */
export function CheckMark({ state, size, error, pressed }: { state: boolean | "indeterminate"; size: ChoiceSize; error: boolean; pressed: boolean }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { box, icon } = MARK_SIZES[size];
  const paint = choicePaint(theme, error);
  const on = state !== false;
  // The mark that is leaving must stay the one that was there.
  const last = useRef(state);
  if (on) last.current = state;
  const mixed = last.current === "indeterminate";

  const filled = useSharedValue(on ? 1 : 0);
  const drawn = useSharedValue(1);
  const landed = useSharedValue(1);
  const before = useRef(state);
  useEffect(() => {
    if (before.current === state) return;
    before.current = state;
    filled.value = fadeTo(on ? 1 : 0, "fast", "out", reduced);
    if (!on || reduced) return;
    drawn.value = 0;
    drawn.value = fadeTo(1, 220, "swift");
    landed.value = 0.6;
    landed.value = springTo(1, "press");
  }, [state, on, reduced, filled, drawn, landed]);

  const held = pressed && !reduced;
  const give = useDerivedValue(() => springTo(held ? MARK_PRESS_SCALE : 1, held ? "quick" : "press", reduced));
  const boxed = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(filled.value, [0, 1], [paint.rest, held ? paint.solidActive : paint.solid]),
    borderColor: interpolateColor(filled.value, [0, 1], [paint.edge, held ? paint.solidActive : paint.solid]),
    transform: [{ scale: give.value }],
  }));
  const landing = useAnimatedStyle(() => ({ opacity: filled.value, transform: [{ scale: landed.value }] }));
  const reveal = useAnimatedStyle(() => ({ width: icon * drawn.value }));

  return (
    <Animated.View style={[styles.box, { width: box, height: box, borderWidth: MARK_BORDER, borderRadius: markRadius(theme, box) }, boxed]}>
      <Animated.View style={[{ width: icon, height: icon, direction: "ltr" }, landing]}>
        <Animated.View style={[styles.clip, { height: icon }, reveal]}>
          <View style={{ width: icon }}><Glyph mixed={mixed} size={icon} color={paint.ink} /></View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  clip: { overflow: "hidden", position: "absolute", left: 0, top: 0 },
});
