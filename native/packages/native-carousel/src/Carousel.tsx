import { Children, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import IconChevronUp from "@tabler/icons-react-native/IconChevronUp";
import IconPlayerPauseFilled from "@tabler/icons-react-native/IconPlayerPauseFilled";
import IconPlayerPlayFilled from "@tabler/icons-react-native/IconPlayerPlayFilled";
import { Button } from "@virtari-packages/native-button";
import { Surface, controlText, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { rubberBand, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import {
  AUTOPLAY_DELAY, CAROUSEL_SIZES, COMMIT, FLICK, GIVE, MAX_DOTS, NAV_VARIANT, THROW, accentColor, navColor,
  type CarouselColor, type CarouselEffect, type CarouselPaginationLook, type CarouselPaginationPosition, type CarouselShape, type CarouselSize, type CarouselVariant,
} from "./Carousel.tokens";
import { Dots } from "./Dots";
import { landing, measureTrack, restOf, wrap, type Track } from "./geometry";

export interface CarouselRef {
  slideTo: (index: number) => void;
  slideNext: () => void;
  slidePrev: () => void;
  play: () => void;
  pause: () => void;
  readonly activeIndex: number;
}

export interface CarouselProps extends Omit<ViewProps, "ref"> {
  /** Color of the buttons and the active dot. */
  color?: CarouselColor;
  /** Look and place of the buttons. */
  variant?: CarouselVariant;
  size?: CarouselSize;
  shape?: CarouselShape;
  /** Previous and next buttons. */
  navigation?: boolean;
  prevIcon?: ReactNode;
  nextIcon?: ReactNode;
  prevLabel?: string;
  nextLabel?: string;
  /** Dots that show and change the slide. Default true, so there is always a way without swiping. */
  pagination?: boolean;
  /** Over ten pages `fraction` is drawn whatever you choose. */
  paginationLook?: CarouselPaginationLook;
  paginationPosition?: CarouselPaginationPosition;
  /** Moves on by itself and draws a pause button. */
  autoplay?: boolean | { delay?: number };
  pauseLabel?: string;
  playLabel?: string;
  /** Spoken for a slide. */
  slideLabel?: (slide: number, count: number) => string;
  effect?: CarouselEffect;
  /** Vertical needs a height on the carousel. */
  orientation?: "horizontal" | "vertical";
  /** Slides visible at once. `1.2` lets the next one peek in. */
  slidesPerView?: number;
  /** Narrowest a slide may get, in points. A wide carousel then shows as many more as fit, on top of `slidesPerView`. */
  minSlideWidth?: number;
  /** Points between slides. */
  spaceBetween?: number;
  centeredSlides?: boolean;
  /** Goes on from the last slide to the first. Needs more slides than are visible. */
  loop?: boolean;
  initialSlide?: number;
  onSlideChange?: (index: number) => void;
  allowTouchMove?: boolean;
  topSlot?: ReactNode;
  bottomSlot?: ReactNode;
  /** One element per slide. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<CarouselRef>;
}

export function Carousel({
  color = "primary", variant = "default", size = "md", shape = "pill", navigation = false, prevIcon, nextIcon, prevLabel = "Previous slide", nextLabel = "Next slide",
  pagination = true, paginationLook = "bullets", paginationPosition = "bottom", autoplay = false, pauseLabel = "Pause", playLabel = "Play",
  slideLabel = (slide, count) => `Slide ${slide} of ${count}`, effect = "slide", orientation = "horizontal", slidesPerView = 1, minSlideWidth, spaceBetween = 0, centeredSlides = false,
  loop = false, initialSlide = 0, onSlideChange, allowTouchMove = true, topSlot, bottomSlot, children, style, ref, accessibilityLabel = "Carousel", ...props
}: CarouselProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const vertical = orientation === "vertical";
  const rtl = useDirection() === "rtl";
  const forward = rtl && !vertical ? -1 : 1;
  const slides = Children.toArray(children);
  const count = slides.length;
  const [room, setRoom] = useState(0);
  // Until the carousel is measured the window is the guess, so a tablet does not start with one huge slide.
  const window = useWindowDimensions();
  const across = room || (vertical ? window.height : window.width);
  const base = Math.max(1, slidesPerView);
  const fitted = minSlideWidth ? Math.floor((across + spaceBetween) / (minSlideWidth + spaceBetween)) : 0;
  // The part of a slide that peeks in stays: 1.2 on a phone becomes 3.2 where three fit.
  const perView = effect === "fade" ? 1 : Math.max(base, fitted + (base % 1));

  const { size: length, inset, track } = useMemo(
    () => measureTrack({ room, count, perView, gap: spaceBetween, centered: centeredSlides, loop }),
    [room, count, perView, spaceBetween, centeredSlides, loop],
  );

  const [active, setActive] = useState(Math.max(0, Math.min(count - 1, initialSlide)));
  const offset = useSharedValue(0);
  const from = useSharedValue(0);
  const place = useRef(active);
  const report = useEvent(onSlideChange);

  const go = useCallback((index: number, velocity = 0) => {
    const next = track.loop ? index : Math.max(0, Math.min(track.maxIndex, index));
    place.current = next;
    offset.value = springTo(restOf(next, track), "glide", reduced, velocity);
    const shown = track.loop ? wrap(next, count) : next;
    setActive((now) => { if (now !== shown) queueMicrotask(() => report(shown)); return shown; });
  }, [track, reduced, offset, count, report]);

  // A new size or number of slides puts the same slide back in place without a trip.
  useEffect(() => {
    if (!track.step) return;
    const next = track.loop ? place.current : Math.max(0, Math.min(track.maxIndex, place.current));
    place.current = next;
    cancelAnimation(offset);
    offset.value = restOf(next, track);
    setActive(track.loop ? wrap(next, count) : next);
  }, [track, offset, count]);

  /** Nearest way round to a slide in a loop. */
  const goTo = useCallback((index: number) => {
    if (!track.loop) { go(index); return; }
    const away = wrap(index - place.current, count);
    go(place.current + (away > count / 2 ? away - count : away));
  }, [track.loop, count, go]);

  const reader = useScreenReader();
  const [playing, setPlaying] = useState(!!autoplay && !reduced);
  const [touched, setTouched] = useState(false);
  const running = !!autoplay && playing && !touched && !reader && track.maxIndex > 0;
  const delay = (typeof autoplay === "object" ? autoplay.delay : undefined) ?? AUTOPLAY_DELAY;
  useEffect(() => { if (reduced) setPlaying(false); }, [reduced]);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => go(!track.loop && place.current >= track.maxIndex ? 0 : place.current + 1), delay);
    return () => clearTimeout(timer);
  }, [running, active, delay, go, track]);

  // Whoever takes over keeps the control. The play button starts it again.
  const byHand = useCallback((move: () => void) => { setPlaying(false); move(); }, []);
  const press = (step: 1 | -1) => byHand(() => {
    go(place.current + step);
    AccessibilityInfo.announceForAccessibility(slideLabel(wrap(place.current, count) + 1, count));
  });
  useImperativeHandle(ref, () => ({
    slideTo: goTo,
    slideNext: () => go(place.current + 1),
    slidePrev: () => go(place.current - 1),
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    get activeIndex() { return track.loop ? wrap(place.current, count) : place.current; },
  }), [go, goTo, track.loop, count]);

  const stage = useRef<ViewRef>(null);
  const dragged = useDragGuard(stage);
  const release = useCallback((index: number, velocity: number) => {
    byHand(() => go(index, velocity));
    dragged.current = true;
    setTimeout(() => { dragged.current = false; }, 50);
  }, [byHand, go, dragged]);

  const reach = Math.max(1, Math.floor(perView));
  const slack: [number, number] = [-8, 8], stray: [number, number] = [-12, 12];
  const pan = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: vertical ? "pan-x" : "pan-y",
    enabled: allowTouchMove && track.maxIndex > 0,
    activeOffsetX: vertical ? undefined : slack,
    activeOffsetY: vertical ? slack : undefined,
    failOffsetX: vertical ? stray : undefined,
    failOffsetY: vertical ? undefined : stray,
    onBegin: () => { "worklet"; scheduleOnRN(setTouched, true); },
    onActivate: () => { "worklet"; cancelAnimation(offset); from.value = offset.value; },
    onUpdate: (event) => {
      "worklet";
      const wanted = from.value - (vertical ? event.translationY : event.translationX * forward);
      const kept = track.loop ? wanted : Math.min(track.maxOffset, Math.max(0, wanted));
      offset.value = kept + rubberBand(wanted - kept, GIVE);
    },
    onDeactivate: (event) => {
      "worklet";
      const velocity = event.canceled ? 0 : -(vertical ? event.velocityY : event.velocityX * forward);
      const index = landing({ offset: offset.value, from: from.value, velocity, track, reach, flick: FLICK, commit: COMMIT, thrown: THROW });
      scheduleOnRN(release, index, velocity);
    },
    onFinalize: () => { "worklet"; scheduleOnRN(setTouched, false); },
  });

  const metrics = CAROUSEL_SIZES[size];
  const edge = theme.space[metrics.offset];
  const outside = variant === "outside";
  const seen = (index: number) => {
    if (!length) return index === active;
    const window = room;
    const at = track.loop ? wrap(index - active, count) * track.step : index * track.step - restOf(active, track);
    return at + inset > -length / 2 && at + inset < window - length / 2;
  };

  const arrow = (step: 1 | -1) => {
    const back = step < 0;
    const spent = !track.loop && (back ? active <= 0 : active >= track.maxIndex);
    const glyph = vertical ? (back ? IconChevronUp : IconChevronDown) : back ? IconChevronLeft : IconChevronRight;
    const filled = NAV_VARIANT[variant] === "outline";
    return (
      <Button
        color={navColor(color)} variant={NAV_VARIANT[variant]} size={metrics.button} iconOnly disabled={spent} accessibilityLabel={back ? prevLabel : nextLabel}
        onPress={() => press(step)}
        style={(state) => [{ borderRadius: shape === "square" ? theme.radius.controlAction : theme.radius.full }, filled && !(state.pressed || state.hovered) ? { backgroundColor: theme.color.bg } : null]}
      >
        {(back ? prevIcon : nextIcon) ?? <Icon icon={glyph} size={metrics.icon} stroke={1.75} directional={!vertical} />}
      </Button>
    );
  };

  const look = track.maxIndex + 1 > MAX_DOTS ? "fraction" : paginationLook;
  const showDots = pagination && track.maxIndex > 0;
  const beside = paginationPosition === "outside";
  const controls = showDots || autoplay ? (
    <Controls floating={!beside} vertical={vertical}>
      {autoplay ? (
        <Pressable accessibilityRole="button" accessibilityLabel={playing ? pauseLabel : playLabel} scale="icon" radius={theme.radius.full} onPress={() => setPlaying((now) => !now)} style={styles.play}>
          <Icon icon={playing ? IconPlayerPauseFilled : IconPlayerPlayFilled} size={14} color="default" />
        </Pressable>
      ) : null}
      {showDots ? (
        <Dots
          offset={offset} track={track} active={Math.min(active, track.maxIndex)} look={look} vertical={vertical} dot={metrics.dot} gap={metrics.gap} color={accentColor(theme, color)}
          label={accessibilityLabel} value={slideLabel(active + 1, count)} onSelect={(index) => byHand(() => goTo(index))}
        />
      ) : null}
    </Controls>
  ) : null;

  const view = (
    <View ref={stage} style={[styles.stage, vertical || outside ? styles.fill : null, { borderRadius: theme.radius.card }]} onLayout={(event) => setRoom(vertical ? event.nativeEvent.layout.height : event.nativeEvent.layout.width)}>
      <GestureDetector gesture={pan} touchAction={vertical ? "pan-x" : "pan-y"}>
        <View collapsable={false} style={[{ flexDirection: vertical ? "column" : "row", gap: spaceBetween }, vertical ? styles.fill : null]}>
          {slides.map((slide, index) => (
            <Slide
              key={(slide as { key?: string }).key ?? index}
              index={index} offset={offset} track={track} room={room} inset={inset} forward={forward} vertical={vertical} effect={effect}
              length={length || `${100 / perView}%`} hidden={!seen(index)}
            >
              {slide}
            </Slide>
          ))}
        </View>
      </GestureDetector>
    </View>
  );

  const pinned = paginationPosition === "top" ? { top: edge } : { bottom: edge };
  return (
    <View {...props} style={[{ gap: theme.space[3] }, vertical ? styles.column : null, style]}>
      {topSlot}
      <View style={[vertical ? styles.fill : null, outside ? { flexDirection: vertical ? "column" : "row", alignItems: "center", gap: edge } : null]}>
        {navigation && outside ? arrow(-1) : null}
        {outside ? <View style={[styles.fill, vertical ? styles.wide : null]}>{view}</View> : view}
        {navigation && outside ? arrow(1) : null}
        {navigation && !outside ? (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.arrows, { flexDirection: vertical ? "column" : "row", padding: edge }]}>{arrow(-1)}{arrow(1)}</View>
        ) : null}
        {!beside && controls ? (
          <View pointerEvents="box-none" style={[styles.pinned, vertical ? { top: 0, bottom: 0, end: edge, justifyContent: "center" } : { start: 0, end: 0, alignItems: "center", ...pinned }]}>{controls}</View>
        ) : null}
      </View>
      {beside ? controls : null}
      {bottomSlot}
    </View>
  );
}

function Controls({ floating, vertical, children }: { floating: boolean; vertical: boolean; children: ReactNode }) {
  const theme = useTheme();
  const layout: ViewStyle = { flexDirection: vertical ? "column" : "row", alignItems: "center", justifyContent: "center", gap: theme.space[1.5] };
  if (!floating) return <View style={[layout, { minHeight: 24 }]}>{children}</View>;
  // Slides can be any picture, so the dots bring their own ground.
  return <Surface role="navigation" piece="control" radius={14} flat style={[layout, vertical ? { minWidth: 28, paddingVertical: theme.space[2] } : { minHeight: 28, paddingHorizontal: theme.space[2] }]}>{children}</Surface>;
}

interface SlideProps {
  index: number; offset: SharedValue<number>; track: Track; room: number; inset: number; forward: number; vertical: boolean; effect: CarouselEffect;
  length: number | `${number}%`; hidden: boolean; children: ReactNode;
}

function Slide({ index, offset, track, room, inset, forward, vertical, effect, length, hidden, children }: SlideProps) {
  const moving = useAnimatedStyle(() => {
    if (!room || !track.step) return {};
    const natural = index * track.step;
    let at = natural - offset.value;
    if (track.loop) {
      const total = track.count * track.step;
      const lead = (total - room) / 2 + track.step / 2;
      at = wrap(at + Math.min(lead, track.step * (track.count - 1)), total) - Math.min(lead, track.step * (track.count - 1));
    }
    const away = at / track.step, near = Math.min(1, Math.abs(away));
    const shift = ((effect === "fade" ? 0 : at) + inset - natural) * forward;
    const move = vertical ? { translateY: shift } : { translateX: shift };
    if (effect === "fade") return { opacity: 1 - near, zIndex: near < 0.5 ? 1 : 0, transform: [move] };
    if (effect === "coverflow") {
      const lean = `${Math.max(-1, Math.min(1, away)) * -28 * forward}deg`;
      return { zIndex: near < 0.5 ? 1 : 0, transform: [{ perspective: 900 }, move, vertical ? { rotateX: `${Math.max(-1, Math.min(1, away)) * 28}deg` } : { rotateY: lean }, { scale: 1 - near * 0.14 }] };
    }
    return { transform: [move] };
  });
  return (
    <Animated.View
      aria-hidden={hidden || undefined}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      accessibilityElementsHidden={hidden}
      pointerEvents={hidden && effect === "fade" ? "none" : "auto"}
      style={[vertical ? { height: length } : { width: length }, styles.slide, moving]}
    >
      {children}
    </Animated.View>
  );
}

export type CarouselSlideProps = Omit<ViewProps, "ref"> & { ref?: Ref<ViewRef> };
/** Fills its place, as tall as the tallest slide. */
export function CarouselSlide({ style, children, ...props }: CarouselSlideProps) {
  return <View {...props} style={[styles.grow, style]}>{controlText(children)}</View>;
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

/** Browsers click whatever a drag ends on. Native cancels the press by itself. */
function useDragGuard(stage: { current: ViewRef | null }) {
  const dragged = useRef(false);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = stage.current as unknown as HTMLElement | null;
    const stop = (event: Event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); } };
    node?.addEventListener("click", stop, true);
    return () => node?.removeEventListener("click", stop, true);
  }, [stage]);
  return dragged;
}

const styles = StyleSheet.create({
  stage: { overflow: "hidden" },
  fill: { flex: 1 },
  wide: { alignSelf: "stretch" },
  column: { flexDirection: "column" },
  slide: { flexShrink: 0 },
  grow: { flexGrow: 1 },
  arrows: { alignItems: "center", justifyContent: "space-between" },
  pinned: { position: "absolute" },
  play: { width: 24, height: 24, alignItems: "center", justifyContent: "center" },
});
