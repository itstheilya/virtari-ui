import { createContext, useContext, useMemo, useRef, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useDirection, useTheme } from "@virtari-packages/native-core";
import type { ScrollViewRef, ViewRef } from "@virtari-packages/native-utils";
import { tableColors } from "./Table.tokens";

interface SidewaysState {
  /** Distance scrolled from the reading start, in either direction. */
  offset: SharedValue<number>;
  /** How far it can scroll. */
  room: SharedValue<number>;
  cover: string;
}
const SidewaysContext = createContext<SidewaysState | null>(null);

export interface SidewaysProps {
  /** Opaque color behind pinned cells while other columns pass under them. */
  cover: string;
  /** Width of the visible part. */
  onViewport?: (width: number) => void;
  /** Reports whether there is anything to scroll to. */
  onOverflow?: (overflows: boolean) => void;
  scrollEnabled?: boolean;
  /** Names the scrolling area for a keyboard user on the web. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Scrolls wide rows sideways and tells `PinnedCell` how far. Shared by Table and DataTable. */
export function Sideways({ cover, onViewport, onOverflow, scrollEnabled = true, label, style, contentStyle, children }: SidewaysProps) {
  const direction = useDirection();
  const offset = useSharedValue(0), room = useSharedValue(0);
  const box = useRef({ view: 0, content: 0, over: false });
  const scroller = useRef<ScrollViewRef>(null);
  // Browsers count a right-to-left scroll from the start, as a negative number. iOS and Android count from the left edge.
  const fromLeft = direction === "rtl" && Platform.OS !== "web";
  const onScroll = useAnimatedScrollHandler((event) => {
    const max = Math.max(0, event.contentSize.width - event.layoutMeasurement.width);
    const x = fromLeft ? max - event.contentOffset.x : Math.abs(event.contentOffset.x);
    room.value = max;
    offset.value = Math.min(max, Math.max(0, x));
  });

  const measure = (part: Partial<{ view: number; content: number }>) => {
    const now = Object.assign(box.current, part);
    if (!now.view || !now.content) return;
    const max = Math.max(0, now.content - now.view);
    room.value = max;
    if (offset.value > max) offset.value = max;
    const over = max > 1;
    if (over === now.over) return;
    now.over = over;
    onOverflow?.(over);
    if (over) scroller.current?.flashScrollIndicators?.();
  };

  const state = useMemo(() => ({ offset, room, cover }), [offset, room, cover]);
  return (
    <SidewaysContext.Provider value={state}>
      <Animated.ScrollView
        ref={scroller as never}
        horizontal
        bounces={false}
        overScrollMode="never"
        // Android: lets it scroll inside a pager or another sideways scroller.
        nestedScrollEnabled
        scrollEnabled={scrollEnabled}
        scrollEventThrottle={1}
        onScroll={onScroll}
        keyboardShouldPersistTaps="handled"
        style={style}
        contentContainerStyle={[styles.content, contentStyle]}
        onLayout={(event) => { const { width } = event.nativeEvent.layout; onViewport?.(width); measure({ view: width }); }}
        onContentSizeChange={(width) => measure({ content: width })}
        {...(Platform.OS === "web" && label ? { tabIndex: 0 as const, role: "region" as const, "aria-label": label } : null)}
      >
        {children}
      </Animated.ScrollView>
    </SidewaysContext.Provider>
  );
}

export interface PinnedCellProps extends Omit<ViewProps, "ref"> {
  edge: "start" | "end";
  /** How far the cell scrolls with the others before it sticks: the width of the loose columns between it and its edge. */
  shift?: number;
  /** The last cell of the pinned group, which draws the line the others pass under. */
  outer?: boolean;
  /** See-through row colors, repeated over the cover so the row looks unbroken. */
  tints?: readonly (string | null | undefined | false)[];
  ref?: Ref<ViewRef>;
}

/** A cell that stays at its edge while the row scrolls. Must be inside `Sideways`. */
export function PinnedCell({ edge, shift = 0, outer = true, tints, style, children, ref, ...props }: PinnedCellProps) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const context = useContext(SidewaysContext);
  if (!context) throw new Error("Virtari Table: a pinned cell must be inside Sideways.");
  const { offset, room, cover } = context;
  const sign = (rtl ? -1 : 1) * (edge === "start" ? 1 : -1);
  const start = edge === "start";
  const move = useAnimatedStyle(() => {
    const stuck = Math.max(0, (start ? offset.value : room.value - offset.value) - shift);
    return { transform: [{ translateX: sign * stuck }] };
  });
  const shade = useAnimatedStyle(() => {
    const stuck = Math.max(0, (start ? offset.value : room.value - offset.value) - shift);
    return { opacity: stuck > 0.5 ? 1 : 0 };
  });
  return (
    <Animated.View {...props} ref={ref as never} style={[style, styles.pinned, move]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: cover }, shade]}>
        {tints?.map((tint, index) => (tint ? <View key={index} style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} /> : null))}
        {outer ? <View style={[styles.line, start ? { end: 0 } : { start: 0 }, { backgroundColor: tableColors(theme).edge }]} /> : null}
      </Animated.View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: { minWidth: "100%" },
  pinned: { zIndex: 2 },
  line: { position: "absolute", top: 0, bottom: 0, width: 1 },
});
