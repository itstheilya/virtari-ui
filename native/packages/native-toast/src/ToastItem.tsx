import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View, useWindowDimensions, type ViewProps } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import IconAlertTriangleFilled from "@tabler/icons-react-native/IconAlertTriangleFilled";
import IconCircleCheckFilled from "@tabler/icons-react-native/IconCircleCheckFilled";
import IconCircleXFilled from "@tabler/icons-react-native/IconCircleXFilled";
import IconInfoCircleFilled from "@tabler/icons-react-native/IconInfoCircleFilled";
import IconX from "@tabler/icons-react-native/IconX";
import { Button } from "@virtari-packages/native-button";
import { ContentStyleContext, Surface, readableText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, SpinnerRing } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { fadeTo, rubberBand, springTo } from "@virtari-packages/native-utils";
import { ACTION_LOOK, CLOSE, ENTER_DISTANCE, GIVE, ICON, toastInk } from "./Toast.tokens";
import { swipeAllowed, swipeDismisses } from "./swipe";
import { toastStore } from "./store";
import type { ToastActionConfig, ToastActionVariant, ToastData, ToastTimerMode, ToastType } from "./types";

const Ring = Animated.createAnimatedComponent(Circle);
const ICONS = { success: IconCircleCheckFilled, error: IconCircleXFilled, warning: IconAlertTriangleFilled, info: IconInfoCircleFilled } as const;

/** Where a toast stands in the stack. */
export interface ToastPlace {
  index: number;
  /** Points from the edge, always positive. */
  distance: number;
  /** Closed, every toast is as tall as the front one. */
  height: number | undefined;
  open: boolean;
  /** Pushed past the visible ones: faded out, its time on hold. */
  hidden: boolean;
  /** Others are folded behind it. */
  folded: boolean;
}

interface ToastItemProps {
  toast: ToastData;
  place: ToastPlace;
  bottom: boolean;
  /** The side edge it leaves by: 1 right, -1 left, 0 either. */
  toward: -1 | 0 | 1;
  paused: boolean;
  reader: boolean;
  timerMode: ToastTimerMode;
  threshold: number;
  closeLabel: string;
  typeLabels: Record<ToastType, string>;
  onHeight: (id: string, height: number) => void;
  onHold: (held: boolean) => void;
  onToggle: () => void;
}

export function ToastItem({ toast, place, bottom, toward, paused, reader, timerMode, threshold, closeLabel, typeLabels, onHeight, onHold, onToggle }: ToastItemProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const window = useWindowDimensions();
  const { id, type, title, description, duration, dismissible, createdAt, closing } = toast;
  const { index, distance, height, open, hidden, folded } = place;
  const side: 1 | -1 = bottom ? -1 : 1;
  const behind = index > 0 && !open;

  /* ── Place in the stack ── */
  const [fromBack] = useState(index > 0);
  const still = reduced || fromBack;
  const y = useSharedValue(distance * side);
  const size = useSharedValue(behind ? 1 - index * 0.05 : 1);
  const tall = useSharedValue(-1);
  const arrival = useSharedValue(still ? 1 : 0);
  const shown = useSharedValue(0);
  const leaving = useSharedValue(0);
  useEffect(() => { arrival.value = springTo(1, "press", still); }, [arrival, still]);
  useEffect(() => {
    if (closing) return;
    y.value = springTo(distance * side, "settle", reduced);
    size.value = springTo(behind ? 1 - index * 0.05 : 1, "settle", reduced);
    shown.value = fadeTo(hidden ? 0 : 1, "normal", "out");
  }, [distance, side, behind, index, hidden, closing, reduced, y, size, shown]);
  useEffect(() => {
    if (height !== undefined) tall.value = tall.value < 0 ? height : springTo(height, "quick", reduced);
  }, [height, reduced, tall]);

  /* ── Time ── */
  const left = useRef(duration);
  const ring = useSharedValue(1);
  const waiting = timerMode === "sequential" && index > 0;
  const counting = duration > 0 && !closing && !paused && !hidden && !waiting && !(reader && dismissible);
  useEffect(() => { left.current = duration; ring.value = 1; }, [duration, createdAt, waiting, ring]);
  useEffect(() => {
    if (!counting) return;
    const began = Date.now();
    ring.value = withTiming(0, { duration: left.current, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    const timer = setTimeout(() => toastStore.close(id), left.current);
    return () => {
      clearTimeout(timer);
      cancelAnimation(ring);
      left.current = Math.max(0, left.current - (Date.now() - began));
    };
  }, [counting, duration, createdAt, id, ring]);

  /* ── Exit ── */
  const swiped = useRef(false);
  useEffect(() => {
    if (!closing) { swiped.current = false; leaving.value = 0; return; }
    const gone = () => toastStore.remove(id);
    // Removes it even if the animation is cut short.
    const fallback = setTimeout(gone, 1000);
    if (!swiped.current) {
      leaving.value = reduced ? 0 : fadeTo(1, 150, "swift");
      shown.value = fadeTo(0, 150, "swift", reduced, () => { "worklet"; scheduleOnRN(gone); });
    }
    return () => clearTimeout(fallback);
  }, [closing, id, reduced, leaving, shown]);
  // Shown again under the same id while it was leaving.
  useEffect(() => { if (!closing) { shown.value = fadeTo(1, "normal", "out"); dragX.value = 0; dragY.value = 0; } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [createdAt]);

  /* ── Words for a screen reader ── */
  const words = [typeLabels[type], readableText(title), readableText(description)].filter(Boolean).join(", ");
  useEffect(() => {
    if (Platform.OS === "web" || !words) return;
    const urgent = type === "error" || type === "warning";
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(words, { queue: !urgent });
    else AccessibilityInfo.announceForAccessibility(words);
  }, [words, type]);

  /* ── Finger ── */
  const dragX = useSharedValue(0), dragY = useSharedValue(0);
  const startX = useSharedValue(0), startY = useSharedValue(0);
  const across = useSharedValue(true);
  const dragged = useRef(false);
  const hold = (held: boolean) => {
    onHold(held);
    if (!held) setTimeout(() => { dragged.current = false; }, 50);
  };
  const lift = () => { dragged.current = true; };
  const swipeAway = () => { swiped.current = true; toastStore.close(id); };
  const remove = () => toastStore.remove(id);
  const gesture = usePanGesture({
    enabled: !closing,
    minDistance: 6,
    onBegin: (event) => { "worklet"; startX.value = event.absoluteX; startY.value = event.absoluteY; scheduleOnRN(hold, true); },
    onActivate: (event) => {
      "worklet";
      // The translation starts from zero here, so it cannot tell the direction yet.
      across.value = Math.abs(event.absoluteX - startX.value) > Math.abs(event.absoluteY - startY.value);
      scheduleOnRN(lift);
    },
    onUpdate: (event) => {
      "worklet";
      const moved = across.value ? event.translationX : event.translationY;
      // Freely the way it may leave: sideways to the edge it sits at, or back to the edge it came from. A little the other way.
      const free = dismissible && swipeAllowed(across.value, Math.sign(moved), toward, side);
      (across.value ? dragX : dragY).value = free ? moved : rubberBand(moved, GIVE);
    },
    onDeactivate: (event) => {
      "worklet";
      const moved = across.value ? event.translationX : event.translationY;
      const speed = across.value ? event.velocityX : event.velocityY;
      const way = Math.sign(moved);
      const drag = across.value ? dragX : dragY;
      const leaves = dismissible && !event.canceled && swipeDismisses({ across: across.value, moved, speed, toward, side, threshold });
      if (!leaves) { drag.value = springTo(0, "press", reduced, speed); return; }
      const rest = (across.value ? window.width : 240) - Math.abs(moved);
      const time = Math.max(120, Math.min(260, (rest / Math.max(Math.abs(speed), 900)) * 1000));
      scheduleOnRN(swipeAway);
      drag.value = withTiming(moved + way * rest, { duration: time, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
      shown.value = withTiming(0, { duration: time, reduceMotion: ReduceMotion.Never }, () => { "worklet"; scheduleOnRN(remove); });
    },
    onFinalize: () => { "worklet"; scheduleOnRN(hold, false); },
  });

  const placed = useAnimatedStyle(() => ({
    height: tall.value < 0 ? undefined : tall.value,
    opacity: shown.value,
    transform: [
      { translateX: dragX.value },
      { translateY: y.value + dragY.value - ENTER_DISTANCE * side * (1 - arrival.value) },
      { scale: size.value * (0.8 + 0.2 * arrival.value) * (1 + 0.03 * leaving.value) },
    ],
  }));
  const inside = useAnimatedStyle(() => ({ opacity: fadeTo(behind ? 0 : 1, "normal", "out") }), [behind]);
  const countdown = useAnimatedProps(() => ({ strokeDashoffset: RING * (1 - ring.value) }));

  const action = (config: ToastActionConfig | undefined, fallback: ToastActionVariant) => config ? (
    <Button {...ACTION_LOOK[config.variant ?? fallback]} size="xs" onPress={() => { if (dragged.current) return; config.onPress(); if (config.closeOnPress !== false) toastStore.close(id); }}>{config.label}</Button>
  ) : null;
  const first = action(toast.action ?? toast.actions?.primary, toast.action ? "secondary" : "primary");
  const second = action(toast.actions?.secondary, "ghost");
  const ink = toastInk(theme, type);
  const mark = toast.icon === false ? null : toast.icon ?? (type === "loading" ? <SpinnerRing size={ICON - 2} color={ink} /> : type === "default" ? null : <Icon icon={ICONS[type]} />);
  const live: ViewProps = Platform.OS === "web" ? { role: type === "error" || type === "warning" ? "alert" : "status" } : {};

  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <Animated.View
        pointerEvents={closing || hidden ? "none" : "auto"}
        aria-hidden={behind || hidden || closing || undefined}
        importantForAccessibility={behind || hidden || closing ? "no-hide-descendants" : "auto"}
        accessibilityElementsHidden={behind || hidden || closing}
        onAccessibilityEscape={dismissible ? () => toastStore.close(id) : undefined}
        style={[styles.item, bottom ? styles.fromBottom : styles.fromTop, { zIndex: 100 - index }, placed]}
      >
        <Surface role="overlay" piece="notice" radius={theme.radius.toast} style={[styles.surface, { borderWidth: 1, borderColor: theme.surface.overlay.border ?? (theme.surface.overlay.kind === "liquid" ? "transparent" : theme.color.borderMuted) }]}>
          <View style={[styles.clip, { borderRadius: Math.max(0, theme.radius.toast - 1) }]}>
            <Animated.View
              {...live}
              onLayout={(event) => onHeight(id, event.nativeEvent.layout.height + 2)}
              style={[styles.content, { gap: theme.space[2.5], paddingHorizontal: theme.space[3.5], paddingVertical: theme.space[3] }, inside]}
            >
              <View style={styles.body}>
                <Pressable
                  accessibilityLabel={words}
                  accessibilityRole={folded || (open && index === 0) ? "button" : "text"}
                  aria-expanded={folded ? false : undefined}
                  focusable={folded}
                  onPress={() => { if (!dragged.current) onToggle(); }}
                  style={[styles.message, { gap: theme.space[2.5] }]}
                >
                  {mark ? <Mark key={type} color={ink}>{mark}</Mark> : null}
                  <View style={[styles.text, { gap: theme.space[0.5] }]}>
                    {(typeof title === "string" || typeof title === "number") ? <Text size="2" weight="semibold" leading="snug">{title}</Text> : title}
                    {typeof description === "string" || typeof description === "number" ? <Text size="1" tone="muted">{description}</Text> : description}
                  </View>
                </Pressable>
                {first || second ? <View style={[styles.actions, { gap: theme.space[1.5], marginTop: theme.space[2.5], marginStart: mark ? ICON + theme.space[2.5] : 0 }]}>{first}{second}</View> : null}
              </View>
              {dismissible ? (
                <Pressable
                  accessibilityRole="button" accessibilityLabel={closeLabel} scale="icon" radius={CLOSE / 2} onPress={() => { if (!dragged.current) toastStore.close(id); }}
                  style={(state) => [styles.close, { backgroundColor: state.pressed || state.hovered ? theme.color.pressed : "transparent" }]}
                >
                  {duration > 0 ? (
                    <Svg width={CLOSE} height={CLOSE} style={styles.ring}>
                      <Circle cx={CLOSE / 2} cy={CLOSE / 2} r={RADIUS} stroke={ink} strokeOpacity={0.2} strokeWidth={2} fill="none" />
                      <Ring animatedProps={countdown} cx={CLOSE / 2} cy={CLOSE / 2} r={RADIUS} stroke={ink} strokeWidth={2} strokeLinecap="round" strokeDasharray={RING} fill="none" />
                    </Svg>
                  ) : null}
                  <Icon icon={IconX} size={12} stroke={2} color="muted" />
                </Pressable>
              ) : null}
            </Animated.View>
          </View>
        </Surface>
      </Animated.View>
    </GestureDetector>
  );
}

/** Lands when it appears, and again when a loading toast turns into its result. */
function Mark({ color, children }: { color: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const grow = useSharedValue(reduced ? 1 : 0.4);
  useEffect(() => { grow.value = springTo(1, "press", reduced); }, [grow, reduced]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: grow.value }] }));
  return <Animated.View style={[styles.mark, style]}><ContentStyleContext.Provider value={{ color, ownsIcons: true, iconSize: ICON }}>{children}</ContentStyleContext.Provider></Animated.View>;
}

const RADIUS = CLOSE / 2 - 1;
const RING = 2 * Math.PI * RADIUS;

const styles = StyleSheet.create({
  item: { position: "absolute", start: 0, end: 0 },
  // Scaled about the edge that shows past the toast in front.
  fromTop: { top: 0, transformOrigin: "50% 100%" },
  fromBottom: { bottom: 0, transformOrigin: "50% 0%" },
  surface: { flexGrow: 1, flexShrink: 1 },
  clip: { flexGrow: 1, flexShrink: 1, overflow: "hidden" },
  content: { flexDirection: "row", alignItems: "flex-start" },
  body: { flex: 1 },
  message: { flexDirection: "row", alignItems: "center" },
  mark: { width: ICON, height: ICON, alignItems: "center", justifyContent: "center", alignSelf: "flex-start" },
  text: { flex: 1 },
  actions: { flexDirection: "row", flexWrap: "wrap" },
  close: { width: CLOSE, height: CLOSE, alignItems: "center", justifyContent: "center" },
  ring: { position: "absolute", top: 0, start: 0, transform: [{ rotate: "-90deg" }] },
});
