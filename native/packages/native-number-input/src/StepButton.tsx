import { useEffect, useRef } from "react";
import type { ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { springTo, useEvent } from "@virtari-packages/native-utils";
import { HOLD } from "./NumberInput.tokens";

export interface StepButtonProps {
  direction: 1 | -1;
  label: string;
  disabled: boolean;
  width: number;
  iconSize: number;
  /** Outer corners, so the pressed fill follows the field. */
  corners: ViewStyle;
  divider: "start" | "end";
  /** Returns false when there is nowhere left to go. */
  onStep: (direction: 1 | -1, held: boolean) => boolean;
  onRelease: () => void;
}

export function StepButton({ direction, label, disabled, width, iconSize, corners, divider, onStep, onRelease }: StepButtonProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const give = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeated = useRef(false);
  const step = useEvent(onStep);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  // A button that turns disabled under the finger never reports the release.
  useEffect(() => {
    if (!disabled) return;
    stop();
    give.value = springTo(0, "press", reduced);
  }, [disabled, give, reduced]);

  const hold = (count: number) => {
    timer.current = setTimeout(() => {
      repeated.current = true;
      if (step(direction, true)) hold(count + 1);
    }, count === 0 ? HOLD.wait : count < HOLD.slowSteps ? HOLD.slow : HOLD.fast);
  };

  const nudge = useAnimatedStyle(() => ({ transform: [{ translateY: -direction * 2 * give.value }, { scale: 1 - 0.14 * give.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      ringInset
      radius={theme.radius.input}
      onPressIn={() => {
        repeated.current = false;
        give.value = springTo(1, "drag", reduced);
        hold(0);
      }}
      onPressOut={() => {
        stop();
        give.value = springTo(0, "press", reduced);
        if (repeated.current) onRelease();
      }}
      onPress={() => {
        if (repeated.current) return;
        step(direction, false);
        onRelease();
      }}
      style={({ pressed, hovered }) => [
        { width, alignSelf: "stretch", alignItems: "center", justifyContent: "center", backgroundColor: pressed ? theme.color.primaryBg : hovered ? theme.color.hover : "transparent" },
        divider === "start" ? { borderStartWidth: 1, borderStartColor: theme.color.borderMuted } : { borderEndWidth: 1, borderEndColor: theme.color.borderMuted },
        { borderRadius: 0 },
        corners,
      ]}
    >
      {({ pressed }) => (
        <Animated.View style={nudge}>
          <Icon icon={direction > 0 ? IconPlus : IconMinus} size={iconSize} color={disabled ? "disabled" : pressed ? "primary" : "muted"} stroke={2} />
        </Animated.View>
      )}
    </Pressable>
  );
}
