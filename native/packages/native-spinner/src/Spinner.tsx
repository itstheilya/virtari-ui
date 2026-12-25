import { useEffect, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useContentStyle, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { BREATH, PERIODS, SPINNER_SIZES, spinnerPaint, type SpinnerColor, type SpinnerSize, type SpinnerSpeed, type SpinnerVariant } from "./Spinner.tokens";

export interface SpinnerProps extends Omit<ViewProps, "ref" | "children"> {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  /** `current` takes the color of the control it sits in. */
  color?: SpinnerColor;
  speed?: SpinnerSpeed;
  /** Read by a screen reader, in the app's language. Pass "" when the words next to it say the same. */
  label?: string;
  ref?: Ref<ViewRef>;
}

interface ShapeProps { clock: SharedValue<number>; still: boolean; ink: string; track: string; size: SpinnerSize }

/** Work of unknown length. Use `Progress` when you know how much is done. */
export function Spinner({ variant = "ring", size = "md", color = "primary", speed = "normal", label = "Loading", style, ref, ...props }: SpinnerProps) {
  const theme = useTheme();
  const still = useReducedMotion();
  const paint = spinnerPaint(theme, color, useContentStyle().color);
  const clock = useSharedValue(0);
  const period = PERIODS[variant][speed];
  useEffect(() => {
    clock.value = 0;
    clock.value = still
      ? withRepeat(withTiming(1, { duration: BREATH.period / 2, easing: Easing.inOut(Easing.ease), reduceMotion: ReduceMotion.Never }), -1, true, undefined, ReduceMotion.Never)
      : withRepeat(withTiming(1, { duration: period, easing: Easing.linear, reduceMotion: ReduceMotion.Never }), -1, false, undefined, ReduceMotion.Never);
    return () => cancelAnimation(clock);
  }, [clock, still, period]);
  const breathe = useAnimatedStyle(() => ({ opacity: still ? 1 - (1 - BREATH.low) * clock.value : 1 }));
  const Shape = SHAPES[variant];
  const named = label !== "";
  // Android and the web speak the live region. iOS has none, so it is told that work began.
  useEffect(() => {
    if (label && Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(label, { queue: true });
  }, [label]);
  return (
    <View
      accessible={named}
      accessibilityRole={named ? "progressbar" : undefined}
      accessibilityLabel={named ? label : undefined}
      accessibilityState={named ? { busy: true } : undefined}
      accessibilityLiveRegion={named ? "polite" : undefined}
      aria-hidden={named ? undefined : true}
      importantForAccessibility={named ? "yes" : "no-hide-descendants"}
      {...props}
      ref={ref}
      style={[styles.root, style]}
    >
      <Animated.View style={breathe}>
        <Shape clock={clock} still={still} size={size} {...paint} />
      </Animated.View>
    </View>
  );
}

function Turning({ clock, still, side, children }: { clock: SharedValue<number>; still: boolean; side: number; children: ReactNode }) {
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: still ? "0deg" : `${clock.value * 360}deg` }] }));
  return <Animated.View style={[{ width: side, height: side }, turn]}><Svg width={side} height={side}>{children}</Svg></Animated.View>;
}

function Ring({ ink, track, size, ...motion }: ShapeProps) {
  const { side, stroke } = SPINNER_SIZES[size];
  const r = (side - stroke) / 2, length = 2 * Math.PI * r;
  return (
    <Turning {...motion} side={side}>
      <Circle cx={side / 2} cy={side / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <Circle cx={side / 2} cy={side / 2} r={r} stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${length * 0.28} ${length}`} />
    </Turning>
  );
}

/** A comet: an arc that fades out behind its head. */
const STEPS = 24, SWEEP = 300;
function Segments({ ink, size, ...motion }: ShapeProps) {
  const { side, stroke } = SPINNER_SIZES[size];
  const c = side / 2, r = (side - stroke) / 2;
  const at = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    return `${(c + r * Math.sin(a)).toFixed(3)} ${(c - r * Math.cos(a)).toFixed(3)}`;
  };
  return (
    <Turning {...motion} side={side}>
      {Array.from({ length: STEPS }, (_, i) => {
        const last = i === STEPS - 1, step = SWEEP / STEPS;
        return <Path key={i} d={`M ${at(i * step)} A ${r} ${r} 0 0 1 ${at((i + 1) * step)}`} stroke={ink} strokeWidth={stroke} strokeOpacity={((i + 1) / STEPS) ** 1.4} strokeLinecap={last ? "round" : "butt"} fill="none" />;
      })}
    </Turning>
  );
}

function Orbit({ ink, track, size, ...motion }: ShapeProps) {
  const { side, stroke } = SPINNER_SIZES[size];
  const dot = stroke * 1.4, r = side / 2 - dot;
  return (
    <Turning {...motion} side={side}>
      <Circle cx={side / 2} cy={side / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <Circle cx={side / 2} cy={dot} r={dot} fill={ink} />
    </Turning>
  );
}

/** One swell in the first `part` of the round, then rest. */
function swell(clock: number, delay: number, part: number) {
  "worklet";
  const phase = (((clock - delay) % 1) + 1) % 1;
  return phase < part ? Math.sin((Math.PI * phase) / part) ** 2 : 0;
}

function Dot({ clock, still, ink, size, index }: ShapeProps & { index: number }) {
  const { dot } = SPINNER_SIZES[size];
  const move = useAnimatedStyle(() => {
    const now = still ? 1 : swell(clock.value, index * 0.12, 0.8);
    return { opacity: 0.35 + 0.65 * now, transform: [{ scale: 0.5 + 0.5 * now }] };
  });
  return <Animated.View style={[{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: ink }, move]} />;
}
function Dots(props: ShapeProps) {
  const { side, dot } = SPINNER_SIZES[props.size];
  return <View style={[styles.row, { height: side, gap: dot * 0.6 }]}>{[0, 1, 2].map((index) => <Dot key={index} {...props} index={index} />)}</View>;
}

function Bar({ clock, still, ink, size, index }: ShapeProps & { index: number }) {
  const { side, bar } = SPINNER_SIZES[size];
  const move = useAnimatedStyle(() => ({ height: side * (still ? (index % 2 ? 1 : 0.6) : 0.4 + 0.6 * swell(clock.value, index * 0.09, 0.4)) }));
  return <Animated.View style={[{ width: bar, borderRadius: bar / 2, backgroundColor: ink }, move]} />;
}
function Bars(props: ShapeProps) {
  const { side, bar } = SPINNER_SIZES[props.size];
  return <View style={[styles.row, { height: side, gap: bar * 0.85 }]}>{[0, 1, 2, 3].map((index) => <Bar key={index} {...props} index={index} />)}</View>;
}

function Wave({ clock, still, ink, size, index }: ShapeProps & { index: number }) {
  const { side, stroke } = SPINNER_SIZES[size];
  const move = useAnimatedStyle(() => {
    if (still) return { opacity: index ? 0.6 : 1, transform: [{ scale: index ? 1 : 0.5 }] };
    const phase = (clock.value + index * 0.5) % 1;
    return { opacity: 0.9 * (1 - phase), transform: [{ scale: 1 - (1 - phase) ** 2 }] };
  });
  return <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: side / 2, borderWidth: stroke, borderColor: ink }, move]} />;
}
function Ripple(props: ShapeProps) {
  const { side } = SPINNER_SIZES[props.size];
  return <View style={{ width: side, height: side }}><Wave {...props} index={0} /><Wave {...props} index={1} /></View>;
}

const SHAPES = { ring: Ring, segments: Segments, dots: Dots, bars: Bars, ripple: Ripple, orbit: Orbit };

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  row: { flexDirection: "row", alignItems: "center" },
});
