import { useContext, useEffect, useMemo, type ReactNode, type Ref } from "react";
import { StyleSheet, View, useWindowDimensions, type ViewProps } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Surface, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { NavHostContext } from "@virtari-packages/native-nav";
import { Overlay } from "@virtari-packages/native-primitives";
import { fadeTo, rubberBand, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { DrawerContext, InsetContext, SidebarContext, type DrawerMotion, type SidebarContextValue, type SidebarSide } from "./context";
import { SIDEBAR, sidebarFill, sidebarWidth, type SidebarBackground, type SidebarSize } from "./Sidebar.tokens";
import { useSidebarState, type SidebarStateProps } from "./SidebarProvider";
import { usePull } from "./usePull";

export type SidebarMode = "full-height" | "below-header";

export interface SidebarProps extends Omit<ViewProps, "ref" | "role">, SidebarStateProps {
  /** Names the landmark and the drawer. Default "Sidebar". */
  accessibilityLabel?: string;
  /** `full-height` keeps clear of the status bar, `below-header` leaves that to the header above. */
  mode?: SidebarMode;
  side?: SidebarSide;
  size?: SidebarSize;
  /** Exact width of the full column and the drawer. Wins over `size`. */
  width?: number;
  /** Width as a rail. */
  railWidth?: number;
  /** Fill of the docked column. A drawer is always an overlay surface. */
  background?: SidebarBackground;
  /** Line between the docked column and the page. Default true. */
  bordered?: boolean;
  /** Drag the inner edge of the docked column to collapse and expand it. Default true. */
  draggable?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** The app's side navigation: a column that shrinks to a rail on a tablet, a drawer that follows the finger on a phone. */
export function Sidebar(props: SidebarProps) {
  const inside = useContext(SidebarContext);
  return inside ? <Body {...props} /> : <Standalone {...props} />;
}

function Standalone({ presentation, collapsed, defaultCollapsed, onCollapsedChange, collapsible, open, defaultOpen, onOpenChange, ...props }: SidebarProps) {
  const { context, drawer } = useSidebarState({ presentation, collapsed, defaultCollapsed, onCollapsedChange, collapsible, open, defaultOpen, onOpenChange });
  return <SidebarContext.Provider value={context}><DrawerContext.Provider value={drawer}><Body {...props} /></DrawerContext.Provider></SidebarContext.Provider>;
}

type BodyProps = Omit<SidebarProps, keyof SidebarStateProps>;

function Body({ side = "start", size = "md", width, ...props }: BodyProps) {
  const theme = useTheme();
  const context = useContext(SidebarContext)!;
  const drawer = useContext(DrawerContext)!;
  const { setSide } = drawer;
  useEffect(() => setSide(side), [side, setSide]);
  const full = width ?? sidebarWidth(theme, size);
  return context.presentation === "docked"
    ? <Docked {...props} side={side} full={full} context={context} />
    : <Drawer {...props} side={side} full={full} context={context} drawer={drawer} />;
}

interface PartProps extends BodyProps { side: SidebarSide; full: number; context: SidebarContextValue }

/* ── Drawer ── */

function Drawer({ side, full, context, drawer, accessibilityLabel = "Sidebar", mode, railWidth: _, background: __, bordered: ___, draggable = true, style, children, ref, ...props }: PartProps & { drawer: DrawerMotion }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { position, alpha, width: moved, from, mounted, triggerRef } = drawer;
  const width = Math.min(full, useWindowDimensions().width - SIDEBAR.peek);
  useEffect(() => { moved.value = width; }, [moved, width]);
  const inset = useSharedValue<number>(SIDEBAR.inset);
  const pull = usePull(drawer, { enabled: draggable });
  const scrim = useDerivedValue(() => Math.min(1, position.value) * alpha.value);
  const slide = useAnimatedStyle(() => ({ opacity: alpha.value, transform: [{ translateX: -from * (1 - position.value) * moved.value }] }));
  const host = useMemo(() => ({ collapsed: false, onFollow: () => context.setOpen(false) }), [context]);
  const near = side === "start" ? insets.left : insets.right;
  if (!mounted) return null;
  const { bleed } = SIDEBAR;
  const radius = theme.radius.drawer;
  return (
    <Overlay open={context.open} onDismiss={() => context.setOpen(false)} modal scrim={scrim as SharedValue<number>} layer={theme.layer.overlay} triggerRef={triggerRef}>
      <SidebarContext.Provider value={context}>
        <DrawerContext.Provider value={drawer}>
          <NavHostContext.Provider value={host}>
            <InsetContext.Provider value={inset}>
              <GestureDetector gesture={pull} touchAction="pan-y">
                <Animated.View style={[styles.panel, side === "start" ? { start: -bleed } : { end: -bleed }, { width: width + bleed }, slide]}>
                  <Surface
                    {...props}
                    ref={ref}
                    role="overlay"
                    radius={side === "start" ? [0, radius, radius, 0] : [radius, 0, 0, radius]}
                    {...dialog(accessibilityLabel)}
                    onAccessibilityEscape={() => context.setOpen(false)}
                    style={[
                      styles.fill,
                      side === "start" ? { paddingStart: bleed + near } : { paddingEnd: bleed + near },
                      { gap: theme.spacing.slotGap, paddingTop: theme.space[2] + (mode === "below-header" ? 0 : insets.top), paddingBottom: theme.space[2] + insets.bottom },
                      style,
                    ]}
                  >
                    {children}
                  </Surface>
                </Animated.View>
              </GestureDetector>
            </InsetContext.Provider>
          </NavHostContext.Provider>
        </DrawerContext.Provider>
      </SidebarContext.Provider>
    </Overlay>
  );
}

/* ── Docked ── */

function Docked({ side, full, context, accessibilityLabel = "Sidebar", mode = "full-height", railWidth, background = "surface", bordered = true, draggable = true, style, children, ref, ...props }: PartProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const from = (side === "start") !== (useDirection() === "rtl") ? 1 : -1;
  const { collapsed, setCollapsed, collapsible } = context;
  const rail = railWidth ?? theme.layout.sidebarRailWidth;
  // Centres a 44 point item in the rail.
  const railInset = Math.max(0, (rail - theme.size.md) / 2);
  const target = collapsed ? rail : full;

  const width = useSharedValue(target);
  const dragging = useSharedValue(false), held = useSharedValue(0), narrow = useSharedValue(collapsed), glow = useSharedValue(0);
  useEffect(() => {
    narrow.value = collapsed;
    if (!dragging.value) width.value = springTo(target, "glide", reduced);
  }, [target, collapsed, reduced, narrow, dragging, width]);
  const settle = () => { width.value = springTo(target, "glide", reduced); };

  const drag = usePanGesture({
    enabled: draggable && collapsible,
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    // Whether a translation counts the way to activation differs by platform.
    onActivate: (event) => { "worklet"; dragging.value = true; held.value = width.value - from * event.translationX; glow.value = fadeTo(1, "fast"); },
    onUpdate: (event) => {
      "worklet";
      const wanted = held.value + from * event.translationX;
      const kept = Math.min(full, Math.max(rail, wanted));
      width.value = kept + rubberBand(wanted - kept, wanted < kept ? rail / 8 : 24);
      const small = kept < (rail + full) / 2;
      if (small === narrow.value) return;
      narrow.value = small;
      scheduleOnRN(setCollapsed, small);
    },
    onFinalize: () => {
      "worklet";
      if (!dragging.value) return;
      dragging.value = false;
      glow.value = fadeTo(0, "slow");
      scheduleOnRN(settle);
    },
  });

  const inset = useDerivedValue(() => interpolate(width.value, [rail, full], [railInset, SIDEBAR.inset], "clamp"));
  const size = useAnimatedStyle(() => ({ width: width.value }));
  const grip = useAnimatedStyle(() => ({ opacity: 0.45 + 0.55 * glow.value, transform: [{ scaleY: 1 + 0.4 * glow.value }] }));
  const host = useMemo(() => ({ collapsed }), [collapsed]);
  const near = side === "start" ? insets.left : insets.right;
  const line = bordered ? { [side === "start" ? "borderEndWidth" : "borderStartWidth"]: 1 } : null;
  const box = [
    styles.fill,
    { borderWidth: 0, borderColor: theme.color.borderMuted, ...line },
    { gap: theme.spacing.slotGap, paddingBottom: theme.space[2] + insets.bottom, paddingTop: theme.space[2] + (mode === "below-header" ? 0 : insets.top) },
    side === "start" ? { paddingStart: near } : { paddingEnd: near },
    style,
  ];
  const landmark = { ...props, ref, accessibilityLabel, "aria-label": accessibilityLabel };
  const inside = (
    <>
      {children}
      {draggable && collapsible ? (
        <GestureDetector gesture={drag} touchAction="none">
          <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.edge, side === "start" ? { end: 0, alignItems: "flex-end" } : { start: 0, alignItems: "flex-start" }]}>
            <Animated.View style={[styles.grip, { backgroundColor: theme.color.borderStrong }, grip]} />
          </View>
        </GestureDetector>
      ) : null}
    </>
  );
  return (
    <NavHostContext.Provider value={host}>
      <InsetContext.Provider value={inset}>
        <Animated.View style={[styles.column, size]}>
          {background === "surface"
            ? <Surface {...landmark} role="surface" flat style={box}>{inside}</Surface>
            : <View {...landmark} style={[{ backgroundColor: sidebarFill(theme, background) }, box]}>{inside}</View>}
        </Animated.View>
      </InsetContext.Provider>
    </NavHostContext.Provider>
  );
}

const dialog = (label: string) => ({ accessibilityLabel: label, "aria-label": label, "aria-modal": true });

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: "absolute", top: 0, bottom: 0 },
  column: { flexShrink: 0, overflow: "hidden" },
  edge: { position: "absolute", top: 0, bottom: 0, width: SIDEBAR.grip, justifyContent: "center", paddingHorizontal: 1 },
  grip: { width: 4, height: 28, borderRadius: 2 },
});
