import { useId } from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

export type PhysicalEdge = "left" | "right" | "top" | "bottom";

/** Fades content into the background at one edge. `amount` is 0 where there is nothing more to see. */
export function EdgeFade({ edge, size, color, amount }: { edge: PhysicalEdge; size: number; color: string; amount: SharedValue<number> | 1 }) {
  const id = useId().replace(/[^\w]/g, "");
  const across = edge === "left" || edge === "right";
  const shown = useAnimatedStyle(() => ({ opacity: amount === 1 ? 1 : amount.value }));
  const box: ViewStyle = across ? { top: 0, bottom: 0, width: size, [edge]: 0 } : { left: 0, right: 0, height: size, [edge]: 0 };
  return (
    <Animated.View pointerEvents="none" style={[styles.fade, box, shown]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1={edge === "right" ? 1 : 0} y1={edge === "bottom" ? 1 : 0} x2={edge === "left" ? 1 : 0} y2={edge === "top" ? 1 : 0}>
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fade: { position: "absolute" } });
