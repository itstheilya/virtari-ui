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
