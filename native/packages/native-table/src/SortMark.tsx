import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconArrowUp from "@tabler/icons-react-native/IconArrowUp";
import IconArrowsSort from "@tabler/icons-react-native/IconArrowsSort";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { springTo } from "@virtari-packages/native-utils";

/** Double arrow while unsorted. One arrow that turns over between ascending and descending. */
export function SortMark({ direction, color, size }: { direction: "ascending" | "descending" | "none"; color: string; size: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const turn = useSharedValue(direction === "descending" ? 180 : 0);
  useEffect(() => {
    if (direction !== "none") turn.value = springTo(direction === "descending" ? 180 : 0, "settle", reduced);
  }, [direction, reduced, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      {direction === "none"
        ? <IconArrowsSort size={size} color={theme.color.iconMuted} strokeWidth={1.75} />
        : <Animated.View style={style}><IconArrowUp size={size} color={color} strokeWidth={2.25} /></Animated.View>}
    </View>
  );
}
