import { useEffect, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotion } from "@virtari-packages/native-core";
import { fadeTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { SWAP } from "./Skeleton.tokens";

export interface SkeletonSwapProps extends Omit<ViewProps, "ref"> {
  /** While true the placeholder shows. When it turns false the content fades in under it. */
  loading: boolean;
  /** Skeletons laid out like the content they stand for. */
  placeholder: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Crossfades from a skeleton layout to the content that replaces it. Both are there at once, so nothing goes blank. */
export function SkeletonSwap({ loading, placeholder, children, accessibilityState, ref, ...props }: SkeletonSwapProps) {
  const [was, setWas] = useState(loading);
  const [leaving, setLeaving] = useState(false);
  const [swapped, setSwapped] = useState(false);
  if (was !== loading) {
    setWas(loading);
    setLeaving(!loading);
    setSwapped(!loading);
  }
  return (
    <View {...props} ref={ref} accessibilityState={{ ...accessibilityState, busy: loading }} aria-busy={loading}>
      {loading ? null : <Arriving animate={swapped}>{children}</Arriving>}
      {loading || leaving ? <Placeholder leaving={leaving} onGone={() => setLeaving(false)}>{placeholder}</Placeholder> : null}
    </View>
  );
}

function Arriving({ animate, children }: { animate: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const shown = useSharedValue(animate ? 0 : 1);
  useEffect(() => { shown.value = fadeTo(1, SWAP.arrive, "fluid", reduced); }, [shown, reduced]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  return <Animated.View style={fade}>{children}</Animated.View>;
}

function Placeholder({ leaving, onGone, children }: { leaving: boolean; onGone: () => void; children: ReactNode }) {
  const reduced = useReducedMotion();
  const shown = useSharedValue(1);
  const gone = useEvent(onGone);
  useEffect(() => {
    if (!leaving) { shown.value = 1; return; }
    shown.value = fadeTo(0, SWAP.leave, "out", reduced, (finished) => {
      "worklet";
      if (finished) scheduleOnRN(gone);
    });
  }, [leaving, reduced, shown, gone]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  return (
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      pointerEvents="none"
      style={[leaving ? styles.leaving : null, fade]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ leaving: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, overflow: "hidden" } });
