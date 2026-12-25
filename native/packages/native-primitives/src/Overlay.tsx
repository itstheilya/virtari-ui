import { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, BackHandler, Platform, Pressable as RNPressable, StyleSheet, View, type KeyDownEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { Portal, useTheme } from "@virtari-packages/native-core";
import { useEvent, type ViewRef } from "@virtari-packages/native-utils";

/** Open layers, last one on top. Escape and the back button close one at a time. */
const stack: Array<{ dismiss: () => void }> = [];

/** Closes the topmost layer on Android back, or Escape on web and hardware keyboards that report it. */
export function useDismissKey(active: boolean, onDismiss: () => void) {
  const dismiss = useEvent(onDismiss);
  useEffect(() => {
    if (!active) return;
    const entry = { dismiss: () => { dismiss(); } };
    stack.push(entry);
    const back = Platform.OS === "android" ? BackHandler.addEventListener("hardwareBackPress", () => {
      if (stack.at(-1) !== entry) return false;
      dismiss();
      return true;
    }) : null;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || stack.at(-1) !== entry) return;
      event.preventDefault();
      dismiss();
    };
    if (Platform.OS === "web") document.addEventListener("keydown", key);
    return () => {
      stack.splice(stack.indexOf(entry), 1);
      back?.remove();
      if (Platform.OS === "web") document.removeEventListener("keydown", key);
    };
  }, [active, dismiss]);
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

function moveFocus(view: ViewRef | null, keys = false) {
  if (!view) return;
  if (Platform.OS === "web") { (view as unknown as HTMLElement).focus?.({ preventScroll: true }); return; }
  AccessibilityInfo.sendAccessibilityEvent(view as never, "focus");
  // A hardware keyboard has a focus of its own, apart from the screen reader's.
  if (keys) (view as { focus?: () => void }).focus?.();
}

export interface OverlayProps {
  /** Whether it is open. Render it for as long as `usePresence` says mounted. */
  open: boolean;
  onDismiss: () => void;
  /** Covers the page and holds screen-reader and keyboard focus. */
  modal?: boolean;
  /** A tap outside dismisses. Default true. */
  dismissOnPressOutside?: boolean;
  /** Back button or Escape dismisses. Default true. */
  dismissOnBack?: boolean;
  /** Fade for the dimmed backdrop. Leave out for menus and popovers, which do not dim. */
  scrim?: SharedValue<number>;
  /** From `theme.layer`. */
  layer: number;
  /** Focus returns here on close. */
  triggerRef?: { current: ViewRef | null };
  /** Moves focus into the content on open. Default is `modal`. */
  autoFocus?: boolean;
  /** Places the content inside the full-screen container. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** The full-screen layer behind a dialog, drawer, menu, select or popover. */
export function Overlay({ open, onDismiss, modal = false, dismissOnPressOutside = true, dismissOnBack = true, scrim, layer, triggerRef, autoFocus = modal, style, children }: OverlayProps) {
  const theme = useTheme();
  const content = useRef<ViewRef>(null);
  // A modal layer swallows the key even when it stays open. A persistent panel lets the page behind have it.
  useDismissKey(open && (modal || dismissOnBack), () => { if (dismissOnBack) onDismiss(); });
  const dim = useAnimatedStyle(() => ({ opacity: scrim ? scrim.value : 0 }));

  useEffect(() => {
    if (!open || !autoFocus) return;
    const before = Platform.OS === "web" ? document.activeElement as HTMLElement | null : null;
    const frame = requestAnimationFrame(() => {
      const node = content.current as unknown as HTMLElement | null;
      if (Platform.OS === "web" && node?.contains(document.activeElement)) return;
      moveFocus(content.current);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (before) before.focus?.({ preventScroll: true });
      else moveFocus(triggerRef?.current ?? null, true);
    };
  }, [open, autoFocus, triggerRef]);

  // Browsers need the Tab loop spelled out. Native readers get it from the modal layer.
  useEffect(() => {
    if (Platform.OS !== "web" || !open || !modal) return;
    const trap = (event: KeyboardEvent) => {
      const node = content.current as unknown as HTMLElement | null;
      if (event.key !== "Tab" || !node || !node.contains(document.activeElement)) return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null);
      const first = items[0], last = items.at(-1);
      if (!first || !last) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => document.removeEventListener("keydown", trap);
  }, [open, modal]);

  return (
    <Portal layer={layer} modal={modal && open}>
      {scrim ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.color.scrim }, dim]} /> : null}
      {dismissOnPressOutside || modal ? (
        <RNPressable
          // The scrim is not a control: back, Escape and the close button serve assistive technology.
          accessible={false}
          importantForAccessibility="no"
          aria-hidden
          focusable={false}
          tabIndex={-1}
          pointerEvents={open ? "auto" : "none"}
          style={[StyleSheet.absoluteFill, webCursor]}
          onPress={dismissOnPressOutside ? onDismiss : undefined}
        />
      ) : null}
      <View
        ref={content}
        collapsable={false}
        // Android back and the browser are handled above. A hardware keyboard on a tablet sends Escape to the view that has focus, which is in here.
        {...(Platform.OS === "web" ? { tabIndex: -1 as const } : { onKeyDown: (event: KeyDownEvent) => { if (event.nativeEvent.key === "Escape" && open && dismissOnBack) onDismiss(); } })}
        pointerEvents={open ? "box-none" : "none"}
        style={[StyleSheet.absoluteFill, webOutline, style]}
      >
        {children}
      </View>
    </Portal>
  );
}

const webCursor = Platform.OS === "web" ? ({ cursor: "auto" } as unknown as ViewStyle) : null;
const webOutline: ViewStyle | null = Platform.OS === "web" ? { outlineWidth: 0 } : null;
