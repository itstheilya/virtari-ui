import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type Ref } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from "react-native-reanimated";
import { fadeTo, springTo, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { useReducedMotion } from "@virtari-packages/native-core";
import { LIQUID_PRESS, pressPose, type PressMotion } from "./usePressMotion";

/** The press light, with the web's timing: it blooms where the finger landed, holds, then spreads as it fades. */
export const PRESS_LIGHT = {
  in: 120,
  out: 320,
  /** How strong it is at its heart, and what is left of that while it is held. */
  peak: 0.24,
  hold: 0.7,
  /** It comes in from `from` of its size and leaves at `to`. Without motion it stays at `still`. */
  from: 0.25,
  to: 1.9,
  still: 1.25,
  /** As wide as the control, between these. */
  min: 72,
  max: 240,
} as const;

export interface PressLightValues {
  glow: SharedValue<number>;
  spread: SharedValue<number>;
  /** Where the light is, from the control's middle. */
  spot: SharedValue<{ x: number; y: number }>;
  show(x: number, y: number): void;
  hide(wait?: number): void;
}

/** Three shared values, written on press and release. Nothing is mounted for them until the first press. */
export function usePressLight(reduced: boolean): PressLightValues {
  const glow = useSharedValue(0);
  const spread = useSharedValue<number>(PRESS_LIGHT.still);
  const spot = useSharedValue({ x: 0, y: 0 });
  return useMemo(() => ({
    glow, spread, spot,
    show(x, y) {
      spot.value = { x, y };
      if (reduced) {
        spread.value = PRESS_LIGHT.still;
        glow.value = fadeTo(1, PRESS_LIGHT.in / 2, "swift", true);
        return;
      }
      spread.value = withSequence(withTiming(PRESS_LIGHT.from, { duration: 0 }), springTo(1, "quick"));
      glow.value = withSequence(fadeTo(1, PRESS_LIGHT.in / 2), withDelay(PRESS_LIGHT.in / 2, fadeTo(PRESS_LIGHT.hold, PRESS_LIGHT.in * 2, "out")));
    },
    hide(wait = 0) {
      glow.value = withDelay(wait + (reduced ? 0 : 40), fadeTo(0, PRESS_LIGHT.out, "out", reduced));
      if (!reduced) spread.value = withDelay(wait, fadeTo(PRESS_LIGHT.to, PRESS_LIGHT.out * 1.4, "out"));
    },
  }), [glow, spread, spot, reduced]);
}

export interface PressLightProps {
  light: PressLightValues;
  color: string;
  radius: number;
  /** The control's width, which the light is as wide as. */
  width: number;
}

/**
 * One round view with a gradient, moved and faded on the UI thread. It is clipped here, not on the
 * control, so badges and focus rings stay whole.
 */
export function PressLight({ light, color, radius, width }: PressLightProps) {
  const size = Math.min(PRESS_LIGHT.max, Math.max(PRESS_LIGHT.min, width));
  const { glow, spread, spot } = light;
  const lit = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: spot.value.x }, { translateY: spot.value.y }, { scale: spread.value }],
  }));
  // Even at its heart, then a long soft edge: a lit zone, not a dot.
  const image = `radial-gradient(closest-side, ${withAlpha(color, PRESS_LIGHT.peak)} 30%, ${withAlpha(color, 0)})`;
  return (
    <View pointerEvents="none" style={[styles.clip, { borderRadius: radius }]}>
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundImage: image } as ViewStyle, lit]} />
    </View>
  );
}

const PressContentContext = createContext<PressMotion["shape"] | null>(null);
export const PressContentProvider = PressContentContext.Provider;

/** A label that changes comes in softly: it fades in over `fade` ms and rises `rise` points. */
export const PRESS_SWAP = { fade: 300, rise: 4 } as const;

export interface PressContentProps {
  /** When this value changes, the content comes in again out of a soft fade. Nothing plays for the first one. */
  swap?: unknown;
  /** Keeps its room and shows nothing, as under a spinner. */
  hidden?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/**
 * The content of a control whose body stretches. It takes a quarter of what the body grows or
 * stretches, so letters and icons keep their shape. Outside such a control it is a plain view.
 */
export function PressContent({ swap, hidden = false, style, children, ref }: PressContentProps) {
  const shape = useContext(PressContentContext);
  const reduced = useReducedMotion();
  // Blur is not drawn on iOS, so the new content arrives by opacity and a short rise on every system.
  const arrived = useSharedValue(1);
  const last = useRef(swap);
  useEffect(() => {
    if (Object.is(last.current, swap)) return;
    last.current = swap;
    arrived.value = 0;
    arrived.value = fadeTo(1, PRESS_SWAP.fade, "out", reduced);
  }, [swap, reduced, arrived]);
  const even = useAnimatedStyle(() => {
    const rise = reduced ? 0 : (1 - arrived.value) * PRESS_SWAP.rise;
    if (!shape) return { opacity: hidden ? 0 : arrived.value, transform: [{ translateY: rise }] };
    const k = shape.size.value;
    const { sx, sy } = pressPose(k, shape.gx.value, shape.gy.value, shape.tx.value, shape.ty.value, shape.box.value.w, shape.box.value.h);
    return {
      opacity: hidden ? 0 : arrived.value,
      transform: [{ translateY: rise }, { scaleX: (k + (sx - k) * LIQUID_PRESS.contentShare) / sx }, { scaleY: (k + (sy - k) * LIQUID_PRESS.contentShare) / sy }],
    };
  });
  return <Animated.View ref={ref} style={[style, even]}>{children}</Animated.View>;
}

const styles = {
  clip: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, overflow: "hidden", alignItems: "center", justifyContent: "center" },
} as const;
