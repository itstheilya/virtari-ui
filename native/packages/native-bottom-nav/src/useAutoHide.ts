import { useCallback, useRef, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { useReducedMotion } from "@virtari-packages/native-core";

const THRESHOLD = 8;
const NEAR_TOP = 16;

/**
 * Hides a bar while the page scrolls down and brings it back on the way up.
 * Give `onScroll` to the page's scroll view (with `scrollEventThrottle={16}`) and `hidden` to `BottomNav`.
 * With reduced motion the bar stays put.
 */
export function useAutoHide(enabled = true) {
  const reduced = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y, delta = y - last.current;
    if (y <= NEAR_TOP) setHidden(false);
    else if (delta > THRESHOLD) setHidden(true);
    else if (delta < -THRESHOLD) setHidden(false);
    else return;
    last.current = y;
  }, []);
  return { hidden: enabled && !reduced && hidden, onScroll };
}
