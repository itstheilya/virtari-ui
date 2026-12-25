import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent, type LayoutRectangle, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BaseText, ContentStyleContext, Surface, directionProps, useCorner, useDirection, useGlassLens, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable, useWindowClass, type PressableProps } from "@virtari-packages/native-primitives";
import { DROP_BAR, TravelDrop, useTravel, type TravelBox } from "@virtari-packages/native-travel";
import { composeHandlers, springTo, type ViewRef } from "@virtari-packages/native-utils";
import {
  BADGE, BOTTOM_NAV_SIZES, FAB, FLOAT_MARGIN, LENS, PILL_REACH, RAIL_WIDTH, UNDERLINE, bottomNavPaint, RAIL_RADIUS, fabPaint,
  type BottomNavFabColor, type BottomNavSize, type BottomNavVariant,
} from "./BottomNav.tokens";
import { BottomNavContext, matchesCurrent, useBottomNav, type BottomNavContextValue, type BottomNavLayout, type BottomNavMatchStrategy } from "./context";

export type BottomNavPosition = "fixed" | "static";

/**
 * The shape the navigation takes in this window. `auto` is a rail down the start edge from 600 points wide,
 * a low bar with labels beside the icons in a window under 480 points high, and the bar otherwise.
 * Use it to pad the page: the bottom for `bar` and `compact`, the start side for `rail`.
 */
export function useBottomNavLayout(layout: "auto" | BottomNavLayout = "auto"): BottomNavLayout {
  const { size, short } = useWindowClass();
  return layout !== "auto" ? layout : short ? "compact" : size === "compact" ? "bar" : "rail";
}

export interface BottomNavProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: BottomNavVariant;
  /** Default `auto`, which follows the window: see `useBottomNavLayout`. `bar` keeps it along the bottom everywhere. */
  layout?: "auto" | BottomNavLayout;
  /** Every size keeps a 44 point target. */
  size?: BottomNavSize;
  /** `fixed` pins the bar to the bottom of its parent, or a rail to its start edge. `static` leaves it in the layout. */
  position?: BottomNavPosition;
  /** The current route. An item whose `href` matches is the active one. */
  currentPath?: string;
  matchStrategy?: BottomNavMatchStrategy;
  /** Keeps the items above the home indicator. Default true. */
  safeArea?: boolean;
  /** The mark slides between items. `material`, `floating` and `underline` have one. */
  animatedIndicator?: boolean;
  /** The mark can be picked up and dropped on another item, which presses it. Default true. */
  draggable?: boolean;
  elevated?: boolean;
  /** Slides the bar out of view. Pair with `useAutoHide`. */
  hidden?: boolean;
  ref?: Ref<ViewRef>;
}

interface Item { active: boolean; disabled: boolean; press: () => void }

export function BottomNav({
  variant = "material", layout: wanted = "auto", size = "md", position = "fixed", currentPath, matchStrategy = "exact", safeArea = true,
  animatedIndicator = true, draggable = true, elevated = false, hidden = false, accessibilityLabel = "Bottom navigation",
  style, children, ref, ...props
}: BottomNavProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const rtl = useDirection() === "rtl";
  const layout = useBottomNavLayout(wanted);
  const rail = layout === "rail";
  // Where the mode has a lens, the mark is a soft pill as wide as its item, which lifts into the lens.
  const glassy = useGlassLens() !== null;
  const corner = useCorner(RAIL_RADIUS);
  const paint = bottomNavPaint(theme, variant, glassy, rail ? corner : undefined);
  const floating = variant === "floating";
  const marked = animatedIndicator && paint.mark !== "none";
  const iconSize = BOTTOM_NAV_SIZES[size].icon;

  const items = useRef(new Map<string, Item>());
  const [active, setActive] = useState<string | null>(null);
  const setItem = useCallback((id: string, item: Item | null) => {
    if (item) items.current.set(id, item); else items.current.delete(id);
    let now: string | null = null;
    for (const [key, entry] of items.current) if (entry.active) { now = key; break; }
    setActive(now);
  }, []);
  const press = useCallback((id: string) => items.current.get(id)?.press(), []);

  const travel = useTravel({
    value: marked ? active : null, onSelect: press, draggable: draggable && marked, orientation: rail ? "vertical" : "horizontal",
    boxOf: paint.mark !== "underline" ? (paint.wide && !rail ? reaching : undefined) : !rail ? underline : rtl ? sidelineRight : sideline,
    lens: paint.mark !== "underline", near: LENS.near, hang: LENS.hang,
  });
  const { hot } = travel;

  /* The mark hugs the icon or spans part of the item, so its box is built from both measurements. */
  const parts = useRef(new Map<string, { item?: LayoutRectangle; icon?: LayoutRectangle }>());
  const { onItemLayout } = travel;
  const place = useCallback((id: string, part: "item" | "icon", box: LayoutRectangle) => {
    const entry = parts.current.get(id) ?? {};
    entry[part] = box;
    parts.current.set(id, entry);
    const { item, icon } = entry;
    if (!item || !icon) return;
    // The pill is told its own box, which is also what a finger grabs. The other marks are grabbed by the whole item.
    // Beside its label the icon is off centre, so the pill takes the whole item.
    const mark = paint.mark === "pill" && layout !== "compact" && !paint.wide
      ? { x: item.x + icon.x + icon.width / 2 - iconSize / 2 - PILL_REACH.x, y: item.y + icon.y, width: iconSize + PILL_REACH.x * 2, height: icon.height }
      : item;
    onItemLayout(id, items.current.get(id)?.disabled)({ nativeEvent: { layout: mark } } as LayoutChangeEvent);
  }, [iconSize, onItemLayout, paint.mark, paint.wide, layout]);

  const context = useMemo<BottomNavContextValue>(
    () => ({ variant, layout, size, currentPath, matchStrategy, travel: marked ? travel : null, hot, setItem, place }),
    [variant, layout, size, currentPath, matchStrategy, marked, travel, hot, setItem, place],
  );

  /* Hiding */
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const away = useSharedValue(hidden ? 1 : 0);
  useEffect(() => { away.value = springTo(hidden ? 1 : 0, hidden ? "quick" : "slide", reduced); }, [away, hidden, reduced]);
  const below = (floating ? Math.max(insets.bottom, FLOAT_MARGIN.bottom) : 0);
  const beside = floating ? FLOAT_MARGIN.side : 0;
  const sliding = useAnimatedStyle(() => ({
    transform: [rail
      ? { translateX: away.value * (width + beside + theme.space[4]) * (rtl ? 1 : -1) }
      : { translateY: away.value * (height + below + theme.space[4]) }],
  }), [rail, rtl, width, beside, height, below, theme]);
  // The physical side the rail sits on. A notch does not change sides with the reading direction.
  const near = safeArea ? (rtl ? insets.right : insets.left) : 0;
  const top = safeArea ? insets.top : 0, bottom = safeArea ? insets.bottom : 0;

  const landmark = Platform.OS === "web" ? "navigation" : "tablist";
  return (
    <Animated.View
      ref={ref}
      pointerEvents={hidden ? "none" : "box-none"}
      aria-hidden={hidden || undefined}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      accessibilityElementsHidden={hidden}
      onLayout={(event) => { setHeight(event.nativeEvent.layout.height); setWidth(event.nativeEvent.layout.width); }}
      style={[
        rail ? (position === "fixed" ? styles.fixedRail : styles.staticRail) : position === "fixed" ? styles.fixed : null,
        rail ? { width: RAIL_WIDTH + (floating ? 0 : near) } : null,
        !floating ? null : rail
          ? { marginStart: Math.max(near, FLOAT_MARGIN.side), marginTop: Math.max(top, FLOAT_MARGIN.bottom), marginBottom: Math.max(bottom, FLOAT_MARGIN.bottom) }
          : { marginHorizontal: safeArea ? Math.max(FLOAT_MARGIN.side, insets.left, insets.right) : FLOAT_MARGIN.side, marginBottom: safeArea ? below : FLOAT_MARGIN.bottom },
        { zIndex: theme.layer.banner },
        style,
        sliding,
      ]}
    >
      <Surface
        {...props}
        role="navigation"
        radius={paint.barRadius}
        flat={!elevated && !floating}
        flush={!floating}
        interactive
        accessibilityRole={landmark as "tablist"}
        accessibilityLabel={accessibilityLabel}
        style={[
          elevated && !floating ? { boxShadow: theme.shadow.lg } : null,
          floating ? null : { [rail ? "borderEndWidth" : "borderTopWidth"]: 1, borderColor: theme.color.borderMuted },
          rail
            ? [styles.fill, floating ? null : { paddingTop: top, paddingBottom: bottom, paddingStart: near }]
            : { paddingBottom: safeArea && !floating ? insets.bottom : 0, paddingHorizontal: floating || !safeArea ? 0 : Math.max(insets.left, insets.right) },
        ]}
      >
        {paint.wash ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: paint.barRadius, backgroundColor: paint.wash }]} /> : null}
        <GestureDetector gesture={travel.gesture} touchAction={rail ? "pan-x" : "pan-y"}>
          <View
            key={`${variant}-${size}-${layout}`}
            style={rail
              ? [styles.rail, { paddingVertical: paint.inset, paddingHorizontal: theme.space[1], gap: theme.space[2] }]
              : [styles.track, { minHeight: theme.size[layout === "compact" ? "lg" : BOTTOM_NAV_SIZES[size].height], paddingHorizontal: paint.inset, paddingVertical: theme.space[1], gap: theme.space[1] }]}
          >
            {marked ? (
              <View pointerEvents="none" {...directionProps("ltr")} style={[StyleSheet.absoluteFill, PHYSICAL]}>
                <Animated.View style={[{ backgroundColor: paint.markFill, borderRadius: paint.markRadius, boxShadow: paint.markShadow }, travel.indicatorStyle]} />
              </View>
            ) : null}
            <BottomNavContext.Provider value={context}>{children}</BottomNavContext.Provider>
            {marked ? <TravelDrop travel={travel} radius={paint.markRadius} growth={DROP_BAR} /> : null}
          </View>
        </GestureDetector>
      </Surface>
    </Animated.View>
  );
}

/** In a rail the line runs down the edge of the screen. Boxes are measured from the physical left. */
const sideline = (item: TravelBox): TravelBox => ({ x: 0, y: item.y + (item.h * (1 - UNDERLINE.span)) / 2, w: UNDERLINE.thickness, h: item.h * UNDERLINE.span });
const sidelineRight = (item: TravelBox): TravelBox => ({ ...sideline(item), x: item.x + item.w - UNDERLINE.thickness });
/** The pill of a bar of glass reaches a little past its item at each side. */
const reaching = (item: TravelBox): TravelBox => ({ ...item, x: item.x - LENS.over, w: item.w + LENS.over * 2 });
/** A short line along the top edge of the bar. */
const underline = (item: TravelBox): TravelBox => ({ x: item.x + (item.w * (1 - UNDERLINE.span)) / 2, y: 0, w: item.w * UNDERLINE.span, h: UNDERLINE.thickness });

/* Item */

export interface BottomNavItemProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild" | "onPress"> {
  /** Also runs, without an event, when the mark is dragged onto this item and let go. */
  onPress?: (event?: GestureResponderEvent) => void;
  /** The route this item stands for. It is only compared with `currentPath`; navigate in `onPress`. */
  href?: string;
  icon: ReactNode;
  label?: string;
  /** `true` is a dot, a number is a count, anything else is drawn as given. */
  badge?: ReactNode | number | boolean;
  /** What a count means, added to the item's spoken name. Default `{count} unread`. */
  badgeLabel?: string;
  /** Wins over the `currentPath` match. */
  active?: boolean;
}

export function BottomNavItem({
  href, icon, label, badge, badgeLabel, active: ownActive, disabled = false, onPress, onLayout, accessibilityLabel, accessibilityState, style, ...props
}: BottomNavItemProps) {
  const theme = useTheme();
  const { variant, layout, size, currentPath, matchStrategy, travel, hot, setItem, place } = useBottomNav();
  const id = useId();
  const corner = useCorner(RAIL_RADIUS);
  const paint = bottomNavPaint(theme, variant, useGlassLens() !== null, layout === "rail" ? corner : undefined);
  const metrics = BOTTOM_NAV_SIZES[size];
  const active = ownActive ?? matchesCurrent(href, currentPath, matchStrategy);
  // While the mark is dragged, the item under it reads as the active one.
  const lit = hot === null ? active : hot === id;
  const ink = disabled ? theme.color.textDisabled : lit ? paint.inkActive : paint.ink;

  const pressed = useRef(onPress);
  pressed.current = onPress;
  const tap = useRef<GestureResponderEvent | undefined>(undefined);
  useEffect(() => {
    setItem(id, { active, disabled, press: () => { pressed.current?.(tap.current); tap.current = undefined; } });
  }, [id, active, disabled, setItem]);
  useEffect(() => () => setItem(id, null), [id, setItem]);
  const removeItem = travel?.removeItem;
  useEffect(() => () => removeItem?.(id), [id, removeItem]);

  const count = typeof badge === "number" ? badge : null;
  const words = [accessibilityLabel ?? label, count === null ? null : badgeLabel ?? `${count} unread`].filter(Boolean).join(", ");
  const content = useMemo(() => ({ color: ink, ownsIcons: true, iconSize: metrics.icon }), [ink, metrics.icon]);
  const web = Platform.OS === "web";
  // Through the mark, which drops the press a browser reports when a drag ends.
  const guarded = travel?.onItemPress(id);

  return (
    <Pressable
      accessibilityRole={web ? (href ? "link" : "button") : "tab"}
      {...props}
      {...(web ? { "aria-current": active ? "page" : undefined } : null)}
      disabled={disabled}
      accessibilityLabel={words || undefined}
      accessibilityState={{ ...accessibilityState, selected: active }}
      scale="control"
      radius={paint.itemRadius}
      ringInset
      onPress={guarded ? (event) => { tap.current = event; guarded(); } : onPress}
      onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => place(id, "item", event.nativeEvent.layout))}
      style={(state) => [
        layout === "rail" ? [styles.railItem, { minHeight: theme.size[metrics.height] }] : layout === "compact" ? styles.compactItem : styles.item,
        { gap: layout === "compact" ? theme.space[2] : variant === "ios" ? theme.space[0.5] : theme.space[1], paddingHorizontal: theme.space[2], paddingVertical: theme.space[0.5] },
        variant === "ios" && (state.pressed || state.hovered) && !active ? { backgroundColor: theme.color.hover } : null,
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <ContentStyleContext.Provider value={content}>
        <View
          onLayout={(event) => place(id, "icon", event.nativeEvent.layout)}
          // Beside the icon, a count needs room before the label starts.
          style={[styles.icon, { minWidth: metrics.icon, height: metrics.icon + PILL_REACH.y * 2 }, layout === "compact" && count !== null ? { marginEnd: theme.space[2] } : null]}
        >
          {icon}
          {badge == null || badge === false ? null : (
            <View pointerEvents="none" style={[styles.badge, { marginStart: metrics.icon / 2 - BADGE.dot }]}>
              {badge === true ? <BottomNavBadge dot /> : count === null ? badge : <BottomNavBadge count={count} />}
            </View>
          )}
        </View>
        {label == null ? null : (
          <BaseText numberOfLines={1} style={[theme.type(layout === "compact" ? "sm" : metrics.text, lit ? "semibold" : "medium", "tight"), layout === "compact" ? styles.besideLabel : styles.label]}>{label}</BaseText>
        )}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

/* Badge */

export interface BottomNavBadgeProps extends Omit<ViewProps, "ref"> {
  dot?: boolean;
  count?: number;
  /** Counts above it read `99+`. */
  max?: number;
  children?: ReactNode;
}

export function BottomNavBadge({ dot = false, count, max = 99, style, children, ...props }: BottomNavBadgeProps) {
  const theme = useTheme();
  const bare = dot || (children == null && count == null);
  const side = bare ? BADGE.dot : BADGE.size;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      {...props}
      style={[
        styles.badgeBody,
        { minWidth: side + BADGE.ring * 2, height: side + BADGE.ring * 2, borderRadius: theme.radius.full, borderWidth: BADGE.ring, borderColor: theme.surface.navigation.solid, backgroundColor: theme.color.dangerSolid },
        bare ? null : { paddingHorizontal: theme.space[1] },
        style,
      ]}
    >
      {bare ? null : (
        <BaseText maxFontSizeMultiplier={1.3} style={[theme.type(BADGE.text, "semibold", 1.2), { color: theme.color.onDanger }]}>
          {children ?? (count! > max ? `${max}+` : String(count))}
        </BaseText>
      )}
    </View>
  );
}

/* Fab */

export interface BottomNavFabProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  icon: ReactNode;
  /** The spoken name. */
  label: string;
  color?: BottomNavFabColor;
}

/** The one main action, raised out of the bar between the items. */
export function BottomNavFab({ icon, label, color = "primary", style, ...props }: BottomNavFabProps) {
  const theme = useTheme();
  const { layout } = useBottomNav();
  const ink = fabPaint(theme, color, false).ink;
  const content = useMemo(() => ({ color: ink, ownsIcons: true, iconSize: FAB.icon }), [ink]);
  return (
    // The lift is on the slot: the button's own press spring would replace a transform given to it.
    <View style={layout === "rail" ? styles.fabRail : [styles.fabSlot, layout === "bar" ? styles.lifted : null]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        {...props}
        scale="icon"
        light={ink}
        radius={theme.radius.full}
        style={(state) => [
          styles.fab,
          // A rail has room for it, and a low bar no room above: it sits in line there.
          layout === "compact" ? { width: theme.size.md, height: theme.size.md } : null,
          { backgroundColor: fabPaint(theme, color, state.pressed || state.hovered).fill, boxShadow: theme.shadow.lg },
          props.disabled ? { opacity: theme.opacity.disabled } : null,
          typeof style === "function" ? style(state) : style,
        ]}
      >
        <ContentStyleContext.Provider value={content}>{icon}</ContentStyleContext.Provider>
      </Pressable>
    </View>
  );
}

/* Web takes the direction from the attribute and rejects the style. */
const PHYSICAL: ViewStyle | null = Platform.OS === "web" ? null : { direction: "ltr" };

const styles = StyleSheet.create({
  fixed: { position: "absolute", start: 0, end: 0, bottom: 0 },
  fixedRail: { position: "absolute", start: 0, top: 0, bottom: 0 },
  staticRail: { alignSelf: "stretch" },
  fill: { flex: 1 },
  track: { flexDirection: "row", alignItems: "stretch" },
  rail: { flex: 1, alignItems: "stretch", justifyContent: "center" },
  item: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center" },
  railItem: { minWidth: 0, alignItems: "center", justifyContent: "center" },
  compactItem: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  besideLabel: { flexShrink: 1 },
  fabRail: { alignItems: "center", justifyContent: "center" },
  lifted: { transform: [{ translateY: -FAB.lift }] },
  icon: { alignItems: "center", justifyContent: "center" },
  label: { maxWidth: "100%", textAlign: "center" },
  badge: { position: "absolute", top: 0, start: "50%" },
  badgeBody: { alignItems: "center", justifyContent: "center" },
  fabSlot: { width: FAB.size, alignItems: "center", justifyContent: "center" },
  fab: { width: FAB.size, height: FAB.size, alignItems: "center", justifyContent: "center" },
});
