import { Platform } from "react-native";
import { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";
import { fadeTo } from "@virtari-packages/native-utils";

/** Words leave at once when a rail closes, and return with the width when it opens. */
export function useRailFade(collapsed: boolean) {
  const reduced = useReducedMotion();
  const words = useDerivedValue(() => fadeTo(collapsed ? 0 : 1, collapsed ? "fast" : "slow", "swift", reduced));
  const shown = useAnimatedStyle(() => ({ opacity: words.value }));
  const hidden = useAnimatedStyle(() => ({ opacity: 1 - words.value }));
  return { shown, hidden };
}

/** Browsers read a header without a level as level 1. */
export const sectionHeader = { accessibilityRole: "header", ...(Platform.OS === "web" ? { "aria-level": 3 } : null) } as const;
