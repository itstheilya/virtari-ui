import { createContext, useContext, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type GestureResponderEvent, type TextProps, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import { ContentStyleContext, controlText, readableText, useContentStyle, useGlassMode, useReducedMotion, useRowCorner, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { fadeTo, mergeRefs, springTo, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { NAV_DOT, NAV_INDENT, NAV_PADDING, NAV_SIZES, navPaint, type NavPaint, type NavSubmenuMode } from "./Nav.tokens";
import { NavCloserContext, NavHostContext, NavLevelContext, NavSubmenuContext, isActivePath, useNavContext, type NavPlacement } from "./context";
import { useRailFade } from "./useRailFade";

const PaintContext = createContext<NavPaint | null>(null);

/* ── Parts ── */

export interface NavIconProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

export function NavIcon({ style, children, ref, ...props }: NavIconProps) {
  const content = useContentStyle();
  const color = useContext(PaintContext)?.icon ?? content.color;
  const value = useMemo(() => ({ ...content, color }), [content, color]);
  return (
    <View {...props} ref={ref} style={[{ minWidth: content.iconSize, alignItems: "center", flexShrink: 0 }, style]}>
      <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>
    </View>
  );
}

export type NavLabelProps = TextProps;

export function NavLabel({ children, style, ...props }: NavLabelProps) {
  const { collapsed, orientation } = useNavContext();
  const { shown } = useRailFade(collapsed);
  return (
    <Animated.View style={[orientation === "vertical" ? styles.fill : styles.shrink, shown]}>
      {controlText(children, { numberOfLines: 1, ...props, style })}
    </Animated.View>
  );
}

export interface NavBadgeProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

/** A count or a short word. In a rail it becomes a dot on the icon, and is still read out. */
export function NavBadge({ style, children, ref, ...props }: NavBadgeProps) {
  const theme = useTheme();
  const { collapsed, size } = useNavContext();
  const solid = useContext(PaintContext)?.solid;
  const value = useMemo(() => ({ color: theme.color.primaryText, iconSize: 14, text: theme.type("xs", "medium") }), [theme]);
  if (collapsed) {
    return (
      <View
        ref={ref}
        pointerEvents="none"
        style={{
          position: "absolute",
          start: NAV_PADDING + NAV_SIZES[size].icon - NAV_DOT / 2,
          top: (theme.size[NAV_SIZES[size].height] - NAV_SIZES[size].icon - NAV_DOT) / 2,
          width: NAV_DOT, height: NAV_DOT, borderRadius: NAV_DOT / 2, backgroundColor: solid ? theme.color.onPrimary : theme.color.primarySolid,
        }}
      />
    );
  }
  return (
    <View {...props} ref={ref} style={[{ flexShrink: 0, minWidth: 20, paddingHorizontal: theme.space[1.5], alignItems: "center", borderRadius: theme.radius.badge, backgroundColor: theme.color.primaryBg }, style]}>
      <ContentStyleContext.Provider value={value}>{controlText(children)}</ContentStyleContext.Provider>
    </View>
  );
}

/** Turns over while the submenu is open. `NavItem` adds it by itself. */
export function NavChevron() {
  const { size, collapsed } = useNavContext();
  const open = useContext(NavSubmenuContext)?.open ?? false;
  const color = useContext(PaintContext)?.icon;
  const reduced = useReducedMotion();
  const { shown } = useRailFade(collapsed);
  const turn = useDerivedValue(() => springTo(open ? 180 : 0, "settle", reduced));
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Animated.View style={[styles.fixed, shown]}>
      <Animated.View style={style}>
        <ContentStyleContext.Provider value={{ color }}><Icon icon={IconChevronDown} size={NAV_SIZES[size].icon - 4} stroke={2} /></ContentStyleContext.Provider>
      </Animated.View>
    </Animated.View>
  );
}

/* ── Row: what a link and a trigger share ── */

interface RowProps extends Omit<PressableProps, "children" | "style"> {
  active: boolean;
  children?: ReactNode;
  style?: PressableProps["style"];
}

function Row({ active, disabled, asChild, children, style, accessibilityState, accessibilityLabel, ...props }: RowProps) {
  const theme = useTheme();
  const { variant, size, orientation, collapsed, tree, itemRadius } = useNavContext();
  const level = useContext(NavLevelContext);
  const glass = useGlassMode();
  const vertical = orientation === "vertical";
  const metrics = NAV_SIZES[size];
  const indent = collapsed ? 0 : level * NAV_INDENT + (tree && level ? 6 : 0);
  const own = navPaint(theme, variant, { current: active, pressed: false, disabled: !!disabled }, glass).radius;
  const row = useRowCorner(own);
  // An underlined item has no corner of its own.
  const radius = own ? itemRadius ?? row : 0;
  const paintOf = (pressed: boolean) => ({ ...navPaint(theme, variant, { current: active, pressed, disabled: !!disabled }, glass), radius });
  return (
    <Pressable
      {...props}
      asChild={asChild}
      disabled={disabled}
      scale={vertical ? "wide" : "control"}
      ringInset={vertical}
      radius={radius}
      // Without its label the row needs the words said for it.
      accessibilityLabel={accessibilityLabel ?? (collapsed ? readableText(children) || undefined : undefined)}
      accessibilityState={{ ...accessibilityState, selected: active || undefined }}
      style={(state) => {
        const paint = paintOf(state.pressed || state.hovered);
        return [
          {
            flexDirection: "row", alignItems: "center", gap: metrics.gap,
            // Along a bar the item is as high as the bar, so its mark reaches the bar's own line.
            flexGrow: vertical ? undefined : 1,
            minHeight: theme.size[metrics.height], paddingVertical: theme.space[1], paddingEnd: NAV_PADDING, paddingStart: NAV_PADDING + indent,
            borderRadius: paint.radius, backgroundColor: paint.background, boxShadow: paint.shadow,
          },
          paint.border ? { borderWidth: 1, borderColor: paint.border, paddingStart: NAV_PADDING + indent - 1, paddingEnd: NAV_PADDING - 1 } : null,
          vertical ? styles.clip : null,
          typeof style === "function" ? style(state) : style,
        ];
      }}
    >
      {asChild ? children : (state) => <Body paint={paintOf(state.pressed || state.hovered)} current={active}>{children}</Body>}
    </Pressable>
  );
}

function Body({ paint, current, children }: { paint: NavPaint; current: boolean; children?: ReactNode }) {
  const theme = useTheme();
  const { size, variant } = useNavContext();
  const metrics = NAV_SIZES[size];
  const value = useMemo(() => ({
    color: paint.ink, iconSize: metrics.icon, ownsIcons: true, text: theme.type(metrics.text, variant === "none" && current ? "bold" : "medium"),
  }), [paint.ink, metrics, theme, variant, current]);
  return (
    <PaintContext.Provider value={paint}>
      <ContentStyleContext.Provider value={value}>
        {controlText(children, { numberOfLines: 1 })}
        {paint.mark ? <Mark shown={current} paint={paint} /> : null}
      </ContentStyleContext.Provider>
    </PaintContext.Provider>
  );
}

/** The line or dot under the current item. It grows from its middle. */
function Mark({ shown, paint }: { shown: boolean; paint: NavPaint }) {
  const reduced = useReducedMotion();
  const { variant } = useNavContext();
  const size = useDerivedValue(() => (shown ? springTo(1, "settle", reduced) : fadeTo(0, "fast")));
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, size.value),
    transform: [{ scaleX: variant === "tab" ? 1 : size.value }, { scaleY: variant === "tab" || variant === "dot" ? size.value : 1 }],
  }));
  return <Animated.View pointerEvents="none" style={[{ position: "absolute", bottom: 0, transformOrigin: "bottom" }, paint.mark, style]} />;
}

/* ── Link and trigger ── */

export interface NavLinkProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  /** Compared with `currentPath`, and handed to the `Nav`'s `onNavigate`. */
  href?: string;
  /** Wins over the comparison. */
  active?: boolean;
  children?: ReactNode;
}

/** Goes somewhere. For a router's own link, wrap this one: `<Link href="/a" asChild><NavLink>…</NavLink></Link>`. */
export function NavLink({ href, active, onPress, ...props }: NavLinkProps) {
  const { currentPath, matchStrategy, onNavigate } = useNavContext();
  const close = useContext(NavCloserContext);
  const host = useContext(NavHostContext);
  const current = active ?? isActivePath(href, currentPath, matchStrategy);
  const follow = (event: GestureResponderEvent) => {
    onPress?.(event);
    if (event?.defaultPrevented) return;
    if (href) onNavigate?.(href);
    close?.();
    host?.onFollow?.();
  };
  return <Row accessibilityRole="link" {...props} {...currentPage(current)} active={current} onPress={follow} />;
}

const currentPage = (current: boolean) => (Platform.OS === "web" && current ? { "aria-current": "page" } : null);

export interface NavTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  /** One of the pages inside is the current one. */
  active?: boolean;
  children?: ReactNode;
}

/** Opens and closes the submenu of the `NavItem` around it. */
export function NavTrigger({ active = false, onPress, accessibilityState, ref, ...props }: NavTriggerProps) {
  const submenu = useContext(NavSubmenuContext);
  return (
    <Row
      accessibilityRole="button"
      {...props}
      ref={submenu ? mergeRefs(submenu.triggerRef, ref) : ref}
      active={active}
      accessibilityState={{ ...accessibilityState, expanded: submenu?.open }}
      {...(Platform.OS === "web" && submenu ? { "aria-expanded": submenu.open } : null)}
      onPress={(event) => {
        onPress?.(event);
        if (!event?.defaultPrevented) submenu?.setOpen(!submenu.open);
      }}
    />
  );
}

/* ── Item ── */

export interface NavItemProps extends Omit<ViewProps, "children" | "ref" | "role"> {
  href?: string;
  onPress?: (event: GestureResponderEvent) => void;
  label?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  /** A `NavSubmenu` or `NavMega`. The item becomes a trigger for it. */
  submenu?: ReactNode;
  /** Defaults to the `Nav`'s `submenu`. A rail always uses popovers. */
  submenuMode?: NavSubmenuMode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Side of the trigger a popover opens on. */
  placement?: NavPlacement;
  /** Title of the popover in a rail. Defaults to `label`. */
  popoverHeading?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  /** Your own `NavLink`, or a `NavTrigger` with a `NavSubmenu`, in place of the props above. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function NavItem({
  href, onPress, label, icon, badge, submenu, submenuMode, open: ownOpen, defaultOpen = false, onOpenChange, placement, popoverHeading,
  active, disabled, children, ref, accessibilityLabel, ...props
}: NavItemProps) {
  const nav = useNavContext();
  const outer = useContext(NavCloserContext);
  const baseMode = submenuMode ?? nav.submenuMode;
  const mode = nav.collapsed ? "popover" : baseMode;
  // A list unfolded in the sidebar is still unfolded after a visit to the rail, and never pops up in it.
  const [inline, setInline] = useControllableState({ value: ownOpen, defaultValue: defaultOpen, onChange: onOpenChange });
  const [floating, setFloating] = useState(false);
  const popover = mode === "popover" && ownOpen === undefined;
  const open = popover ? floating : inline;
  const triggerRef = useRef<ViewRef | null>(null);

  const context = useMemo(() => ({
    open, mode, baseMode, placement, triggerRef, heading: nav.collapsed ? popoverHeading ?? label : undefined,
    setOpen: (next: boolean) => {
      if (!popover) { setInline(next); return; }
      setFloating(next);
      onOpenChange?.(next);
    },
  }), [open, mode, baseMode, placement, nav.collapsed, popoverHeading, label, popover, setInline, onOpenChange]);
  const { setOpen } = context;
  const closer = useMemo(() => (mode === "popover" ? () => { setOpen(false); outer?.(); } : outer), [mode, setOpen, outer]);

  const body = (
    <>
      {icon != null ? <NavIcon>{icon}</NavIcon> : null}
      {label != null ? <NavLabel>{label}</NavLabel> : null}
      {badge != null ? <NavBadge>{badge}</NavBadge> : null}
      {submenu != null ? <NavChevron /> : null}
    </>
  );
  // Written out, because the fragment above hides the words from a rail's label.
  const words = accessibilityLabel ?? (nav.collapsed ? [readableText(label), readableText(badge)].filter(Boolean).join(", ") || undefined : undefined);
  return (
    <NavSubmenuContext.Provider value={context}>
      <NavCloserContext.Provider value={closer}>
        <View {...props} ref={ref} role="listitem">
          {children ?? (submenu != null
            ? <><NavTrigger active={active} disabled={disabled} accessibilityLabel={words} onPress={onPress}>{body}</NavTrigger>{submenu}</>
            : <NavLink href={href} active={active} disabled={disabled} accessibilityLabel={words} onPress={onPress}>{body}</NavLink>)}
        </View>
      </NavCloserContext.Provider>
    </NavSubmenuContext.Provider>
  );
}

const styles = StyleSheet.create({
  // Hugging the start keeps words on the reading side whatever language they are in.
  fill: { flex: 1, minWidth: 0, alignItems: "flex-start" },
  shrink: { flexShrink: 1, minWidth: 0 },
  fixed: { flexShrink: 0 },
  clip: { overflow: "hidden" },
});
