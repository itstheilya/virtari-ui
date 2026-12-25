import { useEffect, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Surface, controlText, readableText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Overlay, usePresence } from "@virtari-packages/native-primitives";
import { springTo, type ViewRef } from "@virtari-packages/native-utils";
import { SHEET } from "./DatePicker.tokens";
import { LocaleView, type DateLocale } from "./i18n";

export interface PickerSheetProps {
  open: boolean;
  /** Back, Escape, a tap outside and a pull down all call this. */
  onDismiss: () => void;
  title: ReactNode;
  at: DateLocale;
  footer?: ReactNode;
  triggerRef?: { current: ViewRef | null };
  children: ReactNode;
}

/** The bottom sheet every picker opens in. Its header can be grabbed and pulled down to close. */
export function PickerSheet({ open, onDismiss, title, at, footer, triggerRef, children }: PickerSheetProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const [room, setRoom] = useState(0);
  const [needed, setNeeded] = useState(0);
  const presence = usePresence(open, { spring: "glide", exit: 220, ready: height > 0 });
  const pulled = useSharedValue(0);

  useEffect(() => { if (open) pulled.value = 0; }, [open, pulled]);

  const pull = usePanGesture({
    enabled: open,
    activeOffsetY: [-8, 8],
    onUpdate: (event) => {
      "worklet";
      pulled.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      "worklet";
      if (!event.canceled && (pulled.value > height * SHEET.closeAt || event.velocityY > SHEET.flick)) scheduleOnRN(onDismiss);
      else pulled.value = springTo(0, "quick", reduced);
    },
  });

  const moving = useAnimatedStyle(() => ({
    opacity: height > 0 ? 1 : 0,
    // Held at the bottom edge, so a spring that overshoots never shows what is behind the sheet.
    transform: [{ translateY: Math.max(0, (1 - presence.progress.value) * (height || screen.height) + pulled.value) }],
  }));

  if (!presence.mounted) return null;
  const name = readableText(title) || undefined;
  const radius = theme.radius.drawer;
  return (
    <Overlay open={open} onDismiss={onDismiss} modal scrim={presence.opacity} layer={theme.layer.modal} triggerRef={triggerRef} style={styles.dock}>
      <Animated.View
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        onAccessibilityEscape={onDismiss}
        role="dialog"
        aria-label={name}
        accessibilityLabel={name}
        style={[styles.sheet, { maxWidth: theme.layout.surfaceWidthMd, maxHeight: screen.height * SHEET.maxHeight }, moving]}
      >
        <Surface role="overlay" radius={[radius, radius, 0, 0]} style={[styles.surface, { paddingBottom: insets.bottom }]}>
          <LocaleView at={at} style={styles.surface}>
            <GestureDetector gesture={pull} touchAction="none">
              <View style={{ paddingTop: theme.space[2], paddingBottom: theme.space[3], paddingHorizontal: theme.spacing.surfacePaddingInline, gap: theme.space[3] }}>
                <View style={[styles.handle, { width: SHEET.handleWidth, height: SHEET.handleHeight, borderRadius: theme.radius.full, backgroundColor: theme.color.borderStrong }]} />
                <View accessibilityRole="header" style={styles.title}>
                  {controlText(title, { style: [theme.type("lg", "semibold"), styles.centered, { color: theme.color.text }] })}
                </View>
              </View>
            </GestureDetector>
            <ScrollView
              style={styles.body}
              bounces={false}
              scrollEnabled={needed > room + 1}
              onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
              onContentSizeChange={(_, tall) => setNeeded(tall)}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={needed > room + 1}
              contentContainerStyle={{ paddingHorizontal: theme.spacing.surfacePaddingInline, paddingBottom: theme.space[2], gap: theme.spacing.slotGap }}
            >
              {children}
            </ScrollView>
            {footer ? <View style={{ paddingHorizontal: theme.spacing.surfacePaddingInline, paddingTop: theme.space[3], paddingBottom: theme.space[4] }}>{footer}</View> : null}
          </LocaleView>
        </Surface>
      </Animated.View>
    </Overlay>
  );
}

export interface PickerActionsProps {
  cancelLabel: string;
  applyLabel: string;
  applyDisabled?: boolean;
  onCancel: () => void;
  onApply: () => void;
}

export function PickerActions({ cancelLabel, applyLabel, applyDisabled, onCancel, onApply }: PickerActionsProps) {
  const theme = useTheme();
  return (
    <View style={[styles.actions, { gap: theme.spacing.stackGap }]}>
      <Button variant="soft" color="contrast" style={styles.action} onPress={onCancel}>{cancelLabel}</Button>
      <Button style={styles.action} disabled={applyDisabled} onPress={onApply}>{applyLabel}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { justifyContent: "flex-end", alignItems: "center" },
  sheet: { width: "100%" },
  surface: { flexShrink: 1 },
  handle: { alignSelf: "center" },
  title: { alignItems: "center" },
  centered: { textAlign: "center" },
  body: { flexShrink: 1, flexGrow: 0 },
  actions: { flexDirection: "row" },
  action: { flex: 1 },
});
