import { useEffect } from "react";
import { StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay } from "react-native-reanimated";
import { directionProps } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { ROLL } from "./NumberInput.tokens";

export interface Roll {
  from: string;
  to: string;
  direction: 1 | -1;
  id: number;
}

/** Rolls the digits that changed. It is a picture over the input, which stays the one real value. */
export function DigitRoll({ roll, textStyle, style }: { roll: Roll; textStyle: TextStyle; style: ViewStyle }) {
  const { from, to, direction } = roll;
  let turn = 0;
  return (
    <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" {...directionProps("ltr")} style={[StyleSheet.absoluteFill, styles.row, { direction: "ltr" }, style]}>
      {Array.from(to, (char, index) => {
        // Compared from the last digit, so 99 to 100 rolls in place.
        const old = from[index + from.length - to.length] ?? "";
        return old === char
          ? <Text key={index} style={textStyle}>{char}</Text>
          : <Digit key={`${index}-${roll.id}`} char={char} old={old} direction={direction} turn={Math.min(turn++, 2)} textStyle={textStyle} />;
      })}
    </View>
  );
}

function Digit({ char, old, direction, turn, textStyle }: { char: string; old: string; direction: 1 | -1; turn: number; textStyle: TextStyle }) {
  const travel = ROLL.travel * (textStyle.fontSize ?? 14) * direction;
  const move = useSharedValue(0), show = useSharedValue(0), leave = useSharedValue(0);
  useEffect(() => {
    const wait = turn * ROLL.stagger;
    leave.value = withDelay(wait, fadeTo(1, 155, "in"));
    move.value = withDelay(wait + 50, springTo(1, "press"));
    show.value = withDelay(wait + 50, fadeTo(1, 150, "out"));
  }, [turn, move, show, leave]);
  const landing = useAnimatedStyle(() => ({
    opacity: show.value,
    transform: [{ translateY: (1 - move.value) * travel }, { scale: ROLL.scale + (1 - ROLL.scale) * move.value }],
  }));
  const leaving = useAnimatedStyle(() => ({
    opacity: 1 - leave.value,
    transform: [{ translateY: -leave.value * travel }, { scale: 1 - (1 - ROLL.scale) * leave.value }],
  }));
  return (
    <View>
      <Animated.Text style={[textStyle, landing]}>{char}</Animated.Text>
      {old ? <Animated.Text style={[textStyle, styles.old, leaving]}>{old}</Animated.Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  old: { position: "absolute", top: 0, left: 0, right: 0, textAlign: "center" },
});
