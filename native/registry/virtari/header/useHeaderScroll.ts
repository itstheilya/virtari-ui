import { useMemo, useState } from "react";
import { useAnimatedScrollHandler, useSharedValue, type SharedValue } from "react-native-reanimated";

export interface HeaderScroll {
  /** How far the page is scrolled. */
  y: SharedValue<number>;
  /** For an animated scroller: `Animated.ScrollView` or `Animated.FlatList`. */
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  /** Height of the whole header at rest, status bar included. Pad the content by it. */
  height: number;
  /** All of the above, to spread on the scroller. It sets `contentContainerStyle`, so merge that yourself if you have one. */
  scrollProps: {
    onScroll: ReturnType<typeof useAnimatedScrollHandler>;
    scrollEventThrottle: number;
    scrollIndicatorInsets: { top: number };
    contentContainerStyle: { paddingTop: number };
  };
  /** @internal */
  setHeight: (height: number) => void;
}

/** Connects a scroller to the `Header` that floats above it. */
export function useHeaderScroll(): HeaderScroll {
  const y = useSharedValue(0);
  const [height, setHeight] = useState(0);
  const onScroll = useAnimatedScrollHandler((event) => { y.value = event.contentOffset.y; });
  return useMemo(() => ({
    y, onScroll, height, setHeight,
    scrollProps: { onScroll, scrollEventThrottle: 16, scrollIndicatorInsets: { top: height }, contentContainerStyle: { paddingTop: height } },
  }), [y, onScroll, height]);
}
