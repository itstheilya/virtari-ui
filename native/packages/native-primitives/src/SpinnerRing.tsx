import { useEffect } from "react";
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { useReducedMotion } from "@virtari-packages/native-core";

/** The turning ring inside loading controls. Reduced motion slows it down instead of stopping it, so it still reads as busy. */
export function SpinnerRing({ size, color, strokeWidth = 2, track }: { size: number; color: string; strokeWidth?: number; track?: string }) {
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.value = 0;
    turn.value = withRepeat(withTiming(360, { duration: reduced ? 2400 : 700, easing: Easing.linear, reduceMotion: ReduceMotion.Never }), -1, false, undefined, ReduceMotion.Never);
    return () => cancelAnimation(turn);
  }, [reduced, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const r = (size - strokeWidth) / 2, length = 2 * Math.PI * r;
  return (
    <Animated.View pointerEvents="none" style={[{ width: size, height: size }, spin]}>
      <Svg width={size} height={size}>
        {track ? <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={strokeWidth} fill="none" /> : null}
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeDasharray={`${length * 0.7} ${length}`} />
      </Svg>
    </Animated.View>
  );
}
