import { useEffect, type ReactNode } from "react";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { innerRadius, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable, usePresence } from "@virtari-packages/native-primitives";
import { springTo } from "@virtari-packages/native-utils";
import { ACTION_MOTION, INPUT_SIZES, inputIconSize } from "./Input.tokens";
import { useShell } from "./InputShell";

export interface InputActionProps {
  label: string;
  icon: IconComponent;
  onPress: () => void;
  /** Leaves, and takes no room, while false. */
  visible?: boolean;
  testID?: string;
}

/** A small button at the end of the frame: clear, or show and hide. It buds in and its icon lands when it changes. */
export function InputAction({ label, icon, onPress, visible = true, testID }: InputActionProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const shell = useShell();
  const size = shell?.state.size ?? "md";
  const metrics = INPUT_SIZES[size];
  const { mounted, progress, opacity } = usePresence(visible, { spring: "bud", exit: ACTION_MOTION.exit });
  const land = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    land.value = ACTION_MOTION.swapFrom;
    land.value = springTo(1, "press");
  // The first icon is simply there; only a change lands.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icon]);
  const bud = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: ACTION_MOTION.from + (1 - ACTION_MOTION.from) * progress.value }],
  }));
  const swap = useAnimatedStyle(() => ({ transform: [{ scale: land.value }] }));
  if (!mounted) return null;
  const inset = theme.space[metrics.inset];
  return (
    <Animated.View style={[{ alignSelf: "center", marginStart: metrics.iconGap - inset, marginEnd: theme.space[1] }, bud]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={!visible || shell?.state.disabled}
        onPress={onPress}
        scale="icon"
        light
        radius={innerRadius(theme.radius.input, theme.space[1])}
        style={(state) => ({
          width: metrics.action, height: metrics.action, alignItems: "center", justifyContent: "center",
          backgroundColor: state.pressed || state.hovered ? theme.color.surfaceHover : "transparent",
        })}
      >
        <Animated.View style={swap}><Icon icon={icon} size={Math.min(inputIconSize(theme, size), metrics.action - 4)} stroke={1.75} /></Animated.View>
      </Pressable>
    </Animated.View>
  );
}

/** Tracks the text of an input that may be controlled or not, for a counter, a clear button or a meter. */
export type TextTracker = { text: string; change(next: string): void };
export function trackedText(value: string | undefined, own: string, setOwn: (next: string) => void, onChangeText: ((next: string) => void) | undefined): TextTracker {
  return {
    text: value ?? own,
    change(next) {
      if (value === undefined) setOwn(next);
      onChangeText?.(next);
    },
  };
}

export const defaultCounterFormatter = (current: number, maxLength?: number): ReactNode => (maxLength !== undefined ? `${current}/${maxLength}` : current);
