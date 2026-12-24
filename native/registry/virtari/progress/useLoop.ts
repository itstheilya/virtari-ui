import { useEffect } from "react";
import { Easing, ReduceMotion, cancelAnimation, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

/** Runs from 0 to 1 again and again while active. `swing` goes back the way it came. */
export function useLoop(active: boolean, duration: number, { swing = false, eased = swing }: { swing?: boolean; eased?: boolean } = {}) {
  const clock = useSharedValue(0);
  useEffect(() => {
    clock.value = 0;
    if (!active) return;
    clock.value = withRepeat(
      withTiming(1, { duration: swing ? duration / 2 : duration, easing: eased ? Easing.inOut(Easing.ease) : Easing.linear, reduceMotion: ReduceMotion.Never }),
      -1, swing, undefined, ReduceMotion.Never,
    );
    return () => cancelAnimation(clock);
  }, [active, duration, swing, eased, clock]);
  return clock;
}
