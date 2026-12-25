/* The parts a menu is made of. Select uses them too, so both feel the same under a finger. */
import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import { Platform, ScrollView, StyleSheet, View, type Role, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { ContentStyleContext, Surface, controlText, useDirection, useGlassMode, usePortalOrigin, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Overlay, Pressable, useAnchor, usePresence, type AnchorOptions, type PressableProps } from "@virtari-packages/native-primitives";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { composeHandlers, fadeTo, glassInk, mergeRefs, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { MENU_ENTER, MENU_EXIT, MENU_LEAVE, menuMetrics } from "./DropdownMenu.tokens";
import { MenuTrackContext, useMenuSlide, useMenuTrackContext, type MenuTrack } from "./track";

export interface MenuPanelProps extends Pick<AnchorOptions, "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "matchWidth"> {
  open: boolean;
  onDismiss: () => void;
  track: MenuTrack;
  triggerRef: { current: ViewRef | null };
  enter?: { across: number; along: number };
  role?: "menu" | "listbox";
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Contexts of the component it belongs to do not cross the portal by themselves. */
  children: ReactNode;
}

/** Grows out of its trigger, scrolls when it is taller than the screen, and carries one highlight that travels between rows. */
export function MenuPanel({ open, onDismiss, track, triggerRef, enter = MENU_ENTER, role = "menu", accessibilityLabel, style, children, ...placement }: MenuPanelProps) {
  const theme = useTheme();
  const metrics = menuMetrics(theme);
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const origin = usePortalOrigin();
  const anchor = useAnchor({ open, ...placement });
  const { mounted, progress, opacity } = usePresence(open, { exit: MENU_EXIT, ready: anchor.ready });
  const reveal = useSharedValue(0);
  const height = useSharedValue(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [inner, setInner] = useState(0);
  const scrolls = box.h > 0 && inner > box.h + 1;
  const slide = useMenuSlide(track, open && !scrolls);
  const { start, top } = anchor.style;

  useLayoutEffect(() => { anchor.triggerRef.current = triggerRef.current; });
  useEffect(() => {
    if (!open || !anchor.ready) return;
    reveal.value = withTiming(1, { duration: reduced ? 0 : 260 });
    return () => { reveal.value = 0; };
  }, [open, anchor.ready, reduced, reveal]);
  useEffect(() => {
    if (!open || !anchor.ready || typeof start !== "number" || typeof top !== "number") return;
    void origin().then((base) => {
      track.panel.value = { x: base.x + (rtl ? base.width - start - box.w : start), y: base.y + top, w: box.w, h: box.h };
    });
  }, [open, anchor.ready, start, top, box, rtl, origin, track]);

  const sideways = anchor.side === "start" || anchor.side === "end";
  const from = open ? enter : MENU_LEAVE;
  const grow = useAnimatedStyle(() => {
    const at = (small: number) => small + (1 - small) * progress.value;
    return { opacity: opacity.value, transform: [{ scaleX: at(sideways ? from.along : from.across) }, { scaleY: at(sideways ? from.across : from.along) }] };
  });

  const y = useSharedValue(0), h = useSharedValue(0), shown = useSharedValue(0), color = useSharedValue("transparent");
  useAnimatedReaction(() => track.active.value, (row, before) => {
    if (row) {
      const travel = shown.value > 0 && !!before && !reduced;
      y.value = travel ? springTo(row.y, "quick") : row.y;
      h.value = travel ? springTo(row.h, "quick") : row.h;
      color.value = row.color;
      shown.value = fadeTo(1, "fastest");
    } else if (before) shown.value = fadeTo(0, "fast");
  });
  const highlight = useAnimatedStyle(() => ({ opacity: shown.value, height: h.value, backgroundColor: color.value, transform: [{ translateY: y.value }] }));
  const context = useMemo(() => ({ reveal, height }), [reveal, height]);

  if (!mounted) return null;
  return (
    <Overlay open={open} onDismiss={onDismiss} modal layer={theme.layer.popover} triggerRef={triggerRef}>
      <Animated.View
        style={[{ minWidth: metrics.minWidth }, anchor.style, { maxWidth: Math.min(metrics.maxWidth, (anchor.style.maxWidth as number | undefined) ?? metrics.maxWidth) }, placement.matchWidth ? { maxWidth: anchor.style.maxWidth } : null, anchor.ready ? grow : null]}
        onLayout={(event) => {
          anchor.onContentLayout(event);
          const { width, height: tall } = event.nativeEvent.layout;
          setBox((now) => (now.w === width && now.h === tall ? now : { w: width, h: tall }));
        }}
      >
        <Surface role="overlay" radius={metrics.radius} style={[styles.shrink, style]}>
          <View style={[styles.clip, { borderRadius: metrics.radius }]}>
            <GestureDetector gesture={slide} touchAction={scrolls ? "pan-y" : "none"}>
              <ScrollView
                role={(role === "listbox" && Platform.OS !== "web" ? "list" : role) as Role}
                aria-label={accessibilityLabel}
                accessibilityLabel={accessibilityLabel}
                scrollEnabled={scrolls}
                bounces={scrolls}
                overScrollMode="never"
                style={styles.scroll}
                scrollEventThrottle={16}
                onScroll={(event) => { track.scroll.value = event.nativeEvent.contentOffset.y; }}
                onContentSizeChange={(_, tall) => { setInner(tall); height.value = tall; track.measure(); }}
              >
                <View ref={track.content} collapsable={false} style={{ paddingVertical: metrics.inset }}>
                  <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, start: metrics.inset, end: metrics.inset, borderRadius: metrics.rowRadius }, highlight]} />
                  <MenuTrackContext.Provider value={track}>
                    <RevealContext.Provider value={context}>{children}</RevealContext.Provider>
                  </MenuTrackContext.Provider>
                </View>
              </ScrollView>
            </GestureDetector>
          </View>
        </Surface>
      </Animated.View>
    </Overlay>
  );
}

const RevealContext = createContext<{ reveal: SharedValue<number>; height: SharedValue<number> } | null>(null);

export interface MenuRowProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild" | "onPress" | "disabled"> {
  onChoose: () => void;
  /** Runs when a held finger rests here. For rows that open something. */
  onDwell?: () => void;
  disabled?: boolean;
  danger?: boolean;
  /** The row is the choice that was made. A glass mode gives its words the primary color, next to the check. */
  chosen?: boolean;
  /** At the end: a check, a chevron or a hint. */
  end?: ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** One pressable row. Its background is the panel's highlight, so it never paints its own. */
export function MenuRow({ onChoose, onDwell, disabled = false, danger = false, chosen = false, end, style, children, onPressIn, onPressOut, onHoverIn, onHoverOut, ref, ...props }: MenuRowProps) {
  const theme = useTheme();
  const metrics = menuMetrics(theme);
  const track = useMenuTrackContext();
  const shared = useContext(RevealContext);
  const id = useId();
  const view = useRef<ViewRef>(null);
  const at = useSharedValue(0);
  const choose = useEvent(onChoose);
  const dwell = useEvent(onDwell);
  const color = danger ? theme.color.dangerBg : theme.palette.neutral.a4;
  const { register, measure, held, sliding } = track;
  const dwells = onDwell !== undefined;

  useEffect(() => {
    if (disabled) return;
    return register(id, { view, color, at, choose, dwell: dwells ? dwell : undefined });
  }, [register, id, color, at, choose, dwell, dwells, disabled]);

  const hold = () => { held.value = id; };
  const drop = () => { if (held.value === id) held.value = null; };
  const enter = useAnimatedStyle(() => {
    if (!shared || shared.reveal.value >= 1) return { opacity: 1 };
    const place = Math.min(0.6, (at.value / Math.max(1, shared.height.value)) * 0.6);
    return { opacity: Math.min(1, Math.max(0, (shared.reveal.value - place) / 0.4)) };
  });
  const glass = useGlassMode();
  const ink = danger ? theme.color.dangerText : chosen && glass ? glassInk(theme.color.primaryText, theme.isDark) : theme.color.text;
  const content = useMemo(() => ({ color: ink, iconSize: metrics.icon, text: theme.type("base", "normal", "snug") }), [ink, theme, metrics.icon]);
  const label = useMemo(() => ({ ...content, ownsIcons: true }), [content]);

  return (
    <Animated.View style={enter}>
      <Pressable
        accessibilityRole="menuitem"
        {...props}
        ref={ref ? mergeRefs(view, ref) : view}
        disabled={disabled}
        ringInset
        radius={metrics.rowRadius}
        onLayout={measure}
        onPress={() => { if (!sliding.current) onChoose(); }}
        onPressIn={composeHandlers(onPressIn, hold)}
        onPressOut={composeHandlers(onPressOut, drop)}
        onHoverIn={composeHandlers(onHoverIn, hold)}
        onHoverOut={composeHandlers(onHoverOut, drop)}
        style={[
          { flexDirection: "row", alignItems: "center", minHeight: metrics.rowHeight, marginHorizontal: metrics.inset, paddingHorizontal: metrics.rowPadding, paddingVertical: theme.space[2], gap: metrics.gap },
          disabled ? { opacity: theme.opacity.disabled } : null,
          style,
        ]}
      >
        <ContentStyleContext.Provider value={content}>
          <ContentStyleContext.Provider value={label}><View style={[styles.label, { gap: metrics.gap }]}>{controlText(children, { style: styles.text })}</View></ContentStyleContext.Provider>
          {end}
        </ContentStyleContext.Provider>
      </Pressable>
    </Animated.View>
  );
}

export function MenuLabel({ children, style, ...props }: ViewProps) {
  const theme = useTheme();
  const metrics = menuMetrics(theme);
  const content = useMemo(() => ({ color: theme.color.textMuted, iconSize: 14, text: theme.type("xs", "semibold") }), [theme]);
  return (
    <View {...props} style={[{ flexDirection: "row", paddingHorizontal: metrics.inset + metrics.rowPadding, paddingTop: theme.space[2], paddingBottom: theme.space[1] }, style]}>
      <ContentStyleContext.Provider value={content}>{controlText(children, { style: styles.text })}</ContentStyleContext.Provider>
    </View>
  );
}

export function MenuSeparator({ style, ...props }: ViewProps) {
  const theme = useTheme();
  const metrics = menuMetrics(theme);
  return <View role="separator" {...props} style={[{ height: 1, marginVertical: theme.space[1], marginHorizontal: metrics.inset + metrics.rowPadding, backgroundColor: theme.palette.neutral.a5 }, style]} />;
}

/** A check that lands on a spring. The space stays reserved, so labels never shift. */
export function MenuCheck({ checked, icon = IconCheck }: { checked: boolean; icon?: IconComponent }) {
  const reduced = useReducedMotion();
  const size = useDerivedValue(() => (checked ? springTo(1, "press", reduced) : fadeTo(0, 110)));
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, size.value), transform: [{ scale: size.value }] }));
  return <Animated.View style={style}><Icon icon={icon} size={18} color="primary" stroke={2} /></Animated.View>;
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  clip: { overflow: "hidden", flexShrink: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  label: { flex: 1, flexDirection: "row", alignItems: "center" },
  text: { flexShrink: 1 },
});
