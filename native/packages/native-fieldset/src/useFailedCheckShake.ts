import { useEffect, useRef } from "react";
import { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";
import { useFormScope } from "./formScope";
import { SHAKE } from "./Fieldset.tokens";

/**
 * Shakes a control once each time its value fails a check: when it becomes
 * invalid, and when its form is submitted again with the error still there.
 * A control that mounts invalid stays still. Returns the style to put on what should move.
 *
 * @param ready false while `invalid` is not known yet; the first known value is the starting point, not a failure
 */
export function useFailedCheckShake(invalid: boolean, ready = true) {
  const reduced = useReducedMotion();
  const attempt = useFormScope()?.attempt ?? 0;
  const x = useSharedValue(0);
  const last = useRef({ invalid, attempt, ready, playedAt: -Infinity });
  useEffect(() => {
    const { invalid: was, attempt: seen, ready: known, playedAt } = last.current;
    const failed = ready && known && invalid && (!was || attempt !== seen);
    last.current = { invalid, attempt, ready, playedAt };
    if (!failed || reduced || Date.now() - playedAt < SHAKE.duration) return;
    last.current.playedAt = Date.now();
    const step = { duration: SHAKE.duration / SHAKE.offsets.length, easing: Easing.in(Easing.quad), reduceMotion: ReduceMotion.Never };
    x.value = withSequence(...SHAKE.offsets.map((offset) => withTiming(offset, step)));
  }, [invalid, attempt, ready, reduced, x]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
}
