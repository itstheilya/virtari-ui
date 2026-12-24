import { useEffect, useMemo } from "react";
import { Platform, StyleSheet, TextInput, View, type ScrollViewProps } from "react-native";
import Animated, { scrollTo, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type AnimatedRef, type SharedValue } from "react-native-reanimated";
import { useTheme } from "@virtari-packages/native-core";
import type { ScrollViewRef, ViewRef } from "@virtari-packages/native-utils";

export interface ScrollState {
  ref: AnimatedRef<Animated.ScrollView>;
  offset: SharedValue<number>;
  /** How far it can scroll. */
  max: SharedValue<number>;
  /** While 0 or more, the content is held at this offset. */
  hold: SharedValue<number>;
}

export function useScrollState(): ScrollState {
  const ref = useAnimatedRef<Animated.ScrollView>();
  const offset = useSharedValue(0), max = useSharedValue(0), hold = useSharedValue(-1);
  return useMemo(() => ({ ref, offset, max, hold }), [ref, offset, max, hold]);
}

export interface ModalScrollProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {
  state: ScrollState;
  /** Points the keyboard covers. A change brings the focused field back into view. */
  keyboard: number;
  /** Draws a line under the header once content has scrolled beneath it. */
  edge?: boolean;
}

type Measurable = Pick<ViewRef, "measureInWindow">;

/** The scrolling part of a dialog or drawer. */
export function ModalScroll({ state, keyboard, edge = false, style, children, ...props }: ModalScrollProps) {
  const theme = useTheme();
  const { ref, offset, max, hold } = state;
  const box = useSharedValue(0), length = useSharedValue(0);
  const handler = useAnimatedScrollHandler((event) => {
    const { y } = event.contentOffset;
    if (hold.value >= 0 && Math.abs(y - hold.value) > 0.5) scrollTo(ref, 0, hold.value, false);
    else offset.value = y;
  });
  const line = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, offset.value / 12)) }));

  useEffect(() => {
    if (!keyboard || Platform.OS === "web") return;
    const timer = setTimeout(() => {
      const field = TextInput.State.currentlyFocusedInput?.() as unknown as Measurable | null;
      const scroll = ref.current as unknown as (Measurable & ScrollViewRef) | null;
      if (!field || !scroll) return;
      scroll.measureInWindow((_x, top, _w, height) => field.measureInWindow((_fx, y, _fw, tall) => {
        const over = y + tall + theme.space[4] - (top + height);
        if (over > 0) scroll.scrollTo({ y: offset.value + over, animated: true });
      }));
    }, 300);
    return () => clearTimeout(timer);
  }, [keyboard, ref, offset, theme]);

  return (
    <View style={styles.frame}>
      <Animated.ScrollView
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        {...props}
        ref={ref}
        onScroll={handler}
        onLayout={(event) => { box.value = event.nativeEvent.layout.height; max.value = Math.max(0, length.value - box.value); }}
        onContentSizeChange={(_width, height) => { length.value = height; max.value = Math.max(0, length.value - box.value); }}
        style={[styles.scroll, style]}
      >
        {children}
      </Animated.ScrollView>
      {edge ? <Animated.View pointerEvents="none" style={[styles.line, { backgroundColor: theme.color.borderMuted }, line]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flexShrink: 1, flexGrow: 1, minHeight: 0 },
  scroll: { flexShrink: 1, flexGrow: 1 },
  line: { position: "absolute", top: 0, start: 0, end: 0, height: StyleSheet.hairlineWidth },
});
