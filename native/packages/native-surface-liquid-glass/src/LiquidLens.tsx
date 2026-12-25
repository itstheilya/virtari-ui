import { useEffect, useState } from "react";
import { Platform, StyleSheet } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { GlassView } from "expo-glass-effect";
import type { GlassLens, GlassLensProps } from "@virtari-packages/native-tokens";
import { AndroidGlassView, androidGlass } from "./AndroidGlass";
import { BEHIND, LIQUID_OPTICS, hasSystemGlass } from "./LiquidMaterial";

/** Seconds the system takes to make the drop and to let it go. */
const MATERIALIZE = 0.2;

/**
 * The system's clear glass. Its opacity is never touched: glass under an opacity below 1 is not drawn.
 * It is mounted when the lift begins, made with the system's own animation, unmade the same way and
 * taken out again. That is two renders a lift and none per frame.
 * The shape at rest fades sooner than the system makes its glass, so the drawn drop stands in until then:
 * the selection is never gone between the two.
 */
function SystemLens(props: GlassLensProps) {
  const { lift, dark, radius, style } = props;
  const glass = useSharedValue(0);
  const [up, setUp] = useState(false), [mounted, setMounted] = useState(false), [made, setMade] = useState(false);
  useAnimatedReaction(() => lift.value > 0.02, (now, before) => { if (now !== before) scheduleOnRN(setUp, now); });
  useEffect(() => {
    if (up) {
      setMounted(true);
      // The effect is animated in only on a view that is already there.
      const frame = requestAnimationFrame(() => setMade(true));
      return () => cancelAnimationFrame(frame);
    }
    setMade(false);
    const timer = setTimeout(() => setMounted(false), MATERIALIZE * 1000);
    return () => clearTimeout(timer);
  }, [up]);
  useEffect(() => { glass.value = withTiming(made ? 1 : 0, { duration: MATERIALIZE * 1000 }); }, [glass, made]);
  return (
    <>
    <DrawnLens {...props} glass={glass} />
    {mounted ? <GlassView
      {...BEHIND}
      glassEffectStyle={{ style: made ? "clear" : "none", animate: true, animationDuration: MATERIALIZE }}
      colorScheme={dark ? "dark" : "light"}
      isInteractive
      style={[style, { borderRadius: radius }, styles.open]}
    /> : null}
    </>
  );
}

/**
 * A drop without a bend: a lit rim, a red and a blue edge for the split of colours, a glow inside the
 * rim and a soft shadow. Nothing is laid over the middle, so the labels under it keep their contrast.
 */
function DrawnLens({ lift, dark, radius, style, glass }: GlassLensProps & { glass?: SharedValue<number> }) {
  const shown = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, lift.value)) * (1 - (glass ? glass.value : 0)) }));
  return <Animated.View {...BEHIND} style={[style, { borderRadius: radius, boxShadow: drop(dark) }, shown]} />;
}

function drop(dark: boolean) {
  const light = LIQUID_OPTICS.rim[dark ? "dark" : "light"], white = (share: number) => `rgba(255, 255, 255, ${Number((light * share).toFixed(3))})`;
  return [
    `inset 1px 1px 0.5px -0.5px ${white(1)}`,
    `inset -1px -1px 0.5px -0.5px ${white(0.6)}`,
    "inset 2px 0px 1px -1px rgba(255, 72, 72, 0.2)",
    "inset -2px 0px 1px -1px rgba(72, 128, 255, 0.2)",
    `inset 0px 0px 6px 0px ${white(0.3)}`,
    `0px 7px 12px 0px rgba(0, 0, 0, ${dark ? 0.3 : 0.12})`,
  ].join(", ");
}

/**
 * The drop of clear glass a selection becomes while it is held or travels. Above the labels, no
 * touches, nothing at rest. iOS 26 and the Android lens bend what is under it; elsewhere it is drawn.
 */
export const LiquidLens: GlassLens = function LiquidLens(props: GlassLensProps) {
  if (hasSystemGlass) return <SystemLens {...props} />;
  if (Platform.OS === "android" && androidGlass === "lens") return <AndroidGlassView piece="lens" dark={props.dark} radius={props.radius} tint="transparent" lift={props.lift} zoom={props.zoom} style={props.style} />;
  return <DrawnLens {...props} />;
};

const styles = StyleSheet.create({ open: { overflow: "visible" } });
