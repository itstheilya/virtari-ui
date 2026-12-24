import { useEffect, useRef } from "react";
import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import Animated, { ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { fieldFrameStyle, type FieldStatus } from "@virtari-packages/native-primitives";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { OTP_MOTION } from "./OtpInput.tokens";

export interface OtpCellProps {
  index: number;
  char: string;
  /** How many cells before this one were filled in the same change. */
  turn: number;
  size: number;
  active: boolean;
  status?: FieldStatus;
  disabled: boolean;
  readOnly: boolean;
  textStyle: TextStyle;
}

export function OtpCell({ index, char, turn, size, active, status, disabled, readOnly, textStyle }: OtpCellProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const land = useSharedValue(1), show = useSharedValue(1), hop = useSharedValue(0);
  const before = useRef(char);
  const passed = useRef(status === "success");

  useEffect(() => {
    if (char && char !== before.current && !reduced) {
      const wait = turn * OTP_MOTION.digitStagger;
      land.value = 0;
      show.value = 0;
      land.value = withDelay(wait, springTo(1, "press"));
      show.value = withDelay(wait, fadeTo(1, 140, "out"));
    }
    before.current = char;
  }, [char, turn, reduced, land, show]);

  useEffect(() => {
    const now = status === "success";
    if (now && !passed.current && !reduced) {
      hop.value = withDelay(index * OTP_MOTION.passStagger, withSequence(fadeTo(OTP_MOTION.passHop, OTP_MOTION.passRise, "inOut"), fadeTo(0, OTP_MOTION.passFall, "inOut")));
    }
    passed.current = now;
  }, [status, index, reduced, hop]);

  const travel = (textStyle.fontSize ?? 18) * 0.45;
  const cell = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }));
  const digit = useAnimatedStyle(() => ({ opacity: show.value, transform: [{ translateY: (1 - land.value) * travel }, { scale: 0.6 + 0.4 * land.value }] }));
  const frame: ViewStyle = fieldFrameStyle(theme, { focused: active, hovered: !!char, disabled, readOnly, status });

  return (
    <Animated.View style={[styles.cell, frame, { width: size, minHeight: size }, status === "success" && !disabled ? { backgroundColor: theme.color.successBg } : null, active ? styles.raised : null, cell]}>
      {char ? (
        <Animated.View style={digit}>
          <BaseText style={[textStyle, { color: disabled ? theme.color.textDisabled : theme.color.text }]}>{char}</BaseText>
        </Animated.View>
      ) : active ? <Caret height={(textStyle.fontSize ?? 18) * 1.1} color={theme.color.ring} still={reduced} /> : null}
    </Animated.View>
  );
}

/** Blinks a few times to be found, then rests. */
function Caret({ height, color, still }: { height: number; color: string; still: boolean }) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (still) return;
    const step = (to: number) => withDelay(OTP_MOTION.blink - 100, withTiming(to, { duration: 100, reduceMotion: ReduceMotion.Never }));
    opacity.value = withRepeat(withSequence(step(0), step(1)), OTP_MOTION.blinks, false, undefined, ReduceMotion.Never);
    return () => cancelAnimation(opacity);
  }, [still, opacity]);
  const blink = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width: 2, height, borderRadius: 1, backgroundColor: color }, blink]} />;
}

const styles = StyleSheet.create({
  cell: { flexShrink: 1, minWidth: 0, alignItems: "center", justifyContent: "center" },
  raised: { zIndex: 1 },
});
