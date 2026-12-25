import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode, type Ref } from "react";
import { ScrollView, View, useWindowDimensions, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { BaseText, Surface, innerRadius, readableText, useTheme } from "@virtari-packages/native-core";
import { Collapse, Overlay, useAnchor, usePresence, type AnchorAlign, type AnchorSide } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { NAV_INDENT, NAV_MEGA_COLUMN, NAV_PADDING, NAV_PANEL_WIDTH, NAV_SIZES } from "./Nav.tokens";
import { NavCloserContext, NavContext, NavHostContext, NavLevelContext, NavSubmenuContext, useNavContext, type NavContextValue } from "./context";
import { sectionHeader } from "./useRailFade";

const MegaCellContext = createContext<number | undefined>(undefined);

function useSubmenuContext(part: string) {
  const context = useContext(NavSubmenuContext);
  if (!context) throw new Error(`<${part}> must be inside <NavItem>.`);
  return context;
}

/* ── Popover shared by NavSubmenu and NavMega ── */

function Panel({ children, width, minWidth, padding, align }: { children: ReactNode; width?: number; minWidth?: number; padding: number; align?: AnchorAlign }) {
  const submenu = useSubmenuContext("NavSubmenu");
  const { open, setOpen, triggerRef, heading } = submenu;
  const nav = useNavContext();
  const closer = useContext(NavCloserContext);
  const host = useContext(NavHostContext);
  const theme = useTheme();
  const [side, ownAlign] = (submenu.placement ?? (nav.collapsed ? "end-start" : "bottom-start")).split("-") as [AnchorSide, AnchorAlign | undefined];
  const anchor = useAnchor({ open, side, align: align ?? ownAlign ?? "center" });
  useLayoutEffect(() => { anchor.triggerRef.current = triggerRef.current; });
  const { mounted, progress, opacity } = usePresence(open, { spring: "settle", exit: 120, ready: anchor.ready });
  const motion = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: 0.92 + 0.08 * progress.value }] }));
  // A panel hosts a plain list whatever the bar outside looks like, and lists in it unfold in place.
  const inside = useMemo<NavContextValue>(
    () => ({ ...nav, orientation: "vertical", submenuMode: "inline", collapsed: false, variant: "ghost", itemRadius: innerRadius(theme.radius.surface, padding) }),
    [nav, theme, padding],
  );
  if (!mounted) return null;
  return (
    <Overlay open={open} onDismiss={() => setOpen(false)} modal layer={theme.layer.dropdown} triggerRef={triggerRef}>
      <Animated.View onLayout={anchor.onContentLayout} style={[anchor.style, { width, minWidth }, motion]}>
        <Surface role="overlay" radius={theme.radius.surface} style={{ flexShrink: 1 }}>
          <NavContext.Provider value={inside}>
            <NavHostContext.Provider value={host ? { onFollow: host.onFollow } : null}>
              <NavCloserContext.Provider value={closer}>
                <NavLevelContext.Provider value={0}>
                  <ScrollView style={{ flexShrink: 1, flexGrow: 0 }} contentContainerStyle={{ padding, gap: theme.space[1] }} bounces={false} keyboardShouldPersistTaps="handled">
                    {heading != null ? (
                      <View style={{ paddingHorizontal: NAV_PADDING, paddingVertical: theme.space[1.5], alignItems: "flex-start" }}>
                        <BaseText {...sectionHeader} style={theme.type("sm", "semibold")}>{heading}</BaseText>
                      </View>
                    ) : null}
                    {children}
                  </ScrollView>
                </NavLevelContext.Provider>
              </NavCloserContext.Provider>
            </NavHostContext.Provider>
          </NavContext.Provider>
        </Surface>
      </Animated.View>
    </Overlay>
  );
}

/* ── NavSubmenu ── */

export interface NavSubmenuProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

/** The list under a `NavItem`: unfolds in place, or opens as a popover. */
export function NavSubmenu({ style, children, ref, ...props }: NavSubmenuProps) {
  const theme = useTheme();
  const { open, mode, baseMode } = useSubmenuContext("NavSubmenu");
  const { tree, size } = useNavContext();
  const level = useContext(NavLevelContext);
  const content = <View {...props} ref={ref} style={style}>{children}</View>;
  if (mode === "popover" && baseMode === "popover") return <Panel minWidth={NAV_PANEL_WIDTH} padding={theme.space[2]}>{content}</Panel>;
  return (
    <>
      <Collapse open={open && mode === "inline"}>
        <NavLevelContext.Provider value={level + 1}>
          <View style={{ paddingTop: theme.space[1] }}>
            {tree ? (
              <View pointerEvents="none" style={{ position: "absolute", top: theme.space[1], bottom: 0, width: 1, start: NAV_PADDING + level * NAV_INDENT + NAV_SIZES[size].icon / 2, backgroundColor: theme.color.border }} />
            ) : null}
            {content}
          </View>
        </NavLevelContext.Provider>
      </Collapse>
      {mode === "popover" ? <Panel minWidth={NAV_PANEL_WIDTH} padding={theme.space[2]}>{content}</Panel> : null}
    </>
  );
}

/* ── NavMega ── */

export interface NavMegaProps extends Omit<ViewProps, "ref"> {
  /** Columns when there is room for them. A phone shows fewer. Default 3. */
  columns?: number;
  /** `popover` belongs to the trigger, `full-bleed` spans the screen. */
  layout?: "popover" | "full-bleed";
  ref?: Ref<ViewRef>;
}

/** A panel of free-form content in columns. It is always a popover. */
export function NavMega({ columns = 3, layout = "popover", style, children, ref, ...props }: NavMegaProps) {
  const theme = useTheme();
  const room = useWindowDimensions().width - 24;
  const padding = room < theme.breakpoint.sm ? theme.space[3] : theme.space[6];
  const gap = theme.space[4];
  const fit = Math.max(1, Math.min(columns, Math.floor((room - padding * 2 + gap) / (NAV_MEGA_COLUMN + gap))));
  const width = layout === "full-bleed" ? room : Math.min(room, fit * (NAV_MEGA_COLUMN + gap * 2) + padding * 2);
  const cell = (width - 2 - padding * 2 - gap * (fit - 1)) / fit;
  return (
    <Panel width={width} padding={padding} align={layout === "full-bleed" ? "center" : undefined}>
      <MegaCellContext.Provider value={Math.floor(cell)}>
        <View {...props} ref={ref} style={[{ flexDirection: "row", flexWrap: "wrap", columnGap: gap, rowGap: theme.space[4] }, style]}>{children}</View>
      </MegaCellContext.Provider>
    </Panel>
  );
}

export interface NavMegaSectionProps extends Omit<ViewProps, "ref" | "role"> {
  heading?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function NavMegaSection({ heading, style, children, ref, ...props }: NavMegaSectionProps) {
  const theme = useTheme();
  const width = useContext(MegaCellContext);
  return (
    <View accessibilityLabel={heading != null ? readableText(heading) : undefined} {...props} ref={ref} role="group" style={[{ width, gap: theme.space[1] }, style]}>
      {heading != null ? (
        <BaseText {...sectionHeader} style={[theme.type("xs", "semibold"), { alignSelf: "flex-start", color: theme.color.textMuted, paddingHorizontal: NAV_PADDING, paddingVertical: theme.space[1] }]}>{heading}</BaseText>
      ) : null}
      {children}
    </View>
  );
}
