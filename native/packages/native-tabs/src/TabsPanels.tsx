import { Children, isValidElement, useEffect, useRef, type ReactElement, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";
import { springTo, type ViewRef } from "@virtari-packages/native-utils";
import { useTabs } from "./context";
import { PanelsContext, type TabsContentProps } from "./Tabs";
import { useContentSwipe } from "./useContentSwipe";

export type TabsPanelsMountStrategy = "all" | "adjacent";

export interface TabsPanelsProps {
  children: ReactNode;
  /** Drag the panels sideways to change tab. Default true. */
  swipeable?: boolean;
  /** Points a drag must cover to change tab. A quick flick also does. Default 50. */
  swipeThreshold?: number;
  /** `adjacent` mounts only the open panel and the ones beside it, for heavy panels. */
  mountStrategy?: TabsPanelsMountStrategy;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/**
 * Lays `TabsContent` children out as pages that slide with the selection and
 * follow a finger. The indicator in the list moves with the drag.
 */
export function TabsPanels({ children, swipeable = true, swipeThreshold = 50, mountStrategy = "all", style, ref }: TabsPanelsProps) {
  const tabs = useTabs();
  const reduced = useReducedMotion();
  const slides = Children.toArray(children).filter((child): child is ReactElement<TabsContentProps> => isValidElement(child));
  const order = slides.map((slide) => slide.props.value);
  const index = Math.max(0, tabs.value === null ? 0 : order.indexOf(tabs.value));
  const sign = tabs.rtl ? -1 : 1;

  const width = useSharedValue(0);
  const page = useSharedValue(index);
  const last = useRef(index);
  useEffect(() => {
    // A far jump with unmounted pages in between would slide across blanks.
    const jump = mountStrategy === "adjacent" && Math.abs(index - last.current) > 1;
    last.current = index;
    page.value = jump ? index : springTo(index, "settle", reduced);
  }, [index, mountStrategy, page, reduced]);

  const { gesture, drag } = useContentSwipe({
    enabled: swipeable && slides.length > 1 && !tabs.disabled, order, threshold: swipeThreshold, maxOffset: 0, width,
  });
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: -page.value * width.value * sign + drag.value }] }));

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View ref={ref} style={[styles.window, tabs.orientation === "vertical" ? styles.beside : null, style]} onLayout={(event) => { width.value = event.nativeEvent.layout.width; }}>
        <PanelsContext.Provider value>
          <Animated.View style={[styles.track, moving]}>
            {slides.map((slide, at) => {
              const open = at === index;
              return (
                <View
                  key={slide.key ?? at}
                  style={styles.slide}
                  aria-hidden={!open || undefined}
                  importantForAccessibility={open ? "auto" : "no-hide-descendants"}
                  accessibilityElementsHidden={!open}
                  pointerEvents={open ? "auto" : "none"}
                >
                  {mountStrategy === "all" || Math.abs(at - index) <= 1 ? slide : null}
                </View>
              );
            })}
          </Animated.View>
        </PanelsContext.Provider>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  window: { overflow: "hidden", alignSelf: "stretch" },
  beside: { flex: 1, minWidth: 0, alignSelf: "flex-start" },
  track: { flexDirection: "row", alignItems: "flex-start", width: "100%" },
  slide: { width: "100%", flexShrink: 0 },
});
