import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Keyboard, Platform, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { ContentStyleContext, Surface, controlText, readableText, useReducedMotion, useTheme, CornerInside } from "@virtari-packages/native-core";
import { fadeTo, rubberBand, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { Overlay, Pressable, useAnchor, useKeyboardInset, usePresence, useWindowClass } from "@virtari-packages/native-primitives";
import { sheetMetrics, type SheetMode, type SheetPresentation } from "./Sheet.tokens";

export interface SheetScroll {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollEventThrottle: number;
  bounces: boolean;
  overScrollMode: "never";
  keyboardShouldPersistTaps: "handled";
  keyboardDismissMode: "on-drag";
  nestedScrollEnabled: boolean;
}
const SheetScrollContext = createContext<SheetScroll | null>(null);
/** Props for the list in a sheet. They let a pull at the top of the list move the sheet instead. */
export const useSheetScroll = () => useContext(SheetScrollContext);

const SheetModeContext = createContext<SheetMode>("sheet");
/** How the sheet around this is shown right now. It changes when the window does. */
export const useSheetMode = () => useContext(SheetModeContext);

export interface SheetProps {
  open: boolean;
  /** Back, Escape, a tap outside, the close button and a pull down all call this. */
  onDismiss: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Leaves out the title row. The title still names the sheet for a screen reader. */
  hideTitle?: boolean;
  accessibilityLabel?: string;
  closeLabel?: string;
  /** Words on the button that ends a multiple choice. Without it the button is a cross. */
  doneLabel?: string;
  /** Keeps one height while the content changes. For lists with search. */
  tall?: boolean;
  /** Focus returns here. In a medium or expanded window the sheet opens next to it. */
  triggerRef?: { current: ViewRef | null };
  /** Stays under the content, above the keyboard. For actions that must be reachable. They replace the close button. */
  footer?: ReactNode;
  /** Scrolls the content when it is taller than the room. Leave it out when the content brings its own list. */
  scroll?: boolean;
  /** Inside the scroll area of `scroll`. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Width as a popover or a centred panel. By default 384, and as a popover the width of a wider trigger up to 512. */
  width?: number;
  /** `sheet` keeps the bottom sheet in a wide window too. Default `auto`. */
  presentation?: SheetPresentation;
  /** From `theme.layer`. Default `popover`. */
  layer?: number;
  children: ReactNode;
}

/**
 * A panel for a choice. In a compact window it rises from the bottom edge and can be pulled down
 * by its top, or by the list once that is at its start. In a medium or expanded window it opens
 * next to its trigger, or in the middle of the window when it has none or the window is short.
 */
export function Sheet({
  open, onDismiss, title, description, hideTitle = false, accessibilityLabel, closeLabel = "Close", doneLabel, tall = false, triggerRef,
  footer, scroll: scrolls = false, contentStyle, width: ownWidth, presentation = "auto", layer, children,
}: SheetProps) {
  const theme = useTheme();
  const name = accessibilityLabel ?? (readableText(title).trim() || undefined);
  const metrics = sheetMetrics(theme);
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const window = useWindowClass();
  const wide = presentation === "auto" && window.size !== "compact";
  const anchored = wide && !window.short && !!triggerRef?.current;
  const anchor = useAnchor({ open: open && anchored, sideOffset: theme.space[1], matchWidth: true });
  const cramped = anchor.ready && anchor.room < metrics.popoverMin;
  const wanted: SheetMode = !wide ? "sheet" : anchored && !cramped ? "popover" : "panel";
  // It leaves in the shape it had.
  const shape = useRef(wanted);
  if (open) shape.current = wanted;
  const mode = shape.current;
  const { inset: covered, duration } = useKeyboardInset(open);

  const [measured, setMeasured] = useState(false);
  const { mounted, progress, opacity } = usePresence(open, { spring: "glide", exit: mode === "sheet" ? 220 : 140, ready: mode === "popover" ? anchor.ready : measured });
  const size = useSharedValue(0), pull = useSharedValue(0), scrollY = useSharedValue(0), keyboard = useSharedValue(0);
  const [inner, setInner] = useState({ room: 0, needed: 0 });

  // Runs before the anchor measures.
  useLayoutEffect(() => { if (open) anchor.triggerRef.current = triggerRef?.current ?? null; });

  const isOpen = useRef(open);
  isOpen.current = open;
  useEffect(() => {
    if (open) { pull.value = 0; scrollY.value = 0; return; }
    setMeasured(false);
    Keyboard.dismiss();
  }, [open, pull, scrollY]);
  // A pull that was under way when the window grew must not leave the panel displaced.
  useEffect(() => { if (mode !== "sheet") pull.value = 0; }, [mode, pull]);
  useEffect(() => {
    keyboard.value = reduced ? covered : fadeTo(covered, duration, "fluid");
  // The duration belongs to the change it came with.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered, reduced, keyboard]);

  const letGo = useEvent((away: boolean) => {
    if (away) onDismiss();
    // The consumer may keep it open.
    setTimeout(() => { if (isOpen.current) pull.value = springTo(0, "settle", reduced); }, away ? 50 : 0);
  });
  const pulls = open && mode === "sheet";
  const handle = useSheetPull({ enabled: pulls, pull, size, scrollY: null, letGo });
  const body = useSheetPull({ enabled: pulls, pull, size, scrollY, letGo });

  const scroll = useMemo<SheetScroll>(() => ({
    onScroll: (event) => { scrollY.value = event.nativeEvent.contentOffset.y; },
    scrollEventThrottle: 16,
    bounces: false,
    overScrollMode: "never",
    keyboardShouldPersistTaps: "handled",
    keyboardDismissMode: "on-drag",
    nestedScrollEnabled: true,
  }), [scrollY]);

  const rises = mode === "sheet";
  const centred = mode === "panel";
  const grows = open ? metrics.enter : 1;
  const move = useAnimatedStyle(() => {
    if (!rises) return { opacity: opacity.value, transform: [{ translateY: 0 }, { scale: reduced ? 1 : grows + (1 - grows) * progress.value }] };
    return { opacity: reduced ? opacity.value : size.value ? 1 : 0, transform: [{ translateY: (reduced ? 0 : (1 - progress.value) * size.value) + pull.value }, { scale: 1 }] };
  });
  // Glass over a dark page turns grey. A light dim keeps it clear. A popover does not dim, like a menu.
  const strength = mode === "popover" ? 0 : theme.surface.overlay.kind === "solid" ? 1 : 0.4;
  const scrim = useDerivedValue(() => opacity.value * strength);
  const margin = window.short ? theme.space[2] : metrics.margin;
  const rest = insets.bottom + margin;
  const lift = useAnimatedStyle(() => ({ paddingBottom: centred ? Math.max(rest, keyboard.value + margin) : 0 }));
  const above = useAnimatedStyle(() => ({ paddingBottom: rises ? Math.max(insets.bottom, keyboard.value) + metrics.skirt : 0 }));

  // It closes from where it was, though the anchor lets go of its measurements at once.
  const last = useRef(anchor.style);
  if (anchor.ready) last.current = anchor.style;
  if (!mounted) return null;

  // A notch is on a physical side, whichever way the text runs.
  const left = Math.max(insets.left, wide ? margin : 0), right = Math.max(insets.right, wide ? margin : 0);
  const top = insets.top + (rises ? (window.short ? theme.space[2] : theme.space[6]) : margin);
  const { transformOrigin, minWidth: trigger, ...at } = mode === "popover" ? (open && anchor.ready ? anchor.style : last.current) : {};
  const width = ownWidth ?? metrics.width;
  const limit = Math.max(metrics.rowHeight * 2, rises
    ? window.height - top
    : centred
      ? window.height - top - Math.max(rest, covered + margin) - 2
      : typeof at.maxHeight === "number" ? at.maxHeight - 2 : window.height - top - rest);
  const height = rises ? Math.min(limit, window.short ? limit : window.height * metrics.tall) + metrics.skirt : Math.min(limit, metrics.tallHeight);
  const radius = rises ? metrics.radius : centred ? metrics.panelRadius : metrics.popoverRadius;
  const titled = !hideTitle && title != null;
  const scrollable = inner.needed > inner.room + 1;

  return (
    <Overlay open={open} onDismiss={onDismiss} modal layer={layer ?? theme.layer.popover} scrim={scrim} triggerRef={triggerRef}>
      <SheetModeContext.Provider value={mode}>
        <Animated.View
          pointerEvents="box-none"
          style={[StyleSheet.absoluteFill, rises ? styles.dock : centred ? styles.centre : null, mode === "popover" ? null : { paddingLeft: left, paddingRight: right, paddingTop: rises ? 0 : top }, lift]}
        >
          <View
            pointerEvents="box-none"
            // Always measured: a handler that arrives when the window grows would never be called.
            onLayout={anchor.onContentLayout}
            style={rises
              ? [styles.wide, { maxWidth: metrics.maxWidth, marginBottom: -metrics.skirt }]
              : centred ? [styles.wide, styles.shrink, { maxWidth: width }] : [at, { width: Math.min(Math.max(width, ownWidth === undefined && typeof trigger === "number" ? Math.min(trigger, metrics.popoverMax) : 0), typeof at.maxWidth === "number" ? at.maxWidth : width) }]}
          >
            <Animated.View
              style={[styles.shrink, transformOrigin ? { transformOrigin } : null, move]}
              onLayout={(event) => { size.value = event.nativeEvent.layout.height; setMeasured(true); }}
              onAccessibilityEscape={onDismiss}
              role="dialog"
              aria-label={name}
              accessibilityLabel={name}
              {...(Platform.OS === "web" ? { "aria-modal": true } : null)}
            >
              <Surface role="overlay" piece="sheet" radius={rises ? [radius, radius, 0, 0] : radius} style={styles.shrink}>
                <Animated.View
                  style={[
                    styles.clip,
                    rises ? { borderTopStartRadius: radius, borderTopEndRadius: radius } : { borderRadius: Math.max(0, radius - 1) },
                    tall ? { height } : { maxHeight: limit + (rises ? metrics.skirt : 0) },
                    above,
                  ]}
                >
                  <GestureDetector gesture={handle} touchAction={rises ? "none" : "auto"}>
                    <View collapsable={false} style={{ paddingHorizontal: metrics.gutter, paddingTop: rises ? 0 : theme.space[3], paddingBottom: titled ? theme.space[2] : 0 }}>
                      {rises ? (
                        <View aria-hidden style={{ alignItems: "center", paddingVertical: theme.space[2] }}>
                          <View style={[metrics.grabber, { borderRadius: theme.radius.full, backgroundColor: theme.palette.neutral.a7 }]} />
                        </View>
                      ) : null}
                      {titled ? (
                        <View style={[styles.row, { gap: theme.space[3] }]}>
                          <View style={styles.fill}>
                            <ContentStyleContext.Provider value={{ color: theme.color.text, text: theme.type("lg", "semibold", "snug") }}>{controlText(title, { accessibilityRole: "header" })}</ContentStyleContext.Provider>
                            {description ? <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: theme.type("sm") }}>{controlText(description)}</ContentStyleContext.Provider> : null}
                          </View>
                          {footer ? null : doneLabel ? (
                            <Pressable
                              accessibilityRole="button"
                              onPress={onDismiss}
                              scale="control"
                              light
                              radius={theme.radius.button}
                              style={({ pressed, hovered }) => [styles.done, { minHeight: theme.size.sm, paddingHorizontal: theme.spacing.controlPaddingInline, backgroundColor: pressed || hovered ? theme.palette.primary.a4 : theme.color.primaryBg }]}
                            >
                              <ContentStyleContext.Provider value={{ color: theme.color.primaryText, text: theme.type("sm", "medium") }}>{controlText(doneLabel)}</ContentStyleContext.Provider>
                            </Pressable>
                          ) : (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={closeLabel}
                              onPress={onDismiss}
                              scale="icon"
                              light
                              radius={theme.radius.full}
                              style={({ pressed, hovered }) => [styles.done, { width: theme.targetMin, height: theme.targetMin, marginEnd: -theme.space[2], backgroundColor: pressed || hovered ? theme.color.hover : "transparent" }]}
                            >
                              <Svg width={metrics.close.icon} height={metrics.close.icon} viewBox="0 0 24 24" fill="none">
                                <Path d="M18 6 6 18M6 6l12 12" stroke={theme.color.textMuted} strokeWidth={metrics.close.stroke} strokeLinecap="round" />
                              </Svg>
                            </Pressable>
                          )}
                        </View>
                      ) : null}
                    </View>
                  </GestureDetector>
                  <GestureDetector gesture={body} touchAction="pan-y">
                    <View collapsable={false} style={tall ? styles.fill : styles.shrink}>
                      <CornerInside outer={radius} gap={metrics.gutter}>
                      <SheetScrollContext.Provider value={scroll}>
                        {scrolls ? (
                          <ScrollView
                            {...scroll}
                            style={styles.body}
                            scrollEnabled={scrollable}
                            showsVerticalScrollIndicator={scrollable}
                            onLayout={(event) => { const room = event.nativeEvent.layout.height; setInner((now) => (now.room === room ? now : { ...now, room })); }}
                            onContentSizeChange={(_, needed) => setInner((now) => (now.needed === needed ? now : { ...now, needed }))}
                            contentContainerStyle={contentStyle}
                          >
                            {children}
                          </ScrollView>
                        ) : children}
                      </SheetScrollContext.Provider>
                      </CornerInside>
                    </View>
                  </GestureDetector>
                  {footer ? <View style={[styles.footer, { paddingHorizontal: metrics.gutter, paddingTop: theme.space[3], paddingBottom: theme.space[4] }]}>{footer}</View> : null}
                </Animated.View>
              </Surface>
            </Animated.View>
          </View>
        </Animated.View>
      </SheetModeContext.Provider>
    </Overlay>
  );
}

function useSheetPull({ enabled, pull, size, scrollY, letGo }: { enabled: boolean; pull: SharedValue<number>; size: SharedValue<number>; scrollY: SharedValue<number> | null; letGo: (away: boolean) => void }) {
  const from = useSharedValue({ x: 0, y: 0 });
  const live = useSharedValue(false);
  const speed = useSharedValue(0), base = useSharedValue(0);
  return usePanGesture({
    enabled,
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (touch) from.value = { x: touch.absoluteX, y: touch.absoluteY };
    },
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || live.value) return;
      const down = touch.absoluteY - from.value.y, across = Math.abs(touch.absoluteX - from.value.x);
      if (across > 8 && across > Math.abs(down)) GestureStateManager.fail(event.handlerTag);
      else if (scrollY && (down < -4 || scrollY.value > 0)) GestureStateManager.fail(event.handlerTag);
      else if (Math.abs(down) > 6 && Math.abs(down) >= across) GestureStateManager.activate(event.handlerTag);
    },
    // From where it is: caught on its way back up, it does not jump to the finger.
    onActivate: (event) => { "worklet"; live.value = true; speed.value = 0; base.value = Math.max(0, pull.value) - event.translationY; },
    onUpdate: (event) => {
      "worklet";
      speed.value = event.velocityY;
      const wanted = base.value + event.translationY;
      pull.value = wanted > 0 ? wanted : rubberBand(wanted, 24);
    },
    onFinalize: (event) => {
      "worklet";
      if (!live.value) return;
      live.value = false;
      const away = !event.canceled && (speed.value > 900 || (pull.value > size.value * 0.3 && speed.value > -200));
      scheduleOnRN(letGo, away);
    },
  });
}

const styles = StyleSheet.create({
  dock: { justifyContent: "flex-end", alignItems: "center" },
  centre: { justifyContent: "center", alignItems: "center" },
  wide: { width: "100%" },
  clip: { overflow: "hidden" },
  fill: { flex: 1 },
  shrink: { flexShrink: 1, minHeight: 0 },
  row: { flexDirection: "row", alignItems: "center" },
  done: { alignItems: "center", justifyContent: "center" },
  body: { flexShrink: 1, flexGrow: 0 },
  footer: { flexShrink: 0 },
});
