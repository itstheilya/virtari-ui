import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { useWindowClass } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import type { HeaderScroll } from "./useHeaderScroll";

export type HeaderSlot = "top" | "main" | "title" | "bottom";
const ORDER: HeaderSlot[] = ["top", "main", "title", "bottom"];

interface HeaderContextValue {
  scroll: HeaderScroll | null;
  report: (slot: HeaderSlot, row: { height: number; scrolls: boolean } | null) => void;
  /** Scroll distance after which this row starts to leave: the height of the scrolling rows above it. */
  before: (slot: HeaderSlot) => number;
  /** A window too low for a full bar: rows take the next lower height unless one is set. */
  short: boolean;
  /** 0 while the large title is in view, 1 when it has gone. */
  titleGone: SharedValue<number>;
  hasTitle: boolean;
  /** The bottom line, for a row whose own fill would cover it. Null unless this row is the last one. */
  lineFor: (slot: HeaderSlot) => ReactNode;
}
const HeaderContext = createContext<HeaderContextValue | null>(null);
export function useHeader(part: string): HeaderContextValue {
  const context = useContext(HeaderContext);
  if (!context) throw new Error(`<${part}> must be inside <Header>.`);
  return context;
}

export interface HeaderProps extends Omit<ViewProps, "ref" | "role"> {
  /** From `useHeaderScroll()`. The header then floats over the scroller, and its rows can react to it. */
  scroll?: HeaderScroll;
  /** Stay clear of the status bar, and of a notch or camera at the sides when the device is held sideways. Default true. */
  safeArea?: boolean;
  /** Space above, for a banner over the header. */
  topOffset?: number;
  /** `true` paints nothing. `"at-top"` paints the surface once the page moves under it, for a header over a picture. */
  transparent?: boolean | "at-top";
  /** Line along the bottom. With `scroll` it appears once something is under the header. Default true. */
  bordered?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** The app bar. Rows stack inside: `HeaderTop`, `HeaderMain`, `HeaderLargeTitle`, `HeaderBottom`. */
export function Header({ scroll, safeArea = true, topOffset = 0, transparent = false, bordered = true, style, children, ref, ...props }: HeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { short } = useWindowClass();
  const top = topOffset + (safeArea ? insets.top : 0);
  // Physical sides: a notch does not change sides with the reading direction.
  const sides = safeArea && (insets.left || insets.right) ? { paddingLeft: insets.left, paddingRight: insets.right } : null;
  const [rows, setRows] = useState<Partial<Record<HeaderSlot, { height: number; scrolls: boolean }>>>({});
  const titleGone = useSharedValue(0);

  const report = useCallback<HeaderContextValue["report"]>((slot, row) => setRows((now) => {
    const old = now[slot];
    if (old?.height === row?.height && old?.scrolls === row?.scrolls) return now;
    const next = { ...now };
    if (row) next[slot] = row; else delete next[slot];
    return next;
  }), []);
  const y = scroll?.y;
  const under = useAnimatedStyle(() => ({ opacity: y ? Math.min(1, Math.max(0, y.value / 12)) : 1 }));
  // Under the rows, so that the line of a current item in the last row lies on it and the two are one line.
  const line = useMemo(() => (bordered && transparent !== true
    ? <Animated.View pointerEvents="none" style={[styles.line, { backgroundColor: theme.color.borderMuted }, under]} />
    : null), [bordered, transparent, theme, under]);
  const context = useMemo<HeaderContextValue>(() => ({
    scroll: scroll ?? null, report, short, titleGone, hasTitle: rows.title !== undefined,
    lineFor: (slot) => (slot === ORDER.filter((name) => rows[name]).pop() ? line : null),
    before: (slot) => ORDER.slice(0, ORDER.indexOf(slot)).reduce((sum, name) => sum + (rows[name]?.scrolls ? rows[name].height : 0), 0),
  }), [scroll, report, short, titleGone, rows, line]);

  const total = top + ORDER.reduce((sum, name) => sum + (rows[name]?.height ?? 0), 0);
  const setHeight = scroll?.setHeight;
  useEffect(() => { setHeight?.(total); }, [setHeight, total]);

  const place = scroll ? styles.floating : null;
  const inside = (
    <HeaderContext.Provider value={context}>
      {line}
      <View style={{ height: top }} />
      {sides ? <View style={sides}>{children}</View> : children}
    </HeaderContext.Provider>
  );
  // The surface touches three edges of the screen, so it has no outline there.
  if (!transparent) return <Surface {...props} ref={ref} role="navigation" style={[styles.edge, { zIndex: theme.layer.sticky }, place, style]}>{inside}</Surface>;
  return (
    <View {...props} ref={ref} style={[{ zIndex: theme.layer.sticky }, place, style]}>
      {transparent === "at-top" ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, under]}><Surface role="navigation" style={[styles.edge, styles.fill]} /></Animated.View> : null}
      {inside}
    </View>
  );
}

/** Measures what a row holds, apart from the height it is drawn at. */
export function useRowHeight(slot: HeaderSlot, scrolls: boolean, part: string) {
  const { report } = useHeader(part);
  const [height, setHeight] = useState(0);
  useEffect(() => { if (height) report(slot, { height, scrolls }); }, [slot, scrolls, height, report]);
  useEffect(() => () => report(slot, null), [slot, report]);
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height;
    // A row that is put away reports nothing.
    if (next > 0) setHeight(next);
  }, []);
  return { height, onLayout };
}

const styles = StyleSheet.create({
  floating: { position: "absolute", top: 0, start: 0, end: 0 },
  edge: { borderWidth: 0 },
  fill: { flex: 1 },
  line: { position: "absolute", bottom: 0, start: 0, end: 0, height: 1 },
});
