import { useId } from "react";
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { useReducedMotion } from "@virtari-packages/native-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { ARC, TIMES } from "./Progress.tokens";
import { useLoop } from "./useLoop";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface RingProps { part: number | null; side: number; stroke: number; gradient: boolean; paint: { fill: string; end: string; track: string } }

/** Fills clockwise from the top, in right-to-left too, like a clock. */
export function Ring({ part, side, stroke, gradient, paint }: RingProps) {
  const reduced = useReducedMotion();
  const id = useId().replace(/[^\w]/g, "");
  const c = side / 2, r = (side - stroke) / 2, length = 2 * Math.PI * r;
  const known = part !== null;
  const shown = useDerivedValue(() => fadeTo(part ?? 0, reduced ? 0 : TIMES.value, "fluid"));
  const turn = useLoop(!known && !reduced, TIMES.turn);
  const breath = useLoop(!known && reduced, TIMES.breath, { swing: true });
  const arc = useAnimatedProps(() => {
    const now = known ? shown.value : reduced ? 1 : ARC;
    // A round cap would show a dot at zero.
    return { strokeDashoffset: length * (1 - now), strokeOpacity: now > 0.001 ? 1 : 0 };
  });
  const spin = useAnimatedStyle(() => ({
    opacity: !known && reduced ? 0.35 + 0.45 * breath.value : 1,
    transform: [{ rotate: `${-90 + (known ? 0 : turn.value * 360)}deg` }],
  }));
  return (
    <>
      <Svg width={side} height={side} style={{ position: "absolute" }}>
        <Circle cx={c} cy={c} r={r} stroke={paint.track} strokeWidth={stroke} fill="none" />
      </Svg>
      <Animated.View style={[{ width: side, height: side }, spin]}>
        <Svg width={side} height={side}>
          {gradient ? (
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={paint.fill} stopOpacity={0.55} />
                <Stop offset="1" stopColor={paint.end} stopOpacity={1} />
              </LinearGradient>
            </Defs>
          ) : null}
          <AnimatedCircle
            cx={c} cy={c} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
            stroke={gradient ? `url(#${id})` : paint.fill}
            strokeDasharray={`${length} ${length}`}
            animatedProps={arc}
          />
        </Svg>
      </Animated.View>
    </>
  );
}
