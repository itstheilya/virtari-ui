import { useEffect, type Ref } from "react";
import type { DimensionValue, StyleProp, ViewProps, ViewStyle } from "react-native";
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { DEFAULT_HEIGHT, PULSE } from "./Skeleton.tokens";

export interface SkeletonProps extends Omit<ViewProps, "ref" | "children" | "style"> {
  /** Points or a percentage. Default: the full width. */
  width?: DimensionValue;
  height?: DimensionValue;
  /** For an avatar or a round button. Give it one size; the other follows. */
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** Holds the place of content that is loading. Hidden from readers: the region around it says that it is busy. */
export function Skeleton({ width, height, circle = false, style, ref, ...props }: SkeletonProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = 1;
    pulse.value = withRepeat(
      withTiming(reduced ? PULSE.reducedLow : PULSE.low, { duration: (reduced ? PULSE.reducedPeriod : PULSE.period) / 2, easing: Easing.inOut(Easing.ease), reduceMotion: ReduceMotion.Never }),
      -1, true, undefined, ReduceMotion.Never,
    );
    return () => cancelAnimation(pulse);
  }, [reduced, pulse]);
  const breathe = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      {...props}
      ref={ref}
      style={[
        circle
          ? { width: width ?? height, height: height ?? width, borderRadius: theme.radius.full }
          : { width: width ?? "100%", height: height ?? DEFAULT_HEIGHT, borderRadius: theme.radius.sm },
        { backgroundColor: theme.color.surfaceContainerHigh },
        style,
        breathe,
      ]}
    />
  );
}
