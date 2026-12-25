import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, ScrollView } from "react-native-gesture-handler";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  ContentStyleContext, ControlGlass, controlText, directionProps, useControlGlass, useDirection, useGlassMode, useReducedMotion, useTheme, type Direction,
} from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { TravelDrop, dropRoom, useTravel, type Travel, type TravelGround } from "@virtari-packages/native-travel";
import { composeHandlers, fadeTo, springTo, useControllableState, useEvent, type ScrollViewRef, type ViewRef } from "@virtari-packages/native-utils";
import { TabsContext, useTabs, type TabBox, type TabsContextValue } from "./context";
import {
  CONTENT_TRAVEL, LINE, LINE_LIFT, SCROLL_PEEK, TABS_SIZES, indicatorBox, tabsPaint,
  type TabsOrientation, type TabsPaint, type TabsSize, type TabsVariant,
} from "./Tabs.tokens";
import { useContentSwipe } from "./useContentSwipe";

/* Root */

export interface TabsProps extends Omit<ViewProps, "ref" | "role"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  dir?: Direction;
  /** A vertical Tabs narrower than this many points lays out horizontally. */
  collapseAt?: number;
  /** A sideways swipe on the open panel goes to the next or previous tab. Horizontal only. For panels that slide as pages, use `TabsPanels`. */
  swipeable?: boolean;
  /** Points a swipe must cover. Default 60. */
  swipeThreshold?: number;
  /** The most the panel follows the finger. Default 80. */
  swipeMaxOffset?: number;
  ref?: Ref<ViewRef>;
}

interface SelectionRootProps extends TabsProps {
  itemRole: "tab" | "radio";
  disabled?: boolean;
  /** Shows the selection and refuses to change it. */
  readOnly?: boolean;
}

/** Selection state shared by `Tabs` and `SegmentedControl`. Not for application code. */
export function SelectionRoot({
  value: given, defaultValue, onValueChange, orientation: wanted = "horizontal", dir, collapseAt, swipeable = false,
  swipeThreshold = 60, swipeMaxOffset = 80, itemRole, disabled = false, readOnly = false, style, onLayout, children, ref, ...props
}: SelectionRootProps) {
  const direction = useDirection(dir);
  const [value, setValue] = useControllableState<string | null>({
    value: given, defaultValue: defaultValue ?? null, onChange: (next) => { if (next !== null) onValueChange?.(next); },
  });
  const [narrow, setNarrow] = useState(false);
  const orientation = wanted === "vertical" && !narrow ? "vertical" : "horizontal";

  const order = useRef<string[]>([]);
  const [moved, setMoved] = useState({ to: value, side: 0 });
  if (moved.to !== value) {
    const from = moved.to === null ? -1 : order.current.indexOf(moved.to), to = value === null ? -1 : order.current.indexOf(value);
    setMoved({ to: value, side: from < 0 || to < 0 ? 0 : to > from ? 1 : -1 });
  }

  const current = useSharedValue<string | null>(value);
  const boxes = useSharedValue<TabBox[]>([]);
  const pull = useSharedValue(0);
  const pullFrom = useSharedValue<string | null>(null);
  const pullTo = useSharedValue<string | null>(null);
  useEffect(() => { current.value = value; }, [current, value]);

  const select = useCallback((next: string) => { if (!readOnly) setValue(next); }, [readOnly, setValue]);
  const context = useMemo<TabsContextValue>(() => ({
    value, select, orientation, rtl: direction === "rtl", itemRole, disabled, readOnly, side: moved.side,
    swipe: { enabled: swipeable && orientation === "horizontal" && !disabled, threshold: swipeThreshold, maxOffset: swipeMaxOffset },
    order, current, boxes, pull, pullFrom, pullTo,
  }), [value, select, orientation, direction, itemRole, disabled, readOnly, moved.side, swipeable, swipeThreshold, swipeMaxOffset, current, boxes, pull, pullFrom, pullTo]);

  const theme = useTheme();
  const measure = (event: LayoutChangeEvent) => {
    if (collapseAt !== undefined) setNarrow(event.nativeEvent.layout.width < collapseAt);
  };
  return (
    <TabsContext.Provider value={context}>
      <View
        {...props}
        {...(dir ? directionProps(dir) : null)}
        ref={ref}
        onLayout={composeHandlers(onLayout, measure)}
        style={[
          orientation === "vertical" ? styles.sideBySide : null,
          itemRole === "tab" ? { gap: theme.space[4] } : null,
          dir && Platform.OS !== "web" ? { direction: dir } : null,
          style,
        ]}
      >
        {children}
      </View>
    </TabsContext.Provider>
  );
}

export function Tabs(props: TabsProps) {
  return <SelectionRoot {...props} itemRole="tab" />;
}

/* List */

export interface TabsListProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: TabsVariant;
  /** `md` is 44 points on touch. */
  size?: TabsSize;
  /** Tabs share the width equally. */
  fullWidth?: boolean;
  /** The indicator travels between tabs. Without it each tab paints its own. */
  animatedIndicator?: boolean;
  /** The indicator can be picked up and dragged to another tab. Default true. */
  draggable?: boolean;
  /** Keeps the selected tab in view when the list is wider than the screen. Default true. */
  autoScroll?: boolean;
  ref?: Ref<ViewRef>;
}

interface ListContextValue {
  paint: TabsPaint;
  size: TabsSize;
  vertical: boolean;
  fullWidth: boolean;
  /** Null when each tab paints its own indicator. */
  travel: Travel | null;
  /** The tab under the indicator while it is dragged or, as a lens, on its way. */
  hot: string | null;
  /** What a label lies on. Null where every label reads on both the indicator and the page. */
  ground: ((value: string) => TravelGround) | null;
  place: (value: string, disabled: boolean, event: LayoutChangeEvent) => void;
  forget: (value: string) => void;
}
const ListContext = createContext<ListContextValue | null>(null);

export function TabsList({ variant = "underline", ...props }: TabsListProps) {
  const { orientation, rtl } = useTabs();
  // Boxes are measured once per layout, so a different shape or direction starts over.
  return <List key={`${variant}-${orientation}-${rtl}`} variant={variant} {...props} />;
}

function List({
  variant = "underline", size = "md", fullWidth = false, animatedIndicator = true, draggable = true, autoScroll = true,
  style, children, ref, ...props
}: TabsListProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const tabs = useTabs();
  const { value, rtl, boxes, pull, pullFrom, pullTo } = tabs;
  const vertical = tabs.orientation === "vertical";
  const glass = useControlGlass() && variant === "segmented";
  const glassMode = useGlassMode();
  const paint = useMemo(() => tabsPaint(theme, variant, vertical, glass, glassMode), [theme, variant, vertical, glass, glassMode]);
  const boxOf = useMemo(() => indicatorBox(paint, vertical, rtl), [paint, vertical, rtl]);

  const solid = paint.shape === "fill" && paint.inkActive !== paint.inkRaised;
  const travel = useTravel({
    value: animatedIndicator ? value : null,
    onSelect: tabs.select,
    orientation: tabs.orientation,
    draggable: draggable && animatedIndicator && !tabs.disabled && !tabs.readOnly,
    boxOf,
    lift: paint.shape === "edge" ? LINE_LIFT : 4,
    scrolls: !vertical,
    // A line stays a line, and a box is joined to its panel.
    lens: paint.shape === "fill",
    solid,
  });
  const { hot } = travel;
  /** The two tabs a swipe on the content carries the indicator between, once it has left the first. */
  const [swiped, setSwiped] = useState<readonly [string | null, string | null] | null>(null);
  useAnimatedReaction(
    () => (solid && Math.abs(pull.value) > 0.05 ? JSON.stringify([pullFrom.value, pullTo.value]) : ""),
    (now, before) => { if (now !== before && (now || before)) scheduleOnRN(setSwiped, now ? JSON.parse(now) : null); },
  );
  const { ground: resting } = travel;
  const ground = useMemo(() => (solid && animatedIndicator ? (id: string) => (swiped?.includes(id) ? "between" as const : resting(id)) : null), [solid, animatedIndicator, swiped, resting]);
  const tile = theme.size[size] - paint.inset * 2;
  // The scroll view clips, so it is made larger than the row by what a lifted lens needs, and takes no more room for it.
  const room = travel.lensed && animatedIndicator && !vertical ? dropRoom(tile) : null;

  /* Scrolling. `at` is the distance scrolled from the physical left end, whatever the platform reports. */
  const scroller = useRef<ScrollViewRef>(null);
  const raw = useRef(new Map<string, TabBox>());
  const view = useRef({ offset: 0, width: 0, content: 0, placed: false });
  const reveal = useEvent((id: string | null, how: "centre" | "edge", animated: boolean) => {
    const box = id === null ? undefined : raw.current.get(id);
    const { offset } = view.current;
    const width = view.current.width - (room ? room.x * 2 : 0), content = view.current.content - (room ? room.x * 2 : 0);
    if (vertical || !box || !(width > 0) || !(content > 0)) return false;
    const max = Math.max(0, content - width);
    const flipped = rtl && Platform.OS === "android", negative = rtl && Platform.OS === "web";
    const at = negative ? offset + max : flipped ? max - offset : offset;
    let to = at;
    if (how === "centre") {
      if (box.x < at || box.x + box.w > at + width) to = box.x + box.w / 2 - width / 2;
    } else if (box.x - SCROLL_PEEK < at) to = box.x - SCROLL_PEEK;
    else if (box.x + box.w + SCROLL_PEEK > at + width) to = box.x + box.w + SCROLL_PEEK - width;
    to = Math.max(0, Math.min(max, to));
    if (Math.abs(to - at) >= 1) {
      scroller.current?.scrollTo({ x: negative ? to - max : flipped ? max - to : to, animated: animated && !reduced });
    }
    return true;
  });
  const settle = () => {
    if (autoScroll && !view.current.placed) view.current.placed = reveal(value, "centre", false) ?? false;
  };
  useEffect(() => { if (autoScroll && view.current.placed) reveal(value, "centre", true); }, [autoScroll, reveal, value]);
  useEffect(() => { if (hot !== null) reveal(hot, "edge", true); }, [hot, reveal]);

  const publish = useCallback(() => {
    const sorted = [...raw.current.values()].sort((a, b) => (vertical ? a.y - b.y : rtl ? b.x - a.x : a.x - b.x));
    tabs.order.current = sorted.map((box) => box.value);
    boxes.value = sorted.map((box) => ({ ...boxOf(box), value: box.value, disabled: box.disabled }));
  }, [boxes, boxOf, rtl, tabs.order, vertical]);
  const place = useEvent((id: string, disabled: boolean, event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    raw.current.set(id, { x, y, w: width, h: height, value: id, disabled });
    publish();
    settle();
  });
  const forget = useCallback((id: string) => { if (raw.current.delete(id)) publish(); }, [publish]);

  const list = useMemo<ListContextValue>(
    () => ({ paint, size, vertical, fullWidth, travel: animatedIndicator ? travel : null, hot, ground, place, forget }),
    [paint, size, vertical, fullWidth, animatedIndicator, travel, hot, ground, place, forget],
  );

  /* A swipe on the content carries the indicator toward the tab it is heading for. */
  const carried = useAnimatedStyle(() => {
    const from = boxes.value.find((box) => box.value === pullFrom.value), to = boxes.value.find((box) => box.value === pullTo.value);
    if (!from || !to || !pull.value) return { transform: [{ translateX: 0 }, { translateY: 0 }] };
    return {
      transform: [
        { translateX: (to.x + to.w / 2 - from.x - from.w / 2) * pull.value },
        { translateY: (to.y + to.h / 2 - from.y - from.h / 2) * pull.value },
      ],
    };
  });
  const stretched = useAnimatedStyle(() => {
    const from = boxes.value.find((box) => box.value === pullFrom.value), to = boxes.value.find((box) => box.value === pullTo.value);
    if (!from || !to || !pull.value || !from.w || !from.h) return { transform: [{ scaleX: 1 }, { scaleY: 1 }] };
    return { transform: [{ scaleX: 1 + pull.value * (to.w / from.w - 1) }, { scaleY: 1 + pull.value * (to.h / from.h - 1) }] };
  });

  const lead = paint.shape === "box" && !vertical ? paint.indicatorRadius : 0;
  const track = (
    <GestureDetector gesture={travel.gesture} touchAction={vertical ? "pan-x" : "auto"}>
      <View
        style={[
          vertical ? styles.column : styles.row,
          { gap: paint.gap, padding: paint.inset, paddingHorizontal: paint.inset + lead, borderRadius: paint.trackRadius, backgroundColor: paint.trackFill },
          fullWidth || vertical ? styles.grow : null,
        ]}
      >
        {glass ? <ControlGlass dye={paint.trackDye} radius={vertical ? paint.trackRadius : Math.min(paint.trackRadius, theme.size[size] / 2)} /> : null}
        {animatedIndicator ? (
          <View pointerEvents="none" {...directionProps("ltr")} style={[StyleSheet.absoluteFill, PHYSICAL]}>
            <Animated.View style={[StyleSheet.absoluteFill, carried]}>
              <Animated.View style={travel.indicatorStyle}>
                <Animated.View style={[StyleSheet.absoluteFill, stretched]}>
                  <Indicator paint={paint} vertical={vertical} rtl={rtl} />
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </View>
        ) : null}
        <ListContext.Provider value={list}>{children}</ListContext.Provider>
        {animatedIndicator ? <TravelDrop travel={travel} radius={Math.min(paint.indicatorRadius, tile / 2)} /> : null}
      </View>
    </GestureDetector>
  );

  const rule: ViewStyle | null = paint.rule === null ? null : {
    position: "absolute", backgroundColor: paint.ruleColor,
    ...(vertical
      ? { top: 0, bottom: 0, width: 1, ...(paint.rule === "after" ? { end: 0 } : { start: 0 }) }
      : { start: 0, end: 0, height: 1, ...(paint.rule === "after" ? { bottom: 0 } : { top: 0 }) }),
  };
  return (
    <View
      accessibilityRole={tabs.itemRole === "tab" ? "tablist" : "radiogroup"}
      {...props}
      ref={ref}
      style={[
        styles.list,
        fullWidth ? styles.stretch : vertical ? null : styles.hug,
        tabs.disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      {rule ? <View pointerEvents="none" style={rule} /> : null}
      {vertical ? track : (
        <ScrollView
          ref={scroller}
          horizontal
          requireToFail={travel.gesture}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => { view.current.offset = event.nativeEvent.contentOffset.x; }}
          onLayout={(event: LayoutChangeEvent) => {
            const resized = view.current.placed && view.current.width !== event.nativeEvent.layout.width;
            view.current.width = event.nativeEvent.layout.width;
            // After a rotation or a split the selected tab may be outside the new width.
            if (resized && autoScroll) reveal(value, "centre", false); else settle();
          }}
          onContentSizeChange={(width: number) => { view.current.content = width; settle(); }}
          style={[styles.scroller, room ? { marginHorizontal: -room.x, marginTop: -room.top, marginBottom: -room.bottom } : null]}
          contentContainerStyle={[fullWidth ? styles.grow : null, room ? { paddingHorizontal: room.x, paddingTop: room.top, paddingBottom: room.bottom } : null]}
        >
          {track}
        </ScrollView>
      )}
    </View>
  );
}

/** The drawing of the indicator. It fills its parent, which is the tab or the resting box on it. */
function Indicator({ paint, vertical, rtl, whole = false }: { paint: TabsPaint; vertical: boolean; rtl: boolean; whole?: boolean }) {
  const after = paint.side === "after";
  // Drawn in a left-to-right layer when it travels, so sides are physical there.
  const right = whole ? after : after !== rtl;
  const r = paint.indicatorRadius;
  if (paint.shape === "edge") {
    const line: ViewStyle = { backgroundColor: paint.indicatorFill, borderRadius: r };
    if (!whole) return <View style={[StyleSheet.absoluteFill, line]} />;
    return (
      <View
        style={[
          styles.absolute, line,
          vertical ? { top: 0, bottom: 0, width: LINE, ...(after ? { end: 0 } : { start: 0 }) } : { start: 0, end: 0, height: LINE, ...(after ? { bottom: 0 } : { top: 0 }) },
        ]}
      />
    );
  }
  if (paint.shape === "box") {
    const edge = paint.indicatorBorder ?? "transparent";
    const open: ViewStyle = vertical
      ? (whole
        ? { borderEndWidth: 0, borderStartStartRadius: r, borderEndStartRadius: r }
        : right ? { borderRightWidth: 0, borderTopLeftRadius: r, borderBottomLeftRadius: r } : { borderLeftWidth: 0, borderTopRightRadius: r, borderBottomRightRadius: r })
      : { borderBottomWidth: 0, borderTopLeftRadius: r, borderTopRightRadius: r };
    return <View style={[StyleSheet.absoluteFill, { backgroundColor: paint.indicatorFill, borderWidth: 1, borderColor: edge }, open]} />;
  }
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: paint.indicatorFill, borderRadius: r },
        paint.indicatorBorder ? { borderWidth: StyleSheet.hairlineWidth, borderColor: paint.indicatorBorder } : null,
        paint.indicatorShadow ? { boxShadow: paint.indicatorShadow } : null,
      ]}
    />
  );
}

/* Trigger */

export interface TabsTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  value: string;
  children?: ReactNode;
}

export function TabsTrigger({ value, disabled: ownDisabled, style, children, onPress, onLayout, accessibilityState, ...props }: TabsTriggerProps) {
  const theme = useTheme();
  const tabs = useTabs();
  const list = useContext(ListContext);
  if (!list) throw new Error("Virtari Tabs: TabsTrigger belongs inside <TabsList>.");
  const { paint, travel, forget, place } = list;
  const disabled = (ownDisabled ?? false) || tabs.disabled;
  const selected = tabs.value === value;
  // While the indicator is dragged, the tab under it reads as the selected one.
  const lit = list.hot === null ? selected : list.hot === value;
  const metrics = TABS_SIZES[list.size];
  // The selected color is for a label that lies on the fill. On its way the fill may still be beside the label, or gone clear.
  const lies = list.ground ? list.ground(value) : lit ? "fill" : "page";
  const ink = lies === "fill" ? paint.inkActive : lies === "between" || lit ? paint.inkRaised : paint.ink;
  const height = theme.size[list.size] - paint.inset * 2;
  const horizontalList = !list.vertical;

  // `travel` is a new object on every render of the list, its functions are not.
  const removeItem = travel?.removeItem;
  useEffect(() => () => { removeItem?.(value); forget(value); }, [removeItem, forget, value]);
  const content = useMemo(() => ({ color: ink, iconSize: metrics.icon, ownsIcons: true, text: theme.type(metrics.text, "medium") }), [ink, metrics, theme]);
  const choose = travel ? travel.onItemPress(value) : () => tabs.select(value);
  const measured = travel?.onItemLayout(value, disabled);

  return (
    <Pressable
      accessibilityRole={tabs.itemRole}
      {...props}
      disabled={disabled}
      accessibilityState={{ ...accessibilityState, ...(tabs.itemRole === "tab" ? { selected } : { checked: selected }) }}
      // React Native Web reads the state only from the aria props.
      {...(tabs.itemRole === "tab" ? { "aria-selected": selected } : { "aria-checked": selected })}
      scale="control"
      radius={paint.triggerRadius}
      ringInset
      onPress={composeHandlers(onPress, choose)}
      onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => { measured?.(event); place(value, disabled, event); })}
      style={(state) => [
        styles.trigger,
        {
          minHeight: height,
          gap: metrics.gap,
          paddingHorizontal: theme.space[metrics.padding],
          paddingVertical: theme.space[0.5],
          justifyContent: list.vertical ? "flex-start" : "center",
        },
        list.fullWidth && horizontalList ? styles.share : styles.keep,
        paint.triggerBorder ? { borderWidth: 1, borderColor: lit ? "transparent" : paint.triggerBorder } : null,
        // The list scrolls sideways from any other tab. From the selected one, sideways is the drag.
        Platform.OS === "web" && selected && travel && horizontalList ? ({ touchAction: "pan-y" } as ViewStyle) : null,
        disabled && !tabs.disabled ? { opacity: theme.opacity.disabled } : null,
        typeof style === "function" ? style(state) : style,
      ]}
    >
      {!travel && selected ? <Indicator paint={paint} vertical={list.vertical} rtl={tabs.rtl} whole /> : null}
      <ContentStyleContext.Provider value={content}>
        {controlText(children, { style: styles.label })}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

/* Content */

export interface TabsContentProps extends Omit<ViewProps, "ref" | "role"> {
  value: string;
  /** Keeps the panel mounted while another tab is open, so its state survives. */
  forceMount?: boolean;
  ref?: Ref<ViewRef>;
}

/** Set by `TabsPanels`, which lays its panels out as pages and decides what is visible. */
export const PanelsContext = createContext(false);

export function TabsContent({ value, forceMount = false, ...props }: TabsContentProps) {
  const tabs = useTabs();
  const paged = useContext(PanelsContext);
  const active = tabs.value === value;
  if (paged) return <View role="tabpanel" {...props} />;
  if (!active && !forceMount) return null;
  return tabs.swipe.enabled ? <SwipedPanel active={active} {...props} /> : <Panel active={active} {...props} />;
}

type PanelProps = Omit<TabsContentProps, "value" | "forceMount"> & { active: boolean; drag?: SharedValue<number>; width?: SharedValue<number> };

function SwipedPanel(props: PanelProps) {
  const { swipe } = useTabs();
  const width = useSharedValue(0);
  const { gesture, drag } = useContentSwipe({ enabled: props.active, order: null, threshold: swipe.threshold, maxOffset: swipe.maxOffset, width });
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <Panel {...props} drag={drag} width={width} />
    </GestureDetector>
  );
}

function Panel({ active, drag, width, style, children, onLayout, ref, ...props }: PanelProps) {
  const tabs = useTabs();
  const reduced = useReducedMotion();
  const { side, rtl } = tabs;
  const vertical = tabs.orientation === "vertical";
  const enter = useSharedValue(0);
  const shown = useSharedValue(1);

  // It arrives from the side its tab is on. Nothing plays before the first change.
  useEffect(() => {
    if (!active || side === 0) return;
    shown.value = 0;
    shown.value = fadeTo(1, "slow", "swift", reduced);
    if (reduced) return;
    enter.value = side * CONTENT_TRAVEL;
    enter.value = springTo(0, "settle");
  }, [active, side, reduced, enter, shown]);

  const moving = useAnimatedStyle(() => {
    const along = enter.value * (vertical || !rtl ? 1 : -1);
    return { opacity: shown.value, transform: [{ translateX: (vertical ? 0 : along) + (drag ? drag.value : 0) }, { translateY: vertical ? along : 0 }] };
  });
  return (
    <Animated.View
      role="tabpanel"
      {...props}
      ref={ref}
      aria-hidden={!active || undefined}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      accessibilityElementsHidden={!active}
      onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => { if (width) width.value = event.nativeEvent.layout.width; })}
      style={[vertical ? styles.fill : null, active ? null : styles.gone, style, moving]}
    >
      {children}
    </Animated.View>
  );
}

/* Web takes the direction from the attribute and rejects the style. */
const PHYSICAL: ViewStyle | null = Platform.OS === "web" ? null : { direction: "ltr" };

const styles = StyleSheet.create({
  sideBySide: { flexDirection: "row", alignItems: "flex-start" },
  list: { maxWidth: "100%" },
  hug: { alignSelf: "flex-start" },
  stretch: { alignSelf: "stretch" },
  scroller: { flexGrow: 0 },
  row: { flexDirection: "row", alignItems: "stretch" },
  column: { flexDirection: "column", alignItems: "stretch" },
  grow: { flexGrow: 1 },
  absolute: { position: "absolute" },
  trigger: { flexDirection: "row", alignItems: "center" },
  share: { flex: 1 },
  keep: { flexShrink: 0 },
  label: { flexShrink: 1, textAlign: "center" },
  fill: { flex: 1, minWidth: 0 },
  gone: { display: "none" },
});
