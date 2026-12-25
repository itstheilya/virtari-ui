import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type AccessibilityActionEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useFrameCallback, useSharedValue, type FrameCallback, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { BaseText, ContentStyleContext, controlText, readableText, useFieldControl, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { BEAD, BLIND, CORE, DOT, FINGER, GRAB, GRID, HOLE, LATE, MARK, PULL, SWELL, TONE, WIDTH, ringPaint } from "./ColorRing.tokens";
import { hueColor, oklchHex } from "./color";
import { PIECE_PATHS, dropPath } from "./drawing";
import { between, stepTurn, thrown, trace, turnAt, whole, wrap, type Trail } from "./turn";

export type ColorRingSize = "sm" | "md" | "lg" | "full";

export interface ColorRingProps extends Omit<ViewProps, "role" | "ref" | "children" | "style"> {
  /** The hue in whole degrees, 0 to 359. */
  value?: number;
  defaultValue?: number;
  /** Runs for every whole degree while it is turned. */
  onValueChange?: (hue: number) => void;
  /** Runs once a hue is chosen: on release, on a key, at a screen reader's step. Save here. */
  onValueCommit?: (hue: number) => void;
  /** Follows the exact hue the bead shows, on the UI thread. Read it in an animated style. */
  turn?: SharedValue<number>;
  /** Runs when the bead has come to rest. */
  onTurnEnd?: (hue: number) => void;
  /** 192, 256 or 340 points wide, or as wide as its parent. It never grows wider than its parent. */
  size?: ColorRingSize;
  /** Names the ring, and is written under the degree. Without it pass `accessibilityLabel`, or use a Field. */
  label?: ReactNode;
  /** Hues worth stopping at. Each is a dot on the ring, and a bead let go near one rests on it. */
  marks?: readonly number[];
  /** Writes the degree, in the middle and for screen readers. */
  formatValue?: (hue: number) => string;
  /** Takes the place of the degree and the label. A function gets the hue as it turns. */
  children?: ReactNode | ((hue: number) => ReactNode);
  disabled?: boolean;
  readOnly?: boolean;
  /** How far one swipe up or down turns it for a screen reader. Default 10. */
  accessibilityStep?: number;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LEAD_PATH = dropPath(1);
const LATE_PATH = dropPath(LATE);
const actions = [{ name: "increment" }, { name: "decrement" }];
const degrees = (hue: number) => `${hue}°`;

/** Picks a hue by turning a liquid bead around a ring of color. */
export function ColorRing({
  value, defaultValue = 0, onValueChange, onValueCommit, turn, onTurnEnd, size = "md", label, marks, formatValue = degrees, children,
  disabled: ownDisabled, readOnly: ownReadOnly, accessibilityStep = 10, accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, ref, ...props
}: ColorRingProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paint = ringPaint(theme);
  const spoken = accessibilityLabel ?? (label != null && !accessibilityLabelledBy ? readableText(label) || undefined : undefined);
  const { disabled, readOnly, accessibilityProps } = useFieldControl({ accessibilityLabel: spoken, accessibilityLabelledBy, accessibilityHint, disabled: ownDisabled, readOnly: ownReadOnly });
  const enabled = !disabled && !readOnly;

  const [first] = useState(() => wrap(value ?? defaultValue));
  const shade = `vds${useId().replace(/[^\w]/g, "")}`;
  const [width, setWidth] = useState(0);
  const [focused, setFocused] = useState(false);
  /** The degree the bead is going to, and the one it is at. */
  const [goal, setGoal] = useState(whole(first));
  const [shown, setShown] = useState(whole(first));

  const state = useSharedValue(turnAt(first));
  const trail = useSharedValue<Trail>([]);
  const offset = useSharedValue(0);
  const wide = useSharedValue(0);
  /** Where the finger took hold. */
  const from = useSharedValue(0);
  const held = useSharedValue(false);
  const active = useSharedValue(false);
  const sent = useSharedValue(whole(first));
  const goalNow = useRef(goal);
  const holding = useRef(false);

  const rest = useEvent((hue: number) => onTurnEnd?.(hue));
  const frame = useRef<FrameCallback>(null);
  const setRunning = useCallback((on: boolean) => frame.current?.setActive(on), []);
  const running = useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    const { state: next, resting } = stepTurn(state.value, Math.min(0.05, (timeSincePreviousFrame ?? 16) / 1000), reduced);
    state.value = next;
    if (!resting) return;
    scheduleOnRN(setRunning, false);
    if (!next.held) scheduleOnRN(rest, whole(next.aim));
  }, false);
  useEffect(() => { frame.current = running; });

  /** Turns to a hue the short way round. */
  const go = useCallback((hue: number) => {
    goalNow.current = whole(hue);
    setGoal(goalNow.current);
    sent.value = goalNow.current;
    state.modify((now) => { "worklet"; now.aim += between(now.aim, hue); return now; });
    setRunning(true);
  }, [sent, state, setRunning]);

  /** Back to what the consumer holds, which may not be what was asked for. */
  const settle = useEvent(() => {
    if (value !== undefined && !holding.current && whole(value) !== goalNow.current) go(value);
  });
  useEffect(() => { settle(); }, [value, settle]);

  const change = useEvent((hue: number) => {
    if (hue === goalNow.current) return;
    goalNow.current = hue;
    setGoal(hue);
    onValueChange?.(hue);
  });
  const commit = useEvent(() => {
    onValueCommit?.(goalNow.current);
    requestAnimationFrame(() => settle());
  });
  const begin = useCallback(() => { holding.current = true; setRunning(true); }, [setRunning]);
  const end = useCallback((hue: number) => {
    holding.current = false;
    change(hue);
    setRunning(true);
    commit();
  }, [change, commit, setRunning]);
  /** One turn that is over at once: a key or a screen reader. */
  const choose = (hue: number) => {
    const next = whole(hue);
    if (!enabled || holding.current || next === goalNow.current) return;
    go(next);
    onValueChange?.(next);
    commit();
  };

  /** The angle of a touch, clockwise from the top, and how far from the middle it is as a part of the width. */
  const read = (x: number, y: number) => {
    "worklet";
    const dx = x - wide.value / 2, dy = y - wide.value / 2;
    return { angle: (Math.atan2(dx, -dy) * 180) / Math.PI, far: wide.value > 0 ? Math.hypot(dx, dy) / wide.value : 0 };
  };
  const report = (aim: number) => {
    "worklet";
    const hue = whole(aim);
    if (hue === sent.value) return;
    sent.value = hue;
    scheduleOnRN(change, hue);
  };
  const stops = marks ?? [];

  const pan = usePanGesture({
    enabled,
    maxPointers: 1,
    // The ring takes a touch at once, and leaves one that begins on the middle or outside it to the page.
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || event.numberOfTouches > 1) return;
      const { angle, far } = read(touch.x, touch.y);
      if (far < HOLE || far > 0.52) { GestureStateManager.fail(event.handlerTag); return; }
      const now = state.value, off = between(angle, now.lead);
      // Taken by the bead it keeps its place under the finger; anywhere else the bead comes to the finger.
      const near = Math.abs(off) <= Math.max(GRAB, (FINGER / (wide.value * (BEAD.at / GRID))) * (180 / Math.PI));
      offset.value = near ? off : 0;
      const aim = near ? now.lead : now.lead + between(now.lead, angle);
      from.value = aim;
      state.value = { ...now, aim, held: true, coming: !near };
      trail.value = [{ t: performance.now(), at: aim }];
      held.value = true;
      scheduleOnRN(begin);
      report(aim);
      GestureStateManager.activate(event.handlerTag);
    },
    onActivate: () => { "worklet"; active.value = true; },
    // Read from the touches, which arrive from the first point on, not only once the gesture is active.
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!held.value || !touch) return;
      if (!active.value) GestureStateManager.activate(event.handlerTag);
      const { angle, far } = read(touch.x, touch.y);
      if (far < BLIND) return;
      const now = state.value, aim = now.aim + between(now.aim, angle + offset.value);
      state.value = { ...now, aim };
      trail.value = trace(trail.value, aim, performance.now());
      report(aim);
    },
    onFinalize: () => {
      "worklet";
      if (!held.value) return;
      held.value = active.value = false;
      const now = state.value;
      const coast = reduced ? now.aim : thrown(trail.value, from.value, now.aim, performance.now());
      const mark = stops.find((hue) => Math.abs(between(coast, hue)) <= PULL);
      const land = coast + between(coast, whole(mark ?? coast));
      state.value = { ...now, aim: land, held: false, coming: false };
      sent.value = whole(land);
      scheduleOnRN(end, whole(land));
    },
  });

  const hue = useDerivedValue(() => wrap(state.value.lead));
  useAnimatedReaction(() => whole(state.value.lead), (now, before) => { if (before !== null && now !== before) scheduleOnRN(setShown, now); });
  useAnimatedReaction(() => hue.value, (now) => { if (turn) turn.value = now; });

  const swell = useDerivedValue(() => springTo(held.value ? SWELL : 1, "press", reduced));
  const unit = width / GRID;
  const lead = useAnimatedStyle(() => ({ transform: [{ rotate: `${state.value.lead}deg` }] }));
  const late = useAnimatedStyle(() => ({ transform: [{ rotate: `${state.value.late}deg` }] }));
  const grown = useAnimatedStyle(() => ({ transform: [{ scale: swell.value }] }));
  const wet = useAnimatedProps(() => ({ fill: oklchHex(TONE.l, TONE.c, hue.value) }));
  /** The browser build cannot animate a fill, so there the drops follow the degree. */
  const ink = oklchHex(TONE.l, TONE.c, shown);
  const core = useAnimatedStyle(() => {
    const color = hueColor(hue.value);
    // Its own light on what is behind it.
    return { backgroundColor: color, boxShadow: `0px ${width * 0.08}px ${width * 0.16}px ${width * -0.05}px ${color}b3` };
  });

  const type = theme.type(size === "lg" || size === "full" ? "sm" : "xs", "medium");
  const content = useMemo(() => ({ color: paint.ink, text: type }), [paint.ink, type]);
  if (process.env.NODE_ENV !== "production" && !accessibilityProps.accessibilityLabel && !accessibilityProps.accessibilityLabelledBy) console.warn("Virtari ColorRing: give it a label or an accessibilityLabel, or put it in a Field.");

  const keys = Platform.OS === "web" ? {
    tabIndex: disabled ? -1 as const : 0 as const,
    onKeyDown: (event: { key: string; shiftKey?: boolean; preventDefault: () => void }) => {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[event.key];
      const next = event.key === "Home" ? 0 : event.key === "End" ? 359 : by && goalNow.current + by * (event.shiftKey ? 10 : 1);
      if (next === undefined) return;
      event.preventDefault();
      choose(next);
    },
  } as unknown as ViewProps : null;
  const dotSize = BEAD.r * 2 * DOT * unit, markSize = BEAD.r * 2 * MARK * unit;
  /** A round dot at the top of the ring, for a layer that turns it into place. */
  const onTop = (d: number): ViewStyle => ({ position: "absolute", left: (width - d) / 2, top: (GRID / 2 - BEAD.at) * unit - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: paint.dot });

  return (
    <View
      {...props}
      ref={ref}
      onLayout={(event) => {
        props.onLayout?.(event);
        wide.value = event.nativeEvent.layout.width;
        setWidth(event.nativeEvent.layout.width);
      }}
      style={[{ width: size === "full" ? "100%" : WIDTH[size], maxWidth: "100%", aspectRatio: 1, direction: "ltr" }, disabled ? { opacity: theme.opacity.disabled } : null, style]}
    >
      <GestureDetector gesture={pan} touchAction="none">
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityProps.accessibilityLabel}
          accessibilityLabelledBy={accessibilityProps.accessibilityLabel ? undefined : accessibilityProps.accessibilityLabelledBy}
          accessibilityHint={accessibilityProps.accessibilityHint}
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={goal}
          aria-valuetext={formatValue(goal)}
          aria-disabled={disabled || undefined}
          accessibilityActions={enabled ? actions : undefined}
          onAccessibilityAction={({ nativeEvent }: AccessibilityActionEvent) => {
            if (nativeEvent.actionName === "increment") choose(goalNow.current + accessibilityStep);
            if (nativeEvent.actionName === "decrement") choose(goalNow.current - accessibilityStep);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...keys}
          style={[StyleSheet.absoluteFill, { borderRadius: width / 2, outlineWidth: 0 }, focused && !holding.current ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ring } : null]}
        >
          {width > 0 ? (
            <View style={[styles.layer, styles.clip]}>
              <Band width={width} />
              <Animated.View style={[styles.layer, late]}>
                <Drop width={width} path={LATE_PATH} paint={wet} color={ink} />
              </Animated.View>
              <Animated.View style={[styles.layer, lead]}>
                <Animated.View style={[styles.layer, { transformOrigin: [width / 2, (GRID / 2 - BEAD.at) * unit, 0] }, grown]}>
                  <Drop width={width} path={LEAD_PATH} paint={wet} color={ink} />
                </Animated.View>
              </Animated.View>
              {stops.map((mark) => <View key={mark} style={[styles.layer, { transform: [{ rotate: `${mark}deg` }] }]}><View style={onTop(markSize)} /></View>)}
              <Animated.View style={[styles.layer, lead]}><View style={[onTop(dotSize), { boxShadow: paint.dotShadow }]} /></Animated.View>
            </View>
          ) : null}
        </View>
      </GestureDetector>
      {width > 0 ? (
        <Animated.View pointerEvents="box-none" style={[styles.core, core]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" style={styles.layer}>
            <Defs>
              <LinearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
                <Stop offset={0.35} stopColor={paint.shade} stopOpacity={0} />
                <Stop offset={1} stopColor={paint.shade} stopOpacity={0.2} />
              </LinearGradient>
            </Defs>
            <Circle cx={50} cy={50} r={50} fill={`url(#${shade})`} />
          </Svg>
          <ContentStyleContext value={content}>
            {children != null ? controlText(typeof children === "function" ? children(shown) : children) : (
              <View style={styles.words} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
                <BaseText numberOfLines={1} adjustsFontSizeToFit style={[theme.type("xl", "semibold"), { color: paint.ink, fontSize: width * 0.15, lineHeight: width * 0.18, fontVariant: ["tabular-nums"], textAlign: "center" }]}>{formatValue(shown)}</BaseText>
                {label != null ? controlText(label, { numberOfLines: 2, style: { textAlign: "center" } }) : null}
              </View>
            )}
          </ContentStyleContext>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** The ring of hues, a still picture. */
function Band({ width }: { width: number }) {
  return useMemo(() => (
    <Svg width={width} height={width} viewBox={`0 0 ${GRID} ${GRID}`} style={styles.layer}>
      {PIECE_PATHS.map(({ hue, d }) => <Path key={hue} d={d} fill={oklchHex(TONE.l, TONE.c, hue)} />)}
    </Svg>
  ), [width]);
}

function Drop({ width, path, paint, color }: { width: number; path: string; color: string; paint: ReturnType<typeof useAnimatedProps<{ fill: string }>> }) {
  return (
    <Svg width={width} height={width} viewBox={`0 0 ${GRID} ${GRID}`} style={styles.layer}>
      {Platform.OS === "web" ? <Path d={path} fill={color} /> : <AnimatedPath d={path} animatedProps={paint} />}
    </Svg>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none" },
  // The turned layers are squares: their corners reach past the ring.
  clip: { overflow: "hidden" },
  core: { position: "absolute", top: `${CORE}%`, left: `${CORE}%`, right: `${CORE}%`, bottom: `${CORE}%`, borderRadius: 9999, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  words: { alignItems: "center", maxWidth: "84%" },
});
