import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Keyboard, Platform, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { GestureDetector, GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import IconX from "@tabler/icons-react-native/IconX";
import { Button } from "@virtari-packages/native-button";
import { ContentStyleContext, Surface, controlText, usePortalOrigin, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Overlay, usePresence } from "@virtari-packages/native-primitives";
import { fadeTo, rubberBand, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { sheetMetrics } from "./Select.tokens";

export interface SheetScroll {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollEventThrottle: number;
  bounces: boolean;
  overScrollMode: "never";
  keyboardShouldPersistTaps: "handled";
  keyboardDismissMode: "on-drag";
}
const SheetScrollContext = createContext<SheetScroll | null>(null);
/** Props for the list in a sheet. They let a pull at the top of the list move the sheet instead. */
export const useSheetScroll = () => useContext(SheetScrollContext);

export interface SheetProps {
  open: boolean;
  onDismiss: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Leaves out the title row. The sheet still needs `accessibilityLabel`. */
  hideTitle?: boolean;
  accessibilityLabel?: string;
  closeLabel?: string;
  /** Words on the button that ends a multiple choice. Without it the button is a cross. */
  doneLabel?: string;
  /** Keeps one height while the content changes. For lists with search. */
  tall?: boolean;
  triggerRef?: { current: ViewRef | null };
  children: ReactNode;
}

/** A panel from the bottom edge. Pull it down by its top, or by the list once that is at its start. */
export function Sheet({ open, onDismiss, title, description, hideTitle = false, accessibilityLabel, closeLabel = "Close", doneLabel, tall = false, triggerRef, children }: SheetProps) {
  const theme = useTheme();
  const metrics = sheetMetrics(theme);
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const origin = usePortalOrigin();
  const { height: screen } = useWindowDimensions();
  const [ready, setReady] = useState(false);
  const { mounted, progress, opacity } = usePresence(open, { spring: "settle", exit: 220, ready });
  const size = useSharedValue(0), pull = useSharedValue(0), scrollY = useSharedValue(0), keyboard = useSharedValue(0);

  const isOpen = useRef(open);
  isOpen.current = open;
  useEffect(() => {
    if (open) { pull.value = 0; scrollY.value = 0; return; }
    setReady(false);
    Keyboard.dismiss();
  }, [open, pull, scrollY]);

  // Only the part of the keyboard that covers the sheet counts, because some Android windows shrink by themselves.
  useEffect(() => {
    if (!open) return;
    const show = (event: { endCoordinates: { screenY: number }; duration?: number }) => {
      void origin().then((base) => { keyboard.value = fadeTo(Math.max(0, base.y + base.height - event.endCoordinates.screenY), event.duration || 200, "fluid"); });
    };
    const ios = Platform.OS === "ios";
    const subscriptions = [
      Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", show),
      Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => { keyboard.value = fadeTo(0, 200, "fluid"); }),
    ];
    return () => { subscriptions.forEach((subscription) => subscription?.remove?.()); keyboard.value = 0; };
  }, [open, origin, keyboard]);

  const letGo = useEvent((away: boolean) => {
    if (away) onDismiss();
    // The consumer may keep it open.
    setTimeout(() => { if (isOpen.current) pull.value = springTo(0, "settle", reduced); }, away ? 50 : 0);
  });
  const handle = useSheetPull({ pull, size, scrollY: null, letGo });
  const body = useSheetPull({ pull, size, scrollY, letGo });

  const scroll = useMemo<SheetScroll>(() => ({
    onScroll: (event) => { scrollY.value = event.nativeEvent.contentOffset.y; },
    scrollEventThrottle: 16,
    bounces: false,
    overScrollMode: "never",
    keyboardShouldPersistTaps: "handled",
    keyboardDismissMode: "on-drag",
  }), [scrollY]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateY: (reduced ? 0 : (1 - progress.value) * size.value) + pull.value }], opacity: reduced ? opacity.value : size.value ? 1 : 0 }));
  // Glass over a dark page turns grey. A light dim keeps it clear.
  const strength = theme.surface.overlay.kind === "solid" ? 1 : 0.4;
  const scrim = useDerivedValue(() => opacity.value * strength);
  const above = useAnimatedStyle(() => ({ paddingBottom: Math.max(insets.bottom, keyboard.value) + metrics.skirt }));
  if (!mounted) return null;
  const limit = screen - insets.top - theme.space[6];
  const titled = !hideTitle && title != null;

  return (
    <Overlay open={open} onDismiss={onDismiss} modal layer={theme.layer.popover} scrim={scrim} triggerRef={triggerRef}>
      <Animated.View
        style={[styles.sheet, { maxWidth: metrics.maxWidth, marginBottom: -metrics.skirt }, move]}
        onLayout={(event) => { size.value = event.nativeEvent.layout.height; setReady(true); }}
        onAccessibilityEscape={onDismiss}
        role="dialog"
        aria-label={accessibilityLabel}
        accessibilityLabel={accessibilityLabel}
      >
        <Surface role="overlay" radius={[metrics.radius, metrics.radius, 0, 0]}>
          <Animated.View style={[{ overflow: "hidden", borderTopStartRadius: metrics.radius, borderTopEndRadius: metrics.radius }, tall ? { height: Math.min(limit, screen * metrics.tall) + metrics.skirt } : { maxHeight: limit + metrics.skirt }, above]}>
            <GestureDetector gesture={handle} touchAction="none">
              <View collapsable={false} style={{ paddingHorizontal: metrics.gutter, paddingBottom: titled ? theme.space[2] : 0 }}>
                <View style={{ alignItems: "center", paddingTop: theme.space[2], paddingBottom: theme.space[2] }}>
                  <View style={[metrics.grabber, { borderRadius: theme.radius.full, backgroundColor: theme.palette.neutral.a7 }]} />
                </View>
                {titled ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>
                    <View style={styles.fill}>
                      <ContentStyleContext.Provider value={{ color: theme.color.text, text: theme.type("lg", "semibold", "snug") }}>{controlText(title, { accessibilityRole: "header" })}</ContentStyleContext.Provider>
                      {description ? <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: theme.type("sm") }}>{controlText(description)}</ContentStyleContext.Provider> : null}
                    </View>
                    {doneLabel
                      ? <Button size="sm" variant="soft" onPress={onDismiss}>{doneLabel}</Button>
                      : <Button size="sm" variant="ghost" color="contrast" accessibilityLabel={closeLabel} onPress={onDismiss} style={{ marginEnd: -theme.space[2] }}><Icon icon={IconX} /></Button>}
                  </View>
                ) : null}
              </View>
            </GestureDetector>
            <GestureDetector gesture={body} touchAction="pan-y">
              <View collapsable={false} style={tall ? styles.fill : styles.shrink}>
                <SheetScrollContext.Provider value={scroll}>{children}</SheetScrollContext.Provider>
              </View>
            </GestureDetector>
          </Animated.View>
        </Surface>
      </Animated.View>
    </Overlay>
  );
}

function useSheetPull({ pull, size, scrollY, letGo }: { pull: SharedValue<number>; size: SharedValue<number>; scrollY: SharedValue<number> | null; letGo: (away: boolean) => void }) {
  const from = useSharedValue({ x: 0, y: 0 });
  const live = useSharedValue(false);
  const speed = useSharedValue(0);
  return usePanGesture({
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
      if (across > 12 && across > Math.abs(down)) GestureStateManager.fail(event.handlerTag);
      else if (scrollY && (down < -4 || scrollY.value > 0)) GestureStateManager.fail(event.handlerTag);
      else if (Math.abs(down) > 6) GestureStateManager.activate(event.handlerTag);
    },
    onActivate: () => { "worklet"; live.value = true; speed.value = 0; },
    onUpdate: (event) => {
      "worklet";
      speed.value = event.velocityY;
      pull.value = event.translationY > 0 ? event.translationY : rubberBand(event.translationY, 24);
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
  sheet: { position: "absolute", bottom: 0, start: 0, end: 0, width: "100%", marginHorizontal: "auto" },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
});
