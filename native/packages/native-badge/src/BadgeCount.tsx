import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { BaseText, useReducedMotion } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { COUNT_TRAVEL } from "./Badge.tokens";

export const COUNT = /^\p{Nd}[\p{Nd}.,٬٫]*\+?$/u;

/** A number that rolls to its next value: up when it grows, down when it shrinks. */
export function BadgeCount({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState({ text, from: null as string | null, up: true, turn: 0 });
  if (text !== shown.text) {
    // Same script, so longer, or later in code point order, is larger.
    const up = (text.length - shown.text.length || (text > shown.text ? 1 : -1)) > 0;
    setShown({ text, from: shown.text, up, turn: shown.turn + 1 });
  }
  if (shown.from === null || reduced) return <BaseText>{text}</BaseText>;
  return <Roll key={shown.turn} text={text} from={shown.from} up={shown.up} />;
}

function Roll({ text, from, up }: { text: string; from: string; up: boolean }) {
  const move = useSharedValue(0);
  const fade = useSharedValue(0);
  const line = useSharedValue(0);
  useEffect(() => {
    move.value = springTo(1, "slide");
    fade.value = fadeTo(1, "normal");
  }, [move, fade]);
  const sign = up ? 1 : -1;
  const arriving = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ translateY: sign * (1 - move.value) * line.value * COUNT_TRAVEL }] }));
  const leaving = useAnimatedStyle(() => ({ opacity: 1 - fade.value, transform: [{ translateY: -sign * move.value * line.value * COUNT_TRAVEL }] }));
  return (
    <View onLayout={(event) => { line.value = event.nativeEvent.layout.height; }}>
      <Animated.View style={arriving}><BaseText style={styles.text}>{text}</BaseText></Animated.View>
      <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none" style={[styles.leaving, leaving]}>
        <BaseText style={styles.text}>{from}</BaseText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: "center" },
  // Wider than the badge label, because the old number may have more digits.
  leaving: { position: "absolute", top: 0, start: -24, end: -24 },
});
