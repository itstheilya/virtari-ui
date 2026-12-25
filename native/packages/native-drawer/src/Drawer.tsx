import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, useWindowDimensions, type AccessibilityActionEvent, type LayoutChangeEvent, type ScrollViewProps, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, GestureStateManager, useNativeGesture, usePanGesture, type PanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, measure, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { ContentStyleContext, Surface, controlText, useDirection, useReducedMotion, useTheme, CornerInside, type SurfaceProps } from "@virtari-packages/native-core";
import {
  ModalClose, ModalContext, ModalScroll, ModalTrigger, SectionContext, useModalArea, useModalContext, useModalRoot, useScrollState, useSection, useSections,
  type ModalRootOptions, type ModalTriggerProps, type ScrollState,
} from "@virtari-packages/native-dialog";
import { Overlay, Pressable, useWindowClass } from "@virtari-packages/native-primitives";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { fadeTo, mergeRefs, rubberBand, springTo, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import {
  BLEED, CLEAR, GIVE, HANDLE, MAX_WIDTH, RESIST, STACK_BELOW, adaptiveWidth, drawerMetrics,
  type DrawerDirection, type DrawerHeaderVariant, type DrawerIndicatorPlacement, type DrawerSizeMode,
} from "./Drawer.tokens";
import { pickSnap, resolveSnaps, type DrawerSnapBehavior } from "./settle";
import { useBrowserDrag } from "./webDrag";

/** Up to 1 is a share of the room there is, more is points. */
export type DrawerSnapPoint = number;
export type DrawerDeclaredSize = number | ((room: { width: number; height: number }) => number);

interface Settings {
  /** Edge it comes from. `left` and `right` swap sides in right-to-left. */
  direction: DrawerDirection;
  /** `adaptive` hugs its content, `full` takes all the room, `fixed` takes `size`. */
  sizeMode: DrawerSizeMode;
  size?: DrawerDeclaredSize;
  /** Floats the drawer this far from the screen edges, with all corners round. */
  offset: number;
  /** Heights it can rest at, such as `[0.5, 1]`. For a side drawer, widths. */
  snapPoints?: readonly DrawerSnapPoint[];
  /** `staged` moves one snap point at a time, `closest` goes to the nearest. */
  snapBehavior: DrawerSnapBehavior;
  /** How much of the lowest height may be left before letting go closes it. */
  closeThreshold: number;
  /** Points per millisecond that count as a flick. */
  velocityThreshold: number;
  indicator: DrawerIndicatorPlacement;
  headerVariant: DrawerHeaderVariant;
  /** Only the handle can be dragged. Use it around your own lists, maps or canvases. */
  dragHandleOnly: boolean;
  /** Gives a little when pulled past fully open. */
  stretch: boolean;
  /** False keeps the page behind usable, without a backdrop. */
  modal: boolean;
  /** False means dragging, a tap outside and back do not close it. `DrawerClose` still does. */
  dismissible: boolean;
}

export interface DrawerProps extends ModalRootOptions, Partial<Settings> {
  activeSnapPoint?: DrawerSnapPoint;
  /** Defaults to the last one listed. */
  defaultSnapPoint?: DrawerSnapPoint;
  onActiveSnapPointChange?: (value: DrawerSnapPoint) => void;
  children?: ReactNode;
}

interface DrawerContextValue extends Settings { snap: DrawerSnapPoint; setSnap: (value: DrawerSnapPoint) => void }
const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawer(part: string) {
  const drawer = useContext(DrawerContext);
  if (!drawer) throw new Error(`Virtari: ${part} must be used inside <Drawer>.`);
  return drawer;
}

export function Drawer({
  children, open, defaultOpen, onOpenChange, activeSnapPoint, defaultSnapPoint, onActiveSnapPointChange,
  direction = "bottom", sizeMode = "adaptive", size, offset = 0, snapPoints, snapBehavior = "staged", closeThreshold = 0.5, velocityThreshold = 0.5,
  indicator = direction === "bottom" || direction === "top" ? "inside" : "hidden", headerVariant = direction === "bottom" || direction === "top" ? "plain" : "bordered",
  dragHandleOnly = false, stretch = true, modal = true, dismissible = true,
}: DrawerProps) {
  const root = useModalRoot({ open, defaultOpen, onOpenChange });
  const [snap, setSnap] = useControllableState({ value: activeSnapPoint, defaultValue: defaultSnapPoint ?? snapPoints?.at(-1) ?? 1, onChange: onActiveSnapPointChange });
  const value = useMemo<DrawerContextValue>(
    () => ({ direction, sizeMode, size, offset, snapPoints, snapBehavior, closeThreshold, velocityThreshold, indicator, headerVariant, dragHandleOnly, stretch, modal, dismissible, snap, setSnap }),
    [direction, sizeMode, size, offset, snapPoints, snapBehavior, closeThreshold, velocityThreshold, indicator, headerVariant, dragHandleOnly, stretch, modal, dismissible, snap, setSnap],
  );
  return (
    <ModalContext.Provider value={root}>
      <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>
    </ModalContext.Provider>
  );
}

export type DrawerTriggerProps = ModalTriggerProps;
export type DrawerCloseProps = ModalTriggerProps;
export const DrawerTrigger = ModalTrigger;
export const DrawerClose = ModalClose;

interface PanelContextValue {
  scroll: ScrollState;
  pan: PanGesture;
  keyboard: number;
  stacked: boolean;
  /** Room for a notch or home indicator that the outermost sections add to their padding. */
  safe: { top: number; bottom: number };
  /** A handle sits above the header. */
  handled: boolean;
}
const PanelContext = createContext<PanelContextValue | null>(null);

function usePanel(part: string) {
  const panel = useContext(PanelContext);
  if (!panel) throw new Error(`Virtari: ${part} must be used inside <DrawerContent>.`);
  return panel;
}

export interface DrawerContentProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  /** Spoken name of the handle that moves between snap points. */
  handleLabel?: string;
  /** Spoken name of the handle when all it can do is close. */
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export function DrawerContent(props: DrawerContentProps) {
  const context = useModalContext("DrawerContent");
  const [mounted, setMounted] = useState(context.open);
  if (context.open && !mounted) setMounted(true);
  if (!mounted) return null;
  return <Panel {...props} onGone={() => setMounted(false)} />;
}

function Panel({ onGone, handleLabel = "Resize", closeLabel = "Close", style, children, ref, ...props }: DrawerContentProps & { onGone: () => void }) {
  const context = useModalContext("DrawerContent");
  const drawer = useDrawer("DrawerContent");
  const { open, setOpen } = context;
  const { direction, sizeMode, size, offset, snapPoints, snapBehavior, closeThreshold, velocityThreshold, indicator, dragHandleOnly, stretch, modal, dismissible, snap, setSnap } = drawer;
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const area = useModalArea(open);
  const sections = useSections();
  const has = sections.sections;
  const scroll = useScrollState();
  const [node, setNode] = useState<ViewRef | null>(null);

  const vertical = direction === "bottom" || direction === "top";
  const floating = offset > 0;
  const { keyboard } = area;

  // Room along the way it opens. The keyboard takes from it, because it always covers the bottom.
  const edge = floating && direction === "bottom" ? Math.max(offset, keyboard ? offset : insets.bottom) : floating && direction === "top" ? Math.max(offset, insets.top) : offset;
  const far = direction === "bottom" ? insets.top + CLEAR.block : direction === "top" ? CLEAR.block + (keyboard ? 0 : insets.bottom) : 0;
  const room = Math.max(120, (vertical ? area.height - keyboard : area.width) - edge - far - (vertical ? 0 : offset));
  const declared = typeof size === "function" ? size({ width: area.width, height: area.height }) : size;
  const wanted = declared === undefined ? undefined : declared <= 1 ? declared * room : declared;
  const along = sizeMode === "full" ? room
    : wanted !== undefined ? Math.min(wanted, room)
    : vertical ? null : Math.min(adaptiveWidth(area.width), room - (floating ? 0 : CLEAR.inline));
  const staged = !!snapPoints?.length;
  const [natural, setNatural] = useState<number | null>(null);
  const full = staged ? along ?? room : along ?? natural;
  const key = staged ? snapPoints.join() : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stages = useMemo(() => resolveSnaps(staged ? snapPoints : undefined, full ?? 0), [key, staged, full]);
  const index = Math.max(0, stages.findIndex((stage) => stage.value === snap));
  const snaps = useMemo(() => stages.map((stage) => stage.size), [stages]);
  const target = snaps[index] ?? null;
  const lowest = snaps[0] ?? 0, highest = snaps.at(-1) ?? 0;

  const across = vertical ? area.width - (floating ? 2 * offset : 0) : along ?? room;
  const width = vertical ? Math.min(across, MAX_WIDTH) : across;
  const capped = vertical && width < across;

  /** Visible length. Past `highest` it is being pulled, below `lowest` it is on its way out. */
  const at = useSharedValue(0);
  /** Where it is going: a length, 0 for closed, -1 before it first opens. */
  const goal = useSharedValue(-1);
  const veil = useSharedValue(reduced ? 0 : 1);
  const held = useSharedValue(false);

  const live = useRef({ open, target, index, stages });
  live.current = { open, target, index, stages };
  const gone = useCallback(() => { if (!live.current.open) onGone(); }, [onGone]);

  const settle = useCallback((animate: boolean) => {
    const { target: to } = live.current;
    if (to === null) return;
    goal.value = to;
    at.value = animate ? springTo(to, "glide", reduced) : to;
    if (reduced) veil.value = fadeTo(1, "fast");
  }, [at, goal, veil, reduced]);

  const placed = useRef<{ target: number; index: number } | null>(null);
  useEffect(() => {
    if (!open) {
      placed.current = null;
      // A drag that ends in closing has already sent it off.
      if (goal.value === 0) { if (at.value <= 0.5) gone(); return; }
      goal.value = 0;
      if (reduced) {
        veil.value = fadeTo(0, "fast", "swift", false, (finished) => { "worklet"; if (finished) { at.value = 0; scheduleOnRN(gone); } });
      } else {
        at.value = fadeTo(0, "slow", "ios", false, (finished) => { "worklet"; if (finished) scheduleOnRN(gone); });
      }
      return;
    }
    if (target === null) return;
    const before = placed.current;
    placed.current = { target, index };
    if (before && before.target === target && before.index === index) return;
    // New content or a keyboard changed its size, not its stage, so it is simply that size now.
    const resting = !!before && before.index === index && Math.abs(at.value - before.target) < 1;
    settle(!resting);
  }, [open, target, index, reduced, at, goal, veil, gone, settle]);

  // While typing, all of the room is for the form. In a low window, such as a phone on its side, half of it would show one row.
  const { short } = useWindowClass();
  const cramped = keyboard > 0 || (vertical && short);
  useEffect(() => {
    const top = live.current.stages.at(-1);
    if (cramped && top) setSnap(top.value);
  }, [cramped, setSnap]);

  const dragged = useRef(0);
  const markDragged = useCallback(() => { dragged.current = Date.now(); }, []);
  // The owner may refuse either change, so afterwards it rests wherever the props say.
  const recover = useCallback((sent: number) => {
    requestAnimationFrame(() => { if (live.current.open && live.current.target !== null && live.current.target !== sent) settle(true); });
  }, [settle]);
  const requestClose = useCallback(() => { setOpen(false); recover(0); }, [setOpen, recover]);
  const requestSnap = useCallback((next: number) => {
    const stage = live.current.stages[next];
    if (!stage) return;
    placed.current = { target: stage.size, index: next };
    setSnap(stage.value);
    recover(stage.size);
  }, [setSnap, recover]);

  const raw = useSharedValue(0), last = useSharedValue(0);
  /** Points per millisecond, smoothed over the last few moves, and when it was last updated. */
  const speed = useSharedValue(0), moved = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0 });
  const inBody = useSharedValue(false), owns = useSharedValue(false);
  const hasBody = !!has.body;
  /** Turns a finger's movement into opening (positive) or closing. */
  const sign = direction === "top" ? 1 : direction === "bottom" ? -1 : (direction === "left") !== rtl ? 1 : -1;
  const { ref: bodyRef, offset: scrolled, max: scrollable, hold } = scroll;

  const pan = usePanGesture({
    enabled: open && target !== null,
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || event.numberOfTouches > 1) return;
      from.value = { x: touch.absoluteX, y: touch.absoluteY };
      hold.value = -1;
      const box = hasBody && vertical ? measure(bodyRef) : null;
      inBody.value = !!box && touch.absoluteX >= box.pageX && touch.absoluteX <= box.pageX + box.width && touch.absoluteY >= box.pageY && touch.absoluteY <= box.pageY + box.height;
    },
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || held.value) return;
      const dx = Math.abs(touch.absoluteX - from.value.x), dy = Math.abs(touch.absoluteY - from.value.y);
      const main = vertical ? dy : dx, other = vertical ? dx : dy;
      if (other > 8 && other > main) GestureStateManager.fail(event.handlerTag);
      else if (main > 6 && main >= other) GestureStateManager.activate(event.handlerTag);
    },
    onActivate: (event) => {
      "worklet";
      held.value = true;
      owns.value = false;
      speed.value = 0;
      moved.value = performance.now();
      cancelAnimation(at);
      raw.value = at.value;
      last.value = vertical ? event.absoluteY : event.absoluteX;
      scheduleOnRN(markDragged);
    },
    onUpdate: (event) => {
      "worklet";
      const point = vertical ? event.absoluteY : event.absoluteX;
      const step = (point - last.value) * sign;
      last.value = point;
      const now = performance.now(), dt = Math.max(now - moved.value, 1);
      moved.value = now;
      if (!step) return;
      if (inBody.value && scrollable.value > 0.5) {
        // Scrolling comes first, except to pull the drawer up to its full height or, from the start of the content, to pull it closed.
        const atStart = direction === "bottom" ? scrolled.value <= 0.5 : scrolled.value >= scrollable.value - 0.5;
        const scrolls = step > 0 ? raw.value >= highest - 0.5 : !atStart && raw.value >= highest - 0.5;
        if (scrolls) { hold.value = -1; owns.value = false; speed.value = 0; return; }
        if (hold.value < 0) hold.value = scrolled.value;
      }
      owns.value = true;
      speed.value += (step / dt - speed.value) * (1 - Math.exp(-dt / 24));
      const next = raw.value + step;
      raw.value = next;
      if (next > highest) at.value = highest + (stretch && !reduced ? rubberBand(next - highest, GIVE) : 0);
      else if (next < lowest && !dismissible) at.value = lowest - (reduced ? 0 : rubberBand(lowest - next, RESIST));
      else at.value = Math.max(0, next);
    },
    onFinalize: (event) => {
      "worklet";
      if (!held.value) return;
      held.value = false;
      scheduleOnRN(markDragged);
      // A finger that stops before it lifts is not throwing.
      const velocity = owns.value && !event.canceled && performance.now() - moved.value < 80 ? speed.value : 0;
      const landing = event.canceled ? index : pickSnap({ size: at.value, start: index, velocity, snaps, behavior: snapBehavior, closeThreshold, velocityThreshold, dismissible });
      const release = () => { "worklet"; hold.value = -1; };
      if (landing < 0) {
        goal.value = 0;
        at.value = reduced
          ? fadeTo(0, 0, "swift", false, () => { "worklet"; scheduleOnRN(gone); })
          : withSpring(0, { ...LEAVE, velocity: Math.min(velocity, 0) * 1000 }, (finished) => { "worklet"; if (finished) scheduleOnRN(gone); });
        scheduleOnRN(requestClose);
        return;
      }
      goal.value = snaps[landing]!;
      at.value = springTo(snaps[landing]!, "glide", reduced, velocity * 1000, release);
      if (landing !== index) scheduleOnRN(requestSnap, landing);
    },
  });

  useBrowserDrag(node, open && target !== null && !dragHandleOnly, (dx, dy) => {
    if (!vertical) return Math.abs(dx) > Math.abs(dy);
    if (Math.abs(dx) > Math.abs(dy)) return false;
    if (!inBody.value || scrollable.value <= 0.5 || at.value < highest - 0.5) return true;
    return dy * sign < 0 && (direction === "bottom" ? scrolled.value <= 0.5 : scrolled.value >= scrollable.value - 0.5);
  }, () => held.value || Date.now() - dragged.current < 60);

  const known = target !== null;
  const lift = area.keyboardInset;
  const pose = useAnimatedStyle(() => {
    const hidden = lowest ? Math.max(0, 1 - at.value / lowest) * (lowest + edge + (floating ? 24 : 0)) : 0;
    const pulled = Math.max(0, at.value - highest);
    const move = (pulled - hidden) * sign;
    const raised = direction === "bottom" ? -lift.value : 0;
    return {
      opacity: known ? veil.value : 0,
      transform: vertical ? [{ translateY: move + raised }] : [{ translateX: move }],
    };
  });
  const stage = useAnimatedStyle(() => {
    if (!staged) return {};
    const visible = Math.max(lowest, Math.min(at.value, highest));
    return vertical ? { height: visible } : { width: visible };
  });
  const shown = useDerivedValue(() => (known && lowest ? Math.max(0, Math.min(1, at.value / lowest)) * veil.value : 0));

  const onPanelLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (vertical && !staged && along === null && height > 0) setNatural((now) => (now !== null && Math.abs(now - height) < 0.5 ? now : height));
  };

  const safe = {
    top: floating || direction === "bottom" ? 0 : insets.top,
    bottom: floating || direction === "top" || keyboard > 0 ? 0 : insets.bottom,
  };
  const inside = indicator === "inside" || indicator === "progress";
  const panel = useMemo<PanelContextValue>(
    () => ({ scroll, pan, keyboard, stacked: width < STACK_BELOW || fontScale > 1.3, safe: { top: safe.top, bottom: safe.bottom }, handled: inside && direction === "bottom" }),
    [scroll, pan, keyboard, width, fontScale, safe.top, safe.bottom, inside, direction],
  );

  const place: ViewStyle = vertical
    ? {
        start: capped ? (area.width - width) / 2 : floating ? offset : 0,
        width,
        ...(direction === "bottom" ? { bottom: edge } : { top: edge }),
        ...(staged ? null : along === null ? { maxHeight: room } : { height: along }),
      }
    : {
        ...(direction === "left" ? { start: edge } : { end: edge }),
        width: along ?? room,
        top: floating ? Math.max(offset, insets.top) : 0,
        bottom: floating ? Math.max(offset, keyboard ? keyboard + offset : insets.bottom) : keyboard,
      };
  const radius = theme.radius.drawer;
  const corners: SurfaceProps["radius"] = floating ? radius
    : direction === "bottom" ? [radius, radius, 0, 0] : direction === "top" ? [0, 0, radius, radius]
    : direction === "left" ? [0, radius, radius, 0] : [radius, 0, 0, radius];
  // Side insets in landscape, unless a gap already clears them.
  const left = floating || capped || direction === "right" && !rtl || direction === "left" && rtl ? 0 : insets.left;
  const right = floating || capped || direction === "left" && !rtl || direction === "right" && rtl ? 0 : insets.right;

  const handle = indicator === "hidden" ? null : (
    <Handle
      direction={direction} placement={indicator} at={at} lowest={lowest} highest={highest} held={held} closeThreshold={closeThreshold} gesture={dragHandleOnly ? pan : null}
      label={snaps.length > 1 ? handleLabel : dismissible ? closeLabel : null}
      count={snaps.length} index={index}
      onStep={(by) => {
        if (snaps.length <= 1) { setOpen(false); return; }
        const next = by === 0 ? (index + 1) % snaps.length : index + by;
        const to = stages[next];
        if (to) setSnap(to.value);
        else if (next < 0 && dismissible) setOpen(false);
      }}
    />
  );
  const attach = useMemo(() => mergeRefs<ViewRef>(setNode, ref), [ref]);

  const body = (
    <Animated.View
      aria-labelledby={has.title ? context.titleId : undefined}
      onAccessibilityEscape={dismissible ? () => setOpen(false) : undefined}
      {...(Platform.OS === "web" ? { ...(modal ? { "aria-modal": true } : null), ...(has.description ? { "aria-describedby": context.descriptionId } : null) } : null)}
      {...props}
      ref={attach as never}
      role="dialog"
      onLayout={onPanelLayout}
      style={[styles.panel, place, pose, stage]}
    >
      <Surface role="overlay" piece="sheet" radius={corners} style={[along !== null || staged || !vertical ? styles.grow : styles.shrink, floating ? null : EDGE[direction], style]}>
        <View style={[styles.grow, floating ? { borderRadius: radius - 1 } : { borderTopStartRadius: corner(corners, 0), borderTopEndRadius: corner(corners, 1), borderBottomEndRadius: corner(corners, 2), borderBottomStartRadius: corner(corners, 3) }, { overflow: "hidden", paddingStart: rtl ? right : left, paddingEnd: rtl ? left : right }]}>
          {inside && direction === "bottom" ? handle : null}
          <ModalContext.Provider value={context}>
            <DrawerContext.Provider value={drawer}>
              <SectionContext.Provider value={sections}>
                <PanelContext.Provider value={panel}><CornerInside outer={radius} gap={drawerMetrics(theme).inline}>{controlText(children)}</CornerInside></PanelContext.Provider>
              </SectionContext.Provider>
            </DrawerContext.Provider>
          </ModalContext.Provider>
          {has.footer || has.body || (inside && direction === "top") ? null : <View style={{ height: safe.bottom }} />}
          {inside && direction !== "bottom" ? handle : null}
        </View>
      </Surface>
      {indicator === "outside" ? handle : null}
    </Animated.View>
  );

  return (
    <Overlay
      open={open}
      modal={modal}
      layer={theme.layer.modal}
      scrim={modal ? shown : undefined}
      triggerRef={context.triggerRef}
      onDismiss={() => setOpen(false)}
      dismissOnPressOutside={modal && dismissible}
      dismissOnBack={dismissible}
    >
      <View ref={area.ref} onLayout={area.onLayout} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {dragHandleOnly ? body : <GestureDetector gesture={pan} touchAction={vertical ? "none" : "pan-y"}>{body}</GestureDetector>}
      </View>
    </Overlay>
  );
}

const corner = (radius: SurfaceProps["radius"], i: number) => (Array.isArray(radius) ? Math.max(0, (radius as readonly number[])[i]! - 1) : 0);
/** Leaves at the speed it was thrown, a little faster than it lands, and never bounces. */
const LEAVE = { mass: 1, stiffness: 400, damping: 40, overshootClamping: true };

interface HandleProps {
  direction: DrawerDirection;
  placement: DrawerIndicatorPlacement;
  at: SharedValue<number>;
  lowest: number;
  highest: number;
  held: SharedValue<boolean>;
  closeThreshold: number;
  gesture: PanGesture | null;
  /** Null when there is nothing it could do. */
  label: string | null;
  count: number;
  index: number;
  /** One stage up or down, or 0 for the next one around. */
  onStep: (by: -1 | 0 | 1) => void;
}

/** What to pull. A tap on it does what a drag does, for people who cannot drag. */
function Handle({ direction, placement, at, lowest, highest, held, closeThreshold, gesture, label, count, index, onStep }: HandleProps) {
  const theme = useTheme();
  const vertical = direction === "bottom" || direction === "top";
  const { length, thickness, pad } = HANDLE;
  const bar: ViewStyle = { width: vertical ? length : thickness, height: vertical ? thickness : length, borderRadius: thickness / 2, overflow: "hidden" };
  const tension = useAnimatedStyle(() => {
    const pull = held.value ? Math.max(0, Math.min(1, (at.value - highest) / GIVE)) : 0;
    const long = 1 + 0.32 * pull, thin = 1 - 0.14 * pull;
    return { transform: [{ scaleX: vertical ? long : thin }, { scaleY: vertical ? thin : long }] };
  });
  const fill = useAnimatedStyle(() => {
    const done = lowest ? Math.max(0, Math.min(1, (lowest - at.value) / Math.max(1, lowest * (1 - closeThreshold)))) : 0;
    return { transform: [{ scaleX: vertical ? done : 1 }, { scaleY: vertical ? 1 : done }] };
  });
  const outside = placement === "outside";
  const spot: ViewStyle = outside
    ? direction === "bottom" ? { position: "absolute", bottom: "100%", start: 0, end: 0 }
      : direction === "top" ? { position: "absolute", top: "100%", start: 0, end: 0 }
      : direction === "left" ? { position: "absolute", start: "100%", top: 0, bottom: 0 }
      : { position: "absolute", end: "100%", top: 0, bottom: 0 }
    : vertical ? {}
    : { position: "absolute", top: 0, bottom: 0, ...(direction === "left" ? { end: 0 } : { start: 0 }) };
  const stages = count > 1;
  const drawing = (
    <Pressable
      accessible={label !== null}
      aria-hidden={label === null || undefined}
      disabled={label === null}
      focusable={label !== null}
      accessibilityRole="button"
      accessibilityLabel={label ?? undefined}
      accessibilityValue={stages ? { min: 1, max: count, now: index + 1, text: `${index + 1}/${count}` } : undefined}
      accessibilityActions={stages ? [{ name: "increment" }, { name: "decrement" }] : undefined}
      onAccessibilityAction={(event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === "increment") onStep(1);
        else if (event.nativeEvent.actionName === "decrement") onStep(-1);
      }}
      onPress={() => onStep(0)}
      radius={theme.radius.md}
      ringInset
      hitSlop={vertical ? { top: 12, bottom: 12 } : { left: 12, right: 12 }}
      style={[{ alignItems: "center", justifyContent: "center", [vertical ? "paddingVertical" : "paddingHorizontal"]: pad }, spot]}
    >
      <Animated.View style={[bar, { backgroundColor: outside ? theme.color.bg : theme.surface.field.line }, tension]}>
        {placement === "progress" ? <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.color.primarySolid }, fill]} /> : null}
      </Animated.View>
    </Pressable>
  );
  return gesture ? <GestureDetector gesture={gesture} touchAction="none">{drawing}</GestureDetector> : drawing;
}

export interface DrawerHeaderProps extends ViewProps {
  /** `bordered` adds a line below. A plain header gets one while content scrolls under it. */
  variant?: DrawerHeaderVariant;
}

export function DrawerHeader({ variant, style, children, ...props }: DrawerHeaderProps) {
  const theme = useTheme();
  const { headerVariant } = useDrawer("DrawerHeader");
  const { safe, handled } = usePanel("DrawerHeader");
  const { inline, block, gap } = drawerMetrics(theme);
  const { body } = useSection("header");
  const bordered = (variant ?? headerVariant) === "bordered";
  return (
    <View
      {...props}
      style={[
        { flexShrink: 0, gap: theme.spacing.labelGap, paddingHorizontal: inline, paddingTop: handled ? theme.space[2] : Math.max(block, safe.top), paddingBottom: body && !bordered ? 0 : gap },
        bordered ? { borderBottomWidth: 1, borderBottomColor: theme.color.borderMuted } : null,
        style,
      ]}
    >
      {controlText(children)}
    </View>
  );
}

export type DrawerTitleProps = HeadingProps;
export function DrawerTitle(props: DrawerTitleProps) {
  const { titleId } = useModalContext("DrawerTitle");
  useSection("title");
  return <Heading level={2} size="3" {...props} nativeID={titleId} />;
}

export type DrawerDescriptionProps = TextProps;
export function DrawerDescription(props: DrawerDescriptionProps) {
  const { descriptionId } = useModalContext("DrawerDescription");
  useSection("description");
  return <Text size="2" tone="muted" {...props} nativeID={descriptionId} />;
}

export interface DrawerBodyProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {}

/** The scrolling part. A pull that starts at the top of the content moves the drawer instead. */
export function DrawerBody({ contentContainerStyle, children, ...props }: DrawerBodyProps) {
  const theme = useTheme();
  const { scroll, pan, keyboard, safe, handled } = usePanel("DrawerBody");
  const { inline, block, gap } = drawerMetrics(theme);
  const { header, footer } = useSection("body");
  const native = useNativeGesture({ simultaneousWith: pan, disallowInterruption: true, shouldCancelWhenOutside: false });
  const content = useMemo(() => ({ color: theme.color.text, text: theme.type("base") }), [theme]);
  const view = (
    <ModalScroll
      bounces={false}
      overScrollMode="never"
      {...props}
      state={scroll}
      keyboard={keyboard}
      edge={!!header}
      contentContainerStyle={[
        { paddingHorizontal: inline, paddingTop: header ? gap : handled ? theme.space[2] : Math.max(block, safe.top), paddingBottom: footer ? gap : Math.max(block, safe.bottom) },
        contentContainerStyle,
      ]}
    >
      <ContentStyleContext.Provider value={content}>{controlText(children)}</ContentStyleContext.Provider>
    </ModalScroll>
  );
  return Platform.OS === "web" ? view : <GestureDetector gesture={native}>{view}</GestureDetector>;
}

/** Actions, the main one last. They stack on phones, with the main one on top. */
export function DrawerFooter({ style, children, ...props }: ViewProps) {
  const theme = useTheme();
  const { stacked, safe } = usePanel("DrawerFooter");
  const { inline, block, footerGap } = drawerMetrics(theme);
  useSection("footer");
  return (
    <View
      {...props}
      style={[
        stacked ? { flexDirection: "column-reverse" } : { flexDirection: "row", justifyContent: "flex-end", alignItems: "center" },
        { flexShrink: 0, gap: footerGap, paddingHorizontal: inline, paddingTop: block, paddingBottom: Math.max(block, safe.bottom), borderTopWidth: 1, borderTopColor: theme.color.borderMuted },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** The hidden edge reaches past the screen, and lines along the screen edge are dropped. */
const EDGE = StyleSheet.create({
  bottom: { marginBottom: -BLEED, paddingBottom: BLEED, borderStartWidth: 0, borderEndWidth: 0, borderBottomWidth: 0 },
  top: { marginTop: -BLEED, paddingTop: BLEED, borderStartWidth: 0, borderEndWidth: 0, borderTopWidth: 0 },
  left: { marginStart: -BLEED, paddingStart: BLEED, borderStartWidth: 0, borderTopWidth: 0, borderBottomWidth: 0 },
  right: { marginEnd: -BLEED, paddingEnd: BLEED, borderEndWidth: 0, borderTopWidth: 0, borderBottomWidth: 0 },
});

const styles = StyleSheet.create({
  panel: { position: "absolute" },
  grow: { flexGrow: 1, flexShrink: 1, minHeight: 0 },
  shrink: { flexShrink: 1, minHeight: 0 },
});
