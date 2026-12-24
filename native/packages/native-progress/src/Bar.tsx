import { useId, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useDirection, useReducedMotion } from "@virtari-packages/native-core";
import { fadeTo, withAlpha } from "@virtari-packages/native-utils";
import { STRIPE, TIMES, TRAVELLER, type ProgressVariant } from "./Progress.tokens";
import { useLoop } from "./useLoop";

interface BarProps { part: number | null; height: number; variant: ProgressVariant; paint: { fill: string; end: string; track: string } }

/** A full-length bar that slides in under a clipped track, so a new value costs no layout. */
export function Bar({ part, height, variant, paint }: BarProps) {
  const reduced = useReducedMotion();
  const forward = useDirection() === "rtl" ? -1 : 1;
  const [width, setWidth] = useState(0);
  const length = useSharedValue(0);
  const known = part !== null;
  const shown = useDerivedValue(() => fadeTo(part ?? 0, reduced ? 0 : TIMES.value, "fluid"));
  const travel = useLoop(!known && !reduced, TIMES.travel, { eased: true });
  const breath = useLoop(!known && reduced, TIMES.breath, { swing: true });
  const move = useAnimatedStyle(() => {
    const track = length.value;
    if (known) return { width: "100%", opacity: 1, transform: [{ translateX: track ? forward * (shown.value - 1) * track : -forward * 9999 }] };
    if (reduced) return { width: "100%", opacity: 0.35 + 0.45 * breath.value, transform: [{ translateX: 0 }] };
    return { width: `${TRAVELLER * 100}%`, opacity: track ? 1 : 0, transform: [{ translateX: forward * track * (-1.1 * TRAVELLER + travel.value * (1 + 1.2 * TRAVELLER)) }] };
  });
  return (
    <View
      onLayout={(event) => { length.value = event.nativeEvent.layout.width; setWidth(event.nativeEvent.layout.width); }}
      style={{ height, borderRadius: height / 2, backgroundColor: paint.track, overflow: "hidden" }}
    >
      <Animated.View style={[styles.fill, { borderRadius: height / 2, backgroundColor: variant === "gradient" ? "transparent" : paint.fill }, move]}>
        {variant === "gradient" ? <Gradient paint={paint} forward={forward} /> : null}
        {variant === "striped" && width ? <Stripes width={width} height={height} forward={forward} moving={!reduced && part !== 1} /> : null}
      </Animated.View>
    </View>
  );
}

function Gradient({ paint, forward }: { paint: BarProps["paint"]; forward: number }) {
  const id = useId().replace(/[^\w]/g, "");
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1={forward === 1 ? "0" : "1"} y1="0" x2={forward === 1 ? "1" : "0"} y2="0">
          <Stop offset="0" stopColor={paint.fill} stopOpacity={0.35} />
          <Stop offset="0.6" stopColor={paint.fill} stopOpacity={1} />
          <Stop offset="1" stopColor={paint.end} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function Stripes({ width, height, forward, moving }: { width: number; height: number; forward: number; moving: boolean }) {
  const clock = useLoop(moving, TIMES.stripes);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: forward * clock.value * STRIPE }] }));
  const half = STRIPE / 2;
  let d = "";
  for (let x = -height - STRIPE; x < width + STRIPE * 2; x += STRIPE) d += `M${x} ${height} l${height} ${-height} h${half} l${-height} ${height} z `;
  return (
    <Animated.View style={[styles.stripes, { left: -STRIPE }, slide]}>
      <Svg width={width + STRIPE * 2} height={height}><Path d={d} fill={withAlpha("#ffffff", 0.22)} /></Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { position: "absolute", top: 0, bottom: 0, start: 0, overflow: "hidden" },
  stripes: { position: "absolute", top: 0 },
});
