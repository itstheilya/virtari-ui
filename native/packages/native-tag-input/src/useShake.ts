import { useCallback, useEffect, useRef } from "react";
import { ReduceMotion, Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";

const STEPS = [-2, 2, -2, 2, 0];
const TIMING = { duration: 40, easing: Easing.bezier(0.42, 0, 1, 1), reduceMotion: ReduceMotion.Never };

/** Shakes once when `failed` turns true, or on demand. A field that mounts failed stays still. */
export function useShake(failed: boolean) {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const was = useRef(failed);
  const shake = useCallback(() => {
    if (!reduced) x.value = withSequence(...STEPS.map((to) => withTiming(to, TIMING)));
  }, [reduced, x]);
  useEffect(() => {
    if (failed && !was.current) shake();
    was.current = failed;
  }, [failed, shake]);
  return { shake, style: useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] })) };
}
