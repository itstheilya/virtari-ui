import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Portal, useDirection, useTheme } from "@virtari-packages/native-core";
import { useKeyboardInset, useWindowClass } from "@virtari-packages/native-primitives";
import { FIRST_HEIGHT, OPEN_TIME, PEEK, STACK_GAP, TOAST_WIDTH } from "./Toast.tokens";
import { ToastItem, type ToastPlace } from "./ToastItem";
import { toastStore } from "./store";
import type { ToastPosition, ToastTimerMode, ToastType } from "./types";

const TYPE_LABELS: Record<ToastType, string> = { success: "Success", error: "Error", warning: "Warning", info: "Info", loading: "Loading", default: "" };

export interface ToasterProps {
  position?: ToastPosition;
  /** Milliseconds a plain toast stays. Errors and toasts with actions stay longer. */
  duration?: number;
  visibleToasts?: number;
  /** Shows the stack open from the start. */
  expand?: boolean;
  /** Points a slow sideways swipe has to cover. Toward the edge, where there is less room, half of it. */
  swipeThreshold?: number;
  /** Oldest ones go when there are more. */
  maxToasts?: number;
  timerMode?: ToastTimerMode;
  closeLabel?: string;
  /** Names the region for a screen reader. */
  label?: string;
  /** Spoken before the title, because the icon is only drawn. */
  typeLabels?: Partial<Record<ToastType, string>>;
}

/** Draws the toasts. Put one near the root of the app, inside `VirtariProvider`. */
export function Toaster({
  position = "top-right", duration = 4000, visibleToasts = 3, expand = false, swipeThreshold = 80, maxToasts, timerMode = "parallel",
  closeLabel = "Close notification", label = "Notifications", typeLabels,
}: ToasterProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowClass();
  const rtl = useDirection() === "rtl";
  const reader = useScreenReader();
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot);
  const bottom = position.startsWith("bottom");
  const { inset: keyboard } = useKeyboardInset(bottom && toasts.length > 0);
  useEffect(() => toastStore.attach(), []);
  useEffect(() => toastStore.setDefaultDuration(duration), [duration]);
  useEffect(() => toastStore.setMaxToasts(maxToasts), [maxToasts]);

  const [heights, setHeights] = useState<Record<string, number>>({});
  const onHeight = useCallback((id: string, height: number) => setHeights((now) => (now[id] === height ? now : { ...now, [id]: height })), []);
  const [held, setHeld] = useState(false);
  const [opened, setOpened] = useState(false);

  const staying = toasts.filter((toast) => !toast.closing);
  const many = staying.length > 1;
  const open = expand || (reader && many) || (opened && many);
  useEffect(() => {
    if (!many) setOpened(false);
    if (!toasts.length) { setHeld(false); setHeights({}); }
  }, [many, toasts.length]);
  useEffect(() => {
    if (!opened || held) return;
    const timer = setTimeout(() => setOpened(false), OPEN_TIME);
    return () => clearTimeout(timer);
  }, [opened, held, toasts]);

  // One that leaves keeps its place while the others close up.
  const places = useRef(new Map<string, ToastPlace>());
  const next = new Map<string, ToastPlace>();
  const front = staying.at(-1);
  let distance = 0;
  staying.toReversed().forEach((toast, index) => {
    const own = heights[toast.id];
    // One more than is visible stays mounted, so it can fade.
    if (index > visibleToasts) return;
    next.set(toast.id, {
      index, open, hidden: index >= visibleToasts, folded: many && !open && index === 0,
      distance: open ? distance : Math.min(index, visibleToasts) * PEEK,
      height: open ? own : (front && heights[front.id]) ?? own,
    });
    distance += (own ?? FIRST_HEIGHT) + STACK_GAP;
  });
  for (const toast of toasts) {
    const last = toast.closing ? places.current.get(toast.id) : undefined;
    if (last) next.set(toast.id, last);
  }
  useEffect(() => { places.current = next; });
  // A toast that was closed before it was ever drawn has no exit to play.
  useEffect(() => { for (const toast of toasts) if (toast.closing && !places.current.has(toast.id)) toastStore.remove(toast.id); }, [toasts]);

  if (!toasts.length) return null;
  // A compact window has room for one column only, so every position is the middle there.
  const roomy = window.size !== "compact";
  const margin = roomy && !window.short ? theme.space[6] : theme.space[3];
  const width = Math.min(TOAST_WIDTH, window.width - insets.left - insets.right - margin * 2);
  const align = position.endsWith("center") || !roomy ? "center" : position.endsWith("left") ? "flex-start" : "flex-end";
  // The side of the screen it sits at, which is the way a sideways swipe sends it. 0 in the middle, where both ways are as near.
  const toward = align === "center" ? 0 : (align === "flex-end") !== rtl ? 1 : -1;
  return (
    <Portal layer={theme.layer.toast}>
      <View
        pointerEvents="box-none"
        style={{
          flex: 1, alignItems: align, paddingLeft: insets.left + margin, paddingRight: insets.right + margin,
          paddingTop: insets.top + margin, paddingBottom: Math.max(insets.bottom, keyboard) + margin,
        }}
      >
        <View pointerEvents="box-none" role="region" aria-label={label} style={{ width, flex: 1 }}>
          {toasts.map((toast) => {
            const place = next.get(toast.id);
            return place ? (
              <ToastItem
                key={toast.id} toast={toast} place={place} bottom={bottom} toward={toward} paused={held || opened} reader={reader} timerMode={timerMode} threshold={swipeThreshold}
                closeLabel={closeLabel} typeLabels={{ ...TYPE_LABELS, ...typeLabels }} onHeight={onHeight} onHold={setHeld}
                onToggle={() => { if (many && !expand) setOpened((now) => !now); }}
              />
            ) : null;
          })}
        </View>
      </View>
    </Portal>
  );
}

function useScreenReader() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // A browser cannot tell, and answers yes.
    if (Platform.OS === "web") return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((value) => { if (live) setOn(!!value); }, () => {});
    const subscription = AccessibilityInfo.addEventListener("screenReaderChanged", (value) => setOn(!!value));
    return () => { live = false; subscription?.remove?.(); };
  }, []);
  return on;
}
