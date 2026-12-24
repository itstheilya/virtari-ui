import { createContext, isValidElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { ContentStyleContext, controlText, readableText, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Overlay, Pressable, Slot, useAnchor, usePresence, type AnchorAlign, type AnchorSide, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { TOOLTIP_MAX, TOOLTIP_MOTION, TOOLTIP_SIZES, tooltipPaint, type TooltipSize, type TooltipVariant } from "./Tooltip.tokens";

interface Delays { delayDuration: number; skipDelayDuration: number; longPressDuration: number; lastClosed: { current: number } }
const defaults: Delays = { delayDuration: 300, skipDelayDuration: 200, longPressDuration: 400, lastClosed: { current: 0 } };
const DelayContext = createContext<Delays>(defaults);

export interface TooltipProviderProps {
  /** Milliseconds a mouse rests on the trigger first. */
  delayDuration?: number;
  /** Going from one trigger to the next within this time skips the delay. */
  skipDelayDuration?: number;
  /** Milliseconds a finger holds the trigger first. */
  longPressDuration?: number;
  children?: ReactNode;
}

/** Optional. Sets the delays for every tooltip inside. */
export function TooltipProvider({ delayDuration = 300, skipDelayDuration = 200, longPressDuration = 400, children }: TooltipProviderProps) {
  const lastClosed = useRef(0);
  const value = useMemo(() => ({ delayDuration, skipDelayDuration, longPressDuration, lastClosed }), [delayDuration, skipDelayDuration, longPressDuration]);
  return <DelayContext.Provider value={value}>{children}</DelayContext.Provider>;
}

/** Milliseconds to move the mouse from the trigger onto the tooltip. */
const GRACE = 200;

/** `touch` stays until the next tap. `pointer` follows the mouse or keyboard focus. */
type Cause = "touch" | "pointer";

interface TooltipContextValue {
  open: boolean;
  cause: Cause;
  show: (cause: Cause, delay: number) => void;
  hide: (delay: number) => void;
  triggerRef: { current: ViewRef | null };
  /** When the finger that opened it lifted. */
  released: { current: number };
  contentId: string;
  /** What screen readers say after the trigger's name. */
  hint: string | undefined;
  setHint: (hint: string | undefined) => void;
  delay: number;
}
const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltip(part: string) {
  const tooltip = useContext(TooltipContext);
  if (!tooltip) throw new Error(`Virtari: ${part} must be used inside <Tooltip>.`);
  return tooltip;
}

export interface TooltipProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Overrides the provider for this one. */
  delayDuration?: number;
  children?: ReactNode;
}

export function Tooltip({ open: controlled, defaultOpen = false, onOpenChange, delayDuration, children }: TooltipProps) {
  const delays = useContext(DelayContext);
  const [open, setOpen] = useControllableState({ value: controlled, defaultValue: defaultOpen, onChange: onOpenChange });
  const [cause, setCause] = useState<Cause>("touch");
  const [hint, setHint] = useState<string>();
  const triggerRef = useRef<ViewRef | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const released = useRef(0);
  const contentId = useId();
  const { lastClosed, skipDelayDuration } = delays;

  const after = useCallback((delay: number, run: () => void) => {
    clearTimeout(timer.current);
    if (delay > 0) timer.current = setTimeout(run, delay);
    else run();
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = useCallback((next: Cause, delay: number) => {
    const soon = next === "pointer" && Date.now() - lastClosed.current < skipDelayDuration;
    after(soon ? 0 : delay, () => { setCause(next); setOpen(true); });
  }, [after, setOpen, lastClosed, skipDelayDuration]);
  const hide = useCallback((delay: number) => after(delay, () => setOpen(false)), [after, setOpen]);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) lastClosed.current = Date.now();
    wasOpen.current = open;
  }, [open, lastClosed]);

  const delay = delayDuration ?? delays.delayDuration;
  const value = useMemo(() => ({ open, cause, show, hide, triggerRef, released, contentId, hint, setHint, delay }), [open, cause, show, hide, contentId, hint, delay]);
  return <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>;
}

export interface TooltipTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}

/** Hold it, rest a mouse on it or focus it with a keyboard. Its own press still works. */
export function TooltipTrigger({ asChild = false, children, ref, onLongPress, onPressOut, onHoverIn, onHoverOut, onFocus, onBlur, onPress, accessibilityHint, ...props }: TooltipTriggerProps) {
  const { open, cause, show, hide, triggerRef, released, contentId, hint, delay } = useTooltip("TooltipTrigger");
  const { longPressDuration } = useContext(DelayContext);
  const attach = useMemo(() => mergeRefs<ViewRef>(triggerRef, ref), [triggerRef, ref]);
  const child = isValidElement<{ accessibilityLabel?: string }>(children) ? children : null;
  const name = props.accessibilityLabel ?? child?.props.accessibilityLabel ?? readableText(children);
  // A tooltip that only repeats the name would be read twice.
  const spoken = accessibilityHint ?? (hint && hint !== name ? hint : undefined);
  // The browser keeps the handler it had when the mouse came in, so this one reads the latest state.
  const leave = useEvent((event: Parameters<NonNullable<typeof onHoverOut>>[0]) => {
    onHoverOut?.(event);
    // The gap leaves time to move onto the tooltip.
    if (cause === "pointer" || !open) hide(open ? GRACE : 0);
  });
  const shared = {
    ...props,
    delayLongPress: longPressDuration,
    accessibilityHint: spoken,
    ...(Platform.OS === "web" && open ? { "aria-describedby": contentId } : null),
    onLongPress: (event: Parameters<NonNullable<typeof onLongPress>>[0]) => { onLongPress?.(event); show("touch", 0); },
    onPressOut: (event: Parameters<NonNullable<typeof onPressOut>>[0]) => { onPressOut?.(event); released.current = Date.now(); },
    onPress: (event: Parameters<NonNullable<typeof onPress>>[0]) => { onPress?.(event); if (cause === "pointer" || !open) hide(0); },
    onHoverIn: (event: Parameters<NonNullable<typeof onHoverIn>>[0]) => { onHoverIn?.(event); show("pointer", delay); },
    onHoverOut: leave,
    onFocus: (event: Parameters<NonNullable<typeof onFocus>>[0]) => {
      onFocus?.(event);
      const target = event.target as unknown as { matches?: (selector: string) => boolean };
      if (Platform.OS !== "web" || target.matches?.(":focus-visible")) show("pointer", 0);
    },
    onBlur: (event: Parameters<NonNullable<typeof onBlur>>[0]) => { onBlur?.(event); if (cause === "pointer") hide(0); },
  };
  if (asChild) return <Slot {...shared} ref={attach as Ref<unknown>}>{children}</Slot>;
  return <Pressable accessibilityRole="button" {...shared} ref={attach}>{controlText(children)}</Pressable>;
}

export interface TooltipContentProps extends Omit<ViewProps, "ref" | "style"> {
  size?: TooltipSize;
  /** Color. The words still have to carry the meaning. */
  variant?: TooltipVariant;
  arrow?: boolean;
  side?: AnchorSide;
  align?: AnchorAlign;
  sideOffset?: number;
  collisionPadding?: number;
  /** What screen readers say after the trigger's name. Defaults to the words inside. */
  hint?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export function TooltipContent({
  size = "md", variant = "default", arrow = false, side = "top", align = "center", sideOffset = 6, collisionPadding = 8, hint, style, children, ref, ...props
}: TooltipContentProps) {
  const tooltip = useTooltip("TooltipContent");
  const { open, cause, show, hide, triggerRef, released, contentId, setHint } = tooltip;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const metrics = TOOLTIP_SIZES[size];
  const paint = tooltipPaint(theme, variant);

  const words = hint ?? readableText(children);
  useEffect(() => { setHint(words || undefined); return () => setHint(undefined); }, [words, setHint]);

  const anchor = useAnchor({ open, side, align, sideOffset: sideOffset + (arrow ? metrics.arrow / 2 : 0), collisionPadding });
  const { triggerRef: placeAt } = anchor;
  // Runs before the anchor measures.
  useLayoutEffect(() => { if (open) placeAt.current = triggerRef.current; }, [open, placeAt, triggerRef]);
  const { mounted, progress, opacity } = usePresence(open, { spring: TOOLTIP_MOTION.spring, exit: TOOLTIP_MOTION.time, ready: anchor.ready });

  const last = useRef(anchor);
  if (anchor.ready) last.current = anchor;
  const at = open ? anchor : last.current;
  const from = at.side === "top" ? { x: 0, y: 1 } : at.side === "bottom" ? { x: 0, y: -1 } : { x: (at.side === "start") !== rtl ? 1 : -1, y: 0 };
  const { x: fromX, y: fromY } = from;
  const pose = useAnimatedStyle(() => {
    const away = reduced ? 0 : 1 - progress.value;
    return {
      opacity: opacity.value,
      transform: [
        { translateX: away * TOOLTIP_MOTION.shift * fromX },
        { translateY: away * TOOLTIP_MOTION.shift * fromY },
        { scale: 1 - away * (1 - (open ? TOOLTIP_MOTION.enter : TOOLTIP_MOTION.exit)) },
      ],
    };
  });
  const content = useMemo(() => ({ color: paint.ink, text: theme.type(metrics.text, "medium", "snug"), iconSize: 14 }), [paint.ink, theme, metrics]);
  if (!mounted) return null;

  const { transformOrigin, ...position } = at.style;
  return (
    <Overlay
      open={open}
      layer={theme.layer.tooltip}
      // Browsers send a late click where the holding finger lifted, which is now this layer.
      onDismiss={() => { if (cause === "pointer" || Date.now() - released.current > 100) hide(0); }}
      // Held open by touch it stays until the next tap, however long reading takes.
      dismissOnPressOutside={cause === "touch"}
    >
      <View
        onLayout={anchor.onContentLayout}
        style={[position, { maxWidth: Math.min(TOOLTIP_MAX, typeof position.maxWidth === "number" ? position.maxWidth : TOOLTIP_MAX) }]}
        onPointerEnter={cause === "pointer" ? () => show("pointer", 0) : undefined}
        onPointerLeave={cause === "pointer" ? () => hide(GRACE) : undefined}
      >
        <Animated.View style={[transformOrigin ? { transformOrigin } : null, pose]}>
          <View
            {...props}
            ref={ref}
            nativeID={contentId}
            role={"tooltip" as ViewProps["role"]}
            style={[
              {
                paddingHorizontal: theme.space[metrics.inline], paddingVertical: theme.space[metrics.block], borderRadius: theme.radius.tooltip,
                backgroundColor: paint.fill, borderWidth: 1, borderColor: paint.border, boxShadow: paint.shadow,
              },
              style,
            ]}
          >
            <ContentStyleContext.Provider value={content}>{controlText(children)}</ContentStyleContext.Provider>
          </View>
          {arrow ? <Arrow at={at.arrow} side={at.side} size={metrics.arrow} fill={paint.fill} border={paint.border} rtl={rtl} /> : null}
        </Animated.View>
      </View>
    </Overlay>
  );
}

/** Drawn over the edge of the box, so a bordered tooltip and its arrow share one outline. */
function Arrow({ at, side, size, fill, border, rtl }: { at: number; side: AnchorSide; size: number; fill: string; border: string; rtl: boolean }) {
  const physical = side === "start" ? (rtl ? "right" : "left") : side === "end" ? (rtl ? "left" : "right") : side;
  const wide = size * 1.5, tall = size / 2 + 1;
  const along = at - wide / 2, out = 1 - wide;
  const spot: ViewStyle = { top: { left: along, bottom: out }, bottom: { left: along, top: out }, left: { top: along, right: out }, right: { top: along, left: out } }[physical];
  const rotate = { top: 0, bottom: 180, left: 270, right: 90 }[physical];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { direction: "ltr" }]}>
      <View style={[{ position: "absolute", width: wide, height: wide, transform: [{ rotate: `${rotate}deg` }] }, spot]}>
        <Svg width={wide} height={wide}>
          <Path d={`M0 0H${wide}L${wide / 2} ${tall}Z`} fill={fill} />
          <Path d={`M0 1L${wide / 2} ${tall}L${wide} 1`} fill="none" stroke={border} strokeWidth={1} />
        </Svg>
      </View>
    </View>
  );
}
