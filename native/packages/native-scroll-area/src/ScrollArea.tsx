import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import {
  AccessibilityInfo, Platform, ScrollView, StyleSheet, View,
  type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewProps, type StyleProp, type ViewProps, type ViewStyle,
} from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { controlText, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { composeHandlers, mergeRefs, type ScrollViewRef, type ViewRef } from "@virtari-packages/native-utils";
import { EdgeFade } from "./EdgeFade";
import { Marquee } from "./Marquee";
import { ScrollAreaArrow } from "./ScrollAreaArrow";
import { MARQUEE_SECONDS, MASK, PAGE } from "./ScrollArea.tokens";

export interface ScrollAreaLabels { start: string; end: string; pause: string; play: string }

export interface ScrollAreaProps extends Omit<ViewProps, "ref"> {
  /** `both` scrolls freely and takes no mask, arrows or marquee. */
  orientation?: "vertical" | "horizontal" | "both";
  /** The scroll view, to read or restore the position. */
  viewportRef?: Ref<ScrollViewRef>;
  /** Anything a React Native `ScrollView` takes. */
  viewportProps?: Omit<ScrollViewProps, "children" | "horizontal">;
  /** Fades content at an edge that has more behind it. A number is the width in points. */
  mask?: boolean | number;
  /** What the content fades into. Set it when the area is not on the page background. */
  maskColor?: string;
  /** Buttons at both ends of a single axis. */
  arrows?: boolean;
  arrowPlacement?: "outer" | "inner";
  /** Points per press, or `page` for most of what is visible. */
  arrowStep?: number | "page";
  onEndReached?: () => void;
  /** Points before the end at which `onEndReached` runs. */
  endThreshold?: number;
  /** Content that drifts in a loop. It comes with a pause button. */
  marquee?: boolean;
  /** Seconds for the content to pass once. */
  marqueeDuration?: number;
  /** `reverse` drifts against the reading direction. */
  marqueeDirection?: "normal" | "reverse";
  hideScrollbar?: boolean;
  /** Spoken names of the built-in buttons. */
  labels?: Partial<ScrollAreaLabels>;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** A scrolling region that shows there is more, with fades and arrows, or drifts by itself. */
export function ScrollArea({
  orientation = "vertical", viewportRef, viewportProps, mask = false, maskColor, arrows = false, arrowPlacement = "outer", arrowStep = "page",
  onEndReached, endThreshold = 0, marquee = false, marqueeDuration = MARQUEE_SECONDS, marqueeDirection = "normal", hideScrollbar = false, labels,
  children, style, ...props
}: ScrollAreaProps) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const reduced = useReducedMotion();
  const reader = useScreenReader(marquee);
  const across = orientation === "horizontal";
  const fade = orientation === "both" ? 0 : typeof mask === "number" ? mask : mask ? MASK : 0;
  const backdrop = maskColor ?? theme.surface.canvas;

  const view = useRef<ScrollViewRef>(null);
  const place = useRef({ offset: 0, room: 0, length: 0 });
  const armed = useRef(true);
  const [edge, setEdge] = useState({ start: true, end: true });
  const before = useSharedValue(0);
  const after = useSharedValue(0);

  const update = () => {
    const { offset, room, length } = place.current;
    if (!room || !length) return;
    const left = Math.max(0, length - room - offset);
    before.value = fade ? Math.min(1, Math.max(0, offset / fade)) : 0;
    after.value = fade ? Math.min(1, left / fade) : 0;
    const start = offset <= 1, end = left <= 1;
    setEdge((now) => (now.start === start && now.end === end ? now : { start, end }));
    if (left > endThreshold + 1) armed.current = true;
    else if (armed.current && onEndReached) { armed.current = false; onEndReached(); }
  };
  // Offsets count from the left on native and are negative in a browser. `offset` always counts from the start.
  const toOffset = (x: number) => (!rtl ? x : Platform.OS === "web" ? -x : place.current.length - place.current.room - x);
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    place.current.length = across ? contentSize.width : contentSize.height;
    place.current.room = across ? layoutMeasurement.width : layoutMeasurement.height;
    place.current.offset = across ? toOffset(contentOffset.x) : contentOffset.y;
    update();
  };
  const step = (sign: 1 | -1) => {
    const { offset, room, length } = place.current;
    const next = Math.min(Math.max(0, length - room), Math.max(0, offset + sign * (arrowStep === "page" ? room * PAGE : arrowStep)));
    view.current?.scrollTo(across ? { x: toOffset(next), animated: !reduced } : { y: next, animated: !reduced });
  };

  // A list that moves by itself is lost on a screen reader and unwanted with reduced motion, so there it is an ordinary row.
  if (marquee && !reduced && !reader) {
    return (
      <View {...props} style={style}>
        <Marquee seconds={marqueeDuration} reverse={marqueeDirection === "reverse"} mask={fade} maskColor={backdrop} pauseLabel={labels?.pause ?? "Pause"} playLabel={labels?.play ?? "Play"}>{children}</Marquee>
      </View>
    );
  }

  if (orientation === "both") {
    return (
      <View {...props} style={style}>
        <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={!hideScrollbar} {...viewportProps} ref={mergeRefs(view, viewportRef)}>
          <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={!hideScrollbar}><View>{controlText(children)}</View></ScrollView>
        </ScrollView>
      </View>
    );
  }

  const row = across || marquee;
  const bar = !hideScrollbar && !arrows && !fade && !marquee;
  const arrow = (side: "start" | "end") => (
    <ScrollAreaArrow side={side} orientation={orientation} label={labels?.[side]} disabled={edge[side]} onPress={() => step(side === "start" ? -1 : 1)} />
  );
  const inner = arrows && arrowPlacement === "inner";
  const outer = arrows && !inner;
  return (
    <View {...props} style={[outer ? { flexDirection: across ? "row" : "column", alignItems: "center", gap: theme.space[1] } : null, style]}>
      {outer ? arrow("start") : null}
      <View style={[styles.frame, outer && across ? styles.fill : null, outer && !across ? styles.stretch : null, inner && across ? { minHeight: theme.size.sm, justifyContent: "center" } : null]}>
        <ScrollView
          horizontal={row}
          nestedScrollEnabled
          showsHorizontalScrollIndicator={bar}
          showsVerticalScrollIndicator={bar}
          scrollEventThrottle={16}
          {...viewportProps}
          ref={mergeRefs(view, viewportRef)}
          onScroll={composeHandlers(viewportProps?.onScroll, onScroll)}
          onLayout={composeHandlers(viewportProps?.onLayout, (event: LayoutChangeEvent) => { place.current.room = across ? event.nativeEvent.layout.width : event.nativeEvent.layout.height; update(); })}
          onContentSizeChange={(width, height) => {
            viewportProps?.onContentSizeChange?.(width, height);
            const length = across ? width : height;
            // More content came in, so the end is ahead again even if it is still in view.
            if (length !== place.current.length) armed.current = true;
            place.current.length = length;
            update();
          }}
          style={[styles.viewport, viewportProps?.style]}
        >
          {controlText(children)}
        </ScrollView>
        {fade ? (
          <>
            <EdgeFade edge={across ? (rtl ? "right" : "left") : "top"} size={fade} color={backdrop} amount={before} />
            <EdgeFade edge={across ? (rtl ? "left" : "right") : "bottom"} size={fade} color={backdrop} amount={after} />
          </>
        ) : null}
        {inner ? (
          <View pointerEvents="box-none" style={[styles.inner, { flexDirection: across ? "row" : "column", [across ? "paddingHorizontal" : "paddingVertical"]: theme.space[1] }]}>
            {(["start", "end"] as const).map((side) => (
              <View key={side} pointerEvents={edge[side] ? "none" : "box-none"} aria-hidden={edge[side] || undefined} importantForAccessibility={edge[side] ? "no-hide-descendants" : "auto"} accessibilityElementsHidden={edge[side]} style={{ opacity: edge[side] ? 0 : 1 }}>
                {arrow(side)}
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {outer ? arrow("end") : null}
    </View>
  );
}

function useScreenReader(enabled: boolean) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // A browser cannot tell, and answers yes.
    if (!enabled || Platform.OS === "web") return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((value) => { if (live) setOn(!!value); }, () => {});
    const subscription = AccessibilityInfo.addEventListener("screenReaderChanged", (value) => setOn(!!value));
    return () => { live = false; subscription?.remove?.(); };
  }, [enabled]);
  return on;
}

const styles = StyleSheet.create({
  // Shrinks inside a parent with a height, which is what makes a vertical area scroll.
  frame: { flexShrink: 1, overflow: "hidden" },
  fill: { flex: 1 },
  stretch: { alignSelf: "stretch" },
  viewport: { flexGrow: 0 },
  inner: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, alignItems: "center", justifyContent: "space-between" },
});
