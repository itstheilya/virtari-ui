import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type LayoutChangeEvent, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import { BaseText, ContentStyleContext, controlText, directionProps, useGlassMode, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { TravelDrop, useTravel, type Travel, type TravelBox } from "@virtari-packages/native-travel";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "@virtari-packages/native-segmented-control";
import { composeHandlers, type ViewRef } from "@virtari-packages/native-utils";
import { PAGE_CELL, PAGINATION_SIZES, paginationPaint, type PaginationSize } from "./Pagination.tokens";
import { PAGINATION_LABELS, PaginationContext, usePaginationContext, type PaginationContextValue, type PaginationLabels } from "./context";
import { computePageRange } from "./use-pagination";

/* Root */

export interface PaginationRootProps extends Omit<ViewProps, "ref" | "role"> {
  /** 0-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /** Page numbers in the middle window. By default 3 on a phone, and 5 or 7 where its own width has room. */
  siblingCount?: number;
  size?: PaginationSize;
  /** The built-in words, in the app's language. */
  labels?: Partial<PaginationLabels>;
  ref?: Ref<ViewRef>;
}

export function PaginationRoot({
  page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions = [10, 25, 50, 100], siblingCount: ownSiblings, size = "sm",
  labels: ownLabels, style, onLayout, children, ref, ...props
}: PaginationRootProps) {
  const theme = useTheme();
  const pageCount = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const current = Math.max(0, Math.min(page, pageCount - 1));
  const setPage = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(next, pageCount - 1));
    if (clamped !== current) onPageChange(clamped);
  }, [current, pageCount, onPageChange]);
  const setPageSize = useCallback((next: number) => {
    if (Number.isFinite(next) && next > 0) onPageSizeChange?.(next);
  }, [onPageSizeChange]);
  const labels = useMemo(() => ({ ...PAGINATION_LABELS, ...ownLabels }), [ownLabels]);
  // Its own width, not the window's: it may sit under a table in a narrow column of a tablet.
  const [width, setWidth] = useState(0);
  const siblingCount = ownSiblings ?? siblingsThatFit(width, theme.size[size], paginationPaint(theme));
  const value = useMemo<PaginationContextValue>(() => ({
    page: current, pageSize, total, pageCount, pageSizeOptions, siblingCount, size,
    canPrev: current > 0, canNext: current < pageCount - 1, labels, setPage, setPageSize,
  }), [current, pageSize, total, pageCount, pageSizeOptions, siblingCount, size, labels, setPage, setPageSize]);
  return (
    <PaginationContext.Provider value={value}>
      <View
        role="navigation"
        accessibilityLabel={labels.navigation}
        {...props}
        ref={ref}
        onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width))}
        style={[{ gap: theme.space[3] }, style]}
      >
        {children}
      </View>
    </PaginationContext.Provider>
  );
}

/** Full-size cells for the middle window beside both arrows, both ends and both ellipses: 3, 5 or 7. */
function siblingsThatFit(width: number, cell: number, paint: { gap: number; pageGap: number }): number {
  const room = Math.floor((width - 2 * (cell + paint.gap) + paint.pageGap) / (cell + paint.pageGap)) - 4;
  return room >= 7 ? 7 : room >= 5 ? 5 : 3;
}

/* Info */

export interface PaginationInfoProps extends Omit<ViewProps, "ref" | "role"> {
  renderLabel?: (range: { start: number; end: number; total: number }) => ReactNode;
  ref?: Ref<ViewRef>;
}

/** "11–20 of 87". Announced when the page changes. */
export function PaginationInfo({ renderLabel, ...props }: PaginationInfoProps) {
  const theme = useTheme();
  const { page, pageSize, total, size, labels } = usePaginationContext();
  const range = { start: total === 0 ? 0 : page * pageSize + 1, end: Math.min(total, (page + 1) * pageSize), total };
  const content = useMemo(
    () => ({ color: paginationPaint(theme).inkMuted, text: theme.type(PAGINATION_SIZES[size].text) }),
    [theme, size],
  );
  return (
    <View role="status" accessibilityLiveRegion="polite" aria-live="polite" {...props}>
      <ContentStyleContext.Provider value={content}>{controlText((renderLabel ?? labels.range)(range))}</ContentStyleContext.Provider>
    </View>
  );
}

/* Previous and next */

export interface PaginationButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  /** Replaces the chevron, for a button with words. */
  children?: ReactNode;
}

function Step({ to, children, onPress, style, accessibilityState, ...props }: PaginationButtonProps & { to: "previous" | "next" }) {
  const theme = useTheme();
  const { page, canPrev, canNext, size, labels, setPage } = usePaginationContext();
  const paint = paginationPaint(theme);
  const metrics = PAGINATION_SIZES[size];
  const back = to === "previous";
  const able = back ? canPrev : canNext;
  const height = theme.size[size];
  const content = useMemo(() => ({ color: paint.ink, iconSize: metrics.icon, text: theme.type(metrics.text, "medium") }), [paint.ink, metrics, theme]);
  return (
    // At the ends it stays focusable and says it is unavailable, so keyboard focus is not thrown away.
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={back ? labels.previous : labels.next}
      {...props}
      aria-disabled={!able || undefined}
      accessibilityState={{ ...accessibilityState, disabled: !able }}
      scale={able ? "icon" : "none"}
      radius={paint.radius}
      onPress={composeHandlers(onPress, () => { if (able) setPage(page + (back ? -1 : 1)); })}
      style={(state) => [
        styles.step,
        { minWidth: height, minHeight: height, gap: theme.space[1], paddingHorizontal: children ? theme.space[3] : 0 },
        able && (state.pressed || state.hovered) ? { backgroundColor: paint.pressedFill } : null,
        able ? null : { opacity: theme.opacity.disabled },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <ContentStyleContext.Provider value={content}>
        {children === undefined ? <Icon icon={back ? IconChevronLeft : IconChevronRight} directional /> : controlText(children)}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

export function PaginationPrev(props: PaginationButtonProps) {
  return <Step to="previous" {...props} />;
}

export function PaginationNext(props: PaginationButtonProps) {
  return <Step to="next" {...props} />;
}

/* Page size */

export interface PaginationPageSizeProps {
  options?: number[];
  label?: ReactNode;
  size?: SegmentedControlSize;
  style?: ViewStyle;
}

/** The sizes are few and worth seeing at once, so on a phone they are segments, not a menu. */
export function PaginationPageSize({ options, label, size, style }: PaginationPageSizeProps) {
  const theme = useTheme();
  const { pageSize, pageSizeOptions, setPageSize, size: rootSize, labels } = usePaginationContext();
  const words = label ?? labels.rowsPerPage;
  const content = useMemo(
    () => ({ color: paginationPaint(theme).inkMuted, text: theme.type(PAGINATION_SIZES[rootSize].text) }),
    [theme, rootSize],
  );
  return (
    <View style={[styles.pageSize, { gap: theme.space[2] }, style]}>
      <ContentStyleContext.Provider value={content}>{controlText(words)}</ContentStyleContext.Provider>
      <SegmentedControl
        size={size ?? "sm"}
        accessibilityLabel={typeof words === "string" ? words : labels.rowsPerPage}
        value={String(pageSize)}
        onValueChange={(next) => setPageSize(Number(next))}
      >
        {(options ?? pageSizeOptions).map((option) => (
          <SegmentedControlItem key={option} value={String(option)}>{String(option)}</SegmentedControlItem>
        ))}
      </SegmentedControl>
    </View>
  );
}

/* Pages */

export interface PaginationPagesProps {
  siblingCount?: number;
  /** The highlight can be picked up and dropped on another page number. Default true. */
  draggable?: boolean;
  style?: ViewStyle;
}

/** Cells narrow on a phone while their height holds, so the highlight takes the shorter side and stays a circle, or a pill for long numbers. */
const roundMark = ({ x, y, w, h }: TravelBox): TravelBox => ({ x, w, y: y + Math.max(0, h - w) / 2, h: Math.min(w, h) });

export function PaginationPages({ siblingCount, draggable = true, style }: PaginationPagesProps) {
  const theme = useTheme();
  const { page, pageCount, siblingCount: rootSiblings, setPage, size } = usePaginationContext();
  const paint = paginationPaint(theme, useGlassMode());
  const items = computePageRange(page, pageCount, siblingCount ?? rootSiblings);
  const travel = useTravel({ value: String(page), onSelect: (next) => setPage(Number(next)), draggable, boxOf: roundMark, solid: paint.inkActive !== paint.inkRaised });
  const { hot } = travel;
  const height = theme.size[size];
  return (
    <GestureDetector gesture={travel.gesture} touchAction="pan-y">
      <View style={[styles.pages, { gap: paint.pageGap }, style]}>
        <View pointerEvents="none" {...directionProps("ltr")} style={[StyleSheet.absoluteFill, PHYSICAL]}>
          <Animated.View style={[{ backgroundColor: paint.activeFill, borderRadius: paint.radius }, travel.indicatorStyle]} />
        </View>
        {items.map((item, slot) => (typeof item === "number" ? (
          <PageButton key={item} index={item} slot={slot} lit={hot === null ? item === page : hot === String(item)} travel={travel} />
        ) : (
          <View key={item} aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.cell, { minHeight: height, width: height * PAGE_CELL.share, minWidth: PAGE_CELL.min }]}>
            <BaseText style={[theme.type(PAGINATION_SIZES[size].text), { color: paint.inkMuted }]}>…</BaseText>
          </View>
        )))}
        <TravelDrop travel={travel} radius={Math.min(paint.radius, height / 2)} />
      </View>
    </GestureDetector>
  );
}

function PageButton({ index, slot, lit, travel }: { index: number; slot: number; lit: boolean; travel: Travel }) {
  const theme = useTheme();
  const { page, size, labels } = usePaginationContext();
  const paint = paginationPaint(theme, useGlassMode());
  const id = String(index);
  const height = theme.size[size];
  // White is for a number that lies on the fill, not for one the fill is still on its way to.
  const lies = travel.ground(id);
  const ink = lies === "fill" ? paint.inkActive : lies === "between" || lit ? paint.inkRaised : paint.ink;
  const { onItemLayout, removeItem } = travel;
  const cell = useRef<ViewRef>(null);
  // A browser reports a new size but not a new place, and a number changes place when the range moves on.
  useLayoutEffect(() => {
    const node = cell.current as unknown as HTMLElement | null;
    if (Platform.OS !== "web" || !node) return;
    const layout = { x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight };
    onItemLayout(id)({ nativeEvent: { layout } } as LayoutChangeEvent);
  }, [slot, id, onItemLayout]);
  useEffect(() => () => removeItem(id), [id, removeItem]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labels.page(index + 1)}
      aria-current={index === page ? "page" : undefined}
      accessibilityState={{ selected: index === page }}
      scale="icon"
      radius={paint.radius}
      ringInset
      onPress={travel.onItemPress(id)}
      ref={cell}
      onLayout={onItemLayout(id)}
      style={(state) => [
        styles.cell,
        { minHeight: height, width: height * PAGE_CELL.share, minWidth: PAGE_CELL.min },
        !lit && (state.pressed || state.hovered) ? { backgroundColor: paint.pressedFill } : null,
      ]}
    >
      <BaseText style={[theme.type(PAGINATION_SIZES[size].text, lit ? "semibold" : "medium"), { color: ink }]}>{index + 1}</BaseText>
    </Pressable>
  );
}

/* Default */

export interface PaginationDefaultProps extends PaginationRootProps {
  hidePageSize?: boolean;
  hidePageNumbers?: boolean;
  hideInfo?: boolean;
}

/** Rows per page and the range above, previous, page numbers and next below. */
export function PaginationDefault({ hidePageSize = false, hidePageNumbers = false, hideInfo = false, children, ...root }: PaginationDefaultProps) {
  const theme = useTheme();
  const paint = paginationPaint(theme);
  return (
    <PaginationRoot {...root}>
      {hidePageSize && hideInfo ? null : (
        <View style={[styles.meta, { gap: paint.gap }]}>
          {hidePageSize || !root.onPageSizeChange ? null : <PaginationPageSize />}
          {hideInfo ? null : <PaginationInfo />}
        </View>
      )}
      <View style={[styles.controls, { gap: paint.gap }]}>
        <PaginationPrev />
        {hidePageNumbers ? null : <PaginationPages />}
        <PaginationNext />
      </View>
      {children}
    </PaginationRoot>
  );
}

/* Web takes the direction from the attribute and rejects the style. */
const PHYSICAL: ViewStyle | null = Platform.OS === "web" ? null : { direction: "ltr" };

const styles = StyleSheet.create({
  step: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  pageSize: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  pages: { flexDirection: "row", alignItems: "center", flexShrink: 1, minWidth: 0 },
  cell: { alignItems: "center", justifyContent: "center", flexShrink: 1 },
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
});
