import { createContext, useContext, useEffect, useMemo, useRef, type ReactElement, type ReactNode, type RefObject } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { ReduceMotion, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { useDirection, useTheme } from "@virtari-packages/native-core";
import { useAxisGate } from "@virtari-packages/native-travel";
import { useEvent } from "@virtari-packages/native-utils";
import { SceneContext } from "./looks";
import { LIQUID, type ThemeSwitchWords } from "./ThemeSwitch.tokens";

/*
 * A plain track that says which theme is on, with a plain thumb that holds the sun or the moon. Touched or dragged, the
 * thumb opens into clear glass, taller than the track, stretches on its way across and closes again. A dragged thumb takes
 * the track, the icon and the words with it, and turns the switch as it crosses the middle.
 *
 * The glass is a drawing, so it looks the same on every system: the track is cut out under the thumb and drawn again
 * inside it, a little smaller about the thumb's middle, which is what a lens shows. Lengths are on an 82 by 46 grid.
 */
const WIDTH = 82, HEIGHT = 46, MIDDLE = 23;
const TRACK = { x: 6.5, y: 10.5, width: 69, height: 25, rx: 12.5 };
/** Where the middle of the thumb rests in light, and how far it travels. */
const FROM = 22, TRAVEL = 38;
const THUMB = { width: 27, height: 21 }, GLASS = { width: 41, height: 38 };
/** What is seen through open glass is this much smaller. */
const SHRINK = 0.16;
/** How far past the middle a dragged thumb turns the switch, so that it does not flutter there. */
const PAST = 0.05;
/** Seconds a flick carries on for. */
const GLIDE = 0.06;

const still = { reduceMotion: ReduceMotion.Never } as const;
const MOVE = { mass: 1, stiffness: 300, damping: 27, ...still }, OPEN = { mass: 1, stiffness: 620, damping: 40, ...still }, CLOSE = { mass: 1, stiffness: 260, damping: 28, ...still };

interface Hold {
  /** 0 light, 1 dark, and a little past either end under a finger. */
  at: SharedValue<number>;
  /** 0 a plain thumb, 1 glass. */
  open: SharedValue<number>;
  stretch: SharedValue<number>;
}
const HoldContext = createContext<Hold | null>(null);

export interface LiquidHoldProps {
  dark: boolean;
  height: number;
  reduced: boolean;
  rtl: boolean;
  enabled: boolean;
  /** Set while a drag is on, and a moment longer. */
  dragged: RefObject<boolean>;
  /** Turns the switch to its other side. */
  onTurn: () => void;
  children: ReactElement;
}

/** Holds the thumb of the switch inside it: on springs, or on a finger. */
export function LiquidHold({ dark, height, reduced, rtl, enabled, dragged, onTurn, children }: LiquidHoldProps) {
  const at = useSharedValue(dark ? 1 : 0), goal = useSharedValue(dark ? 1 : 0), open = useSharedValue(0), stretch = useSharedValue(0);
  const held = useSharedValue(false), dragging = useSharedValue(false);
  const start = useSharedValue(0), from = useSharedValue(0);
  /** The side the switch was last turned to: the state follows a moment later. */
  const side = useSharedValue(dark ? 1 : 0);
  const sign = rtl ? -1 : 1, travel = (TRAVEL * height) / HEIGHT;

  const latest = useRef(dark);
  latest.current = dark;
  const settle = useEvent(() => {
    const to = latest.current ? 1 : 0;
    goal.value = to;
    side.value = to;
    if (!dragging.value) at.value = reduced ? withTiming(to, { duration: 0, ...still }) : withSpring(to, MOVE);
  });
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) settle();
    mounted.current = true;
  }, [dark, settle]);
  const turn = useEvent((to: number) => { if (latest.current !== (to === 1)) onTurn(); });
  // A switch whose owner kept its value: the thumb goes back.
  const land = useEvent((to: number) => {
    turn(to);
    setTimeout(() => { dragged.current = false; }, 50);
    requestAnimationFrame(() => { if (latest.current !== (to === 1)) settle(); });
  });

  useAnimatedReaction(
    () => !reduced && (held.value || dragging.value || Math.abs(goal.value - at.value) > 0.06),
    (up, before) => { if (up !== before && (up || before !== null)) open.value = withSpring(up ? 1 : 0, up ? OPEN : CLOSE); },
  );
  useAnimatedReaction(() => ({ at: at.value, time: performance.now() }), (now, before) => {
    if (reduced || !before || now.at === before.at) return;
    const speed = Math.abs(now.at - before.at) / Math.max((now.time - before.time) / 1000, 1 / 240);
    // A finger that stops sends nothing more, so the thumb goes back to its shape by itself.
    stretch.value = withSpring(Math.min(0.3, speed * 0.05), OPEN, () => { "worklet"; stretch.value = withSpring(0, CLOSE); });
  });

  const drag = useEvent(() => { dragged.current = true; });

  const gate = useAxisGate();
  const gesture = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    enabled,
    manualActivation: true,
    onTouchesDown: (event) => { "worklet"; held.value = true; gate.onTouchesDown(event); },
    onTouchesMove: gate.onTouchesMove,
    onTouchesUp: () => { "worklet"; held.value = false; },
    onTouchesCancel: () => { "worklet"; held.value = false; },
    onBegin: (event) => { "worklet"; start.value = event.x; },
    onActivate: () => { "worklet"; dragging.value = true; from.value = at.value; at.value = from.value; scheduleOnRN(drag); },
    onUpdate: (event) => {
      "worklet";
      const to = from.value + ((event.x - start.value) * sign) / travel, inside = Math.max(0, Math.min(1, to));
      const next = inside + Math.max(-0.08, Math.min(0.08, (to - inside) * 0.2));
      at.value = next;
      const turned = next > 0.5 + PAST ? 1 : next < 0.5 - PAST ? 0 : side.value;
      if (turned === side.value) return;
      side.value = turned;
      scheduleOnRN(turn, turned);
    },
    onDeactivate: (event) => {
      "worklet";
      const speed = (event.velocityX * sign) / travel, lands = at.value + (event.canceled ? 0 : speed * GLIDE);
      const to = Math.abs(lands - 0.5) > PAST ? (lands > 0.5 ? 1 : 0) : side.value;
      dragging.value = false;
      side.value = to;
      goal.value = to;
      at.value = reduced ? withTiming(to, { duration: 0, ...still }) : withSpring(to, { ...MOVE, velocity: Math.max(-12, Math.min(12, speed)) });
      scheduleOnRN(land, to);
    },
    onFinalize: () => { "worklet"; held.value = false; dragging.value = false; },
  });

  const hold = useMemo<Hold>(() => ({ at, open, stretch }), [at, open, stretch]);
  return <HoldContext.Provider value={hold}><GestureDetector gesture={gesture} touchAction="pan-y">{children}</GestureDetector></HoldContext.Provider>;
}

const between = (from: number, to: number, share: number) => { "worklet"; return from + (to - from) * share; };
/** The box of the thumb around its middle. */
function lens(hold: Hold) {
  "worklet";
  const open = Math.max(0, Math.min(1.08, hold.open.value)), stretch = hold.stretch.value;
  return { x: FROM + TRAVEL * hold.at.value, width: between(THUMB.width, GLASS.width, open) * (1 + stretch), height: between(THUMB.height, GLASS.height, open) * (1 - stretch * 0.35) };
}

/** What is left of the track beside a thumb that is taller than it. A thumb that fits inside covers what it lies on, and nothing is cut. */
export function around(x: number, width: number, height: number): string {
  "worklet";
  const { x: x0, rx: r } = TRACK, R = height / 2, top = MIDDLE - r, foot = MIDDLE + r;
  if (R <= r) return `M${x0 + r} ${top}H${WIDTH - x0 - r}A${r} ${r} 0 0 1 ${WIDTH - x0 - r} ${foot}H${x0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${top}Z`;
  // The left piece, and the right one as its mirror image.
  const piece = (at: number, mirror: boolean) => {
    const place = (value: number) => (mirror ? WIDTH - value : value), into = mirror ? 1 : 0, out = mirror ? 0 : 1;
    const edge = at - width / 2, cap = x0 + r, middle = edge + R;
    if (edge <= x0) return "";
    const end = middle - Math.sqrt(R * R - r * r);
    if (end >= cap) return `M${place(cap)} ${top}H${place(end)}A${R} ${R} 0 0 ${into} ${place(end)} ${foot}H${place(cap)}A${r} ${r} 0 0 ${out} ${place(cap)} ${top}Z`;
    // The thumb cuts the round end of the track: both circles have their middle on one line.
    const cross = (r * r - R * R - cap * cap + middle * middle) / (2 * (middle - cap)), half = Math.sqrt(Math.max(0, r * r - (cross - cap) * (cross - cap)));
    return `M${place(cross)} ${MIDDLE - half}A${R} ${R} 0 0 ${into} ${place(cross)} ${MIDDLE + half}A${r} ${r} 0 0 ${out} ${place(cross)} ${MIDDLE - half}Z`;
  };
  return piece(x, false) + piece(WIDTH - x, true) || "M0 0";
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const box = `0 0 ${WIDTH} ${HEIGHT}`;
const shade = (id: string, [from, to]: readonly [string, string]) => (
  <Defs><LinearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={TRACK.y} x2="0" y2={TRACK.y + TRACK.height}><Stop offset="0" stopColor={from} /><Stop offset="1" stopColor={to} /></LinearGradient></Defs>
);

export function Liquid({ words, children }: { words: ThemeSwitchWords; children: ReactNode }) {
  const hold = useContext(HoldContext);
  return hold ? <Drawn hold={hold} words={words}>{children}</Drawn> : null;
}

function Drawn({ hold, words, children }: { hold: Hold; words: ThemeSwitchWords; children: ReactNode }) {
  const scene = useContext(SceneContext), { isDark } = useTheme();
  const { width, height } = scene, unit = height / HEIGHT, icon = 16 * unit, full = { width, height };
  const { at, open } = hold;

  const cut = useAnimatedProps(() => { const now = lens(hold); return { d: around(now.x, now.width, now.height) }; });
  const late = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, at.value)) }));
  // The words are cut straight: at their height the side of the glass nearly is.
  const left = useAnimatedStyle(() => { const now = lens(hold); return { transform: [{ translateX: (now.x - now.width / 2) * unit - width }] }; });
  const leftInside = useAnimatedStyle(() => { const now = lens(hold); return { transform: [{ translateX: width - (now.x - now.width / 2) * unit }] }; });
  const right = useAnimatedStyle(() => { const now = lens(hold); return { transform: [{ translateX: (now.x + now.width / 2) * unit }] }; });
  const rightInside = useAnimatedStyle(() => { const now = lens(hold); return { transform: [{ translateX: -(now.x + now.width / 2) * unit }] }; });

  const glass = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, open.value)) }));
  const thumb = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - open.value * 1.4) }));
  const shape = useAnimatedStyle(() => {
    const now = lens(hold), wide = now.width * unit, tall = now.height * unit;
    return { width: wide, height: tall, borderRadius: Math.min(wide, tall) / 2, transform: [{ translateX: now.x * unit - wide / 2 }, { translateY: MIDDLE * unit - tall / 2 }] };
  });
  /** The whole track inside the glass, smaller about the middle of the thumb. */
  const seen = useAnimatedStyle(() => {
    const now = lens(hold), scale = 1 - SHRINK * Math.max(0, Math.min(1.08, open.value));
    return { transform: [{ translateX: (now.width / 2 - WIDTH / 2 + (WIDTH / 2 - now.x) * scale) * unit }, { translateY: (now.height / 2 - MIDDLE) * unit }, { scale }] };
  });
  /** Drawn once at the size of open glass, and fitted to the size of now. */
  const fitted = useAnimatedStyle(() => {
    const now = lens(hold);
    return { transform: [{ translateX: ((now.width - GLASS.width) / 2) * unit }, { translateY: ((now.height - GLASS.height) / 2) * unit }, { scaleX: now.width / GLASS.width }, { scaleY: now.height / GLASS.height }] };
  });
  const middle = useAnimatedStyle(() => ({ transform: [{ translateX: (FROM + TRAVEL * at.value) * unit }] }));
  const plain = useMemo(() => ({ ...scene, width: icon, height: icon, ink: LIQUID.ink, at }), [scene, icon, at]);
  const lit = useMemo(() => ({ ...plain, ink: LIQUID.word }), [plain]);
  const tone = isDark ? "dark" : "light";

  return (
    <>
      <Animated.View style={[styles.corner, glass]}>
        <Animated.View style={middle}>
          <Svg width={54 * unit} height={22 * unit} viewBox="0 0 54 22" style={{ marginLeft: -27 * unit, marginTop: 29 * unit }}>
            <Defs><RadialGradient id="vds-ts-cast"><Stop offset="0" stopColor="#000" stopOpacity={0.24} /><Stop offset="1" stopColor="#000" stopOpacity={0} /></RadialGradient></Defs>
            <Ellipse cx={27} cy={11} rx={27} ry={11} fill="url(#vds-ts-cast)" />
          </Svg>
        </Animated.View>
      </Animated.View>
      <Svg {...full} viewBox={box} style={StyleSheet.absoluteFill}>{shade("vds-ts-day", LIQUID.day)}<AnimatedPath animatedProps={cut} fill="url(#vds-ts-day)" /></Svg>
      <Animated.View style={[StyleSheet.absoluteFill, late]}><Svg {...full} viewBox={box}>{shade("vds-ts-night", LIQUID.night)}<AnimatedPath animatedProps={cut} fill="url(#vds-ts-night)" /></Svg></Animated.View>
      <Animated.View style={[styles.window, full, left]}><Animated.View style={[full, leftInside]}><Words hold={hold} words={words} unit={unit} /></Animated.View></Animated.View>
      <Animated.View style={[styles.window, full, right]}><Animated.View style={[full, rightInside]}><Words hold={hold} words={words} unit={unit} /></Animated.View></Animated.View>
      <Animated.View style={[styles.window, shape]}>
        <Animated.View style={[StyleSheet.absoluteFill, glass]}>
          <Animated.View style={[styles.corner, fitted]}><Glare tone={tone} unit={unit} /></Animated.View>
          <Animated.View style={[styles.corner, full, seen]}>
            <Svg {...full} viewBox={box} style={StyleSheet.absoluteFill}>{shade("vds-ts-day", LIQUID.day)}<Rect {...TRACK} fill="url(#vds-ts-day)" /></Svg>
            <Animated.View style={[StyleSheet.absoluteFill, late]}><Svg {...full} viewBox={box}>{shade("vds-ts-night", LIQUID.night)}<Rect {...TRACK} fill="url(#vds-ts-night)" /></Svg></Animated.View>
            <Words hold={hold} words={words} unit={unit} />
          </Animated.View>
          <Animated.View style={[styles.corner, fitted]}><Rim tone={tone} unit={unit} /></Animated.View>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: LIQUID.thumb }, thumb]} />
      </Animated.View>
      <Animated.View style={[styles.corner, middle]}>
        <View style={{ width: icon, height: icon, marginLeft: -icon / 2, marginTop: 15 * unit }}>
          <Animated.View style={[StyleSheet.absoluteFill, thumb]}><SceneContext.Provider value={plain}>{children}</SceneContext.Provider></Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, glass]}><SceneContext.Provider value={lit}>{children}</SceneContext.Provider></Animated.View>
        </View>
      </Animated.View>
    </>
  );
}

/** One word is gone before the other comes, so they are never read through each other. */
function Words({ hold: { at, open }, words, unit }: { hold: Hold; words: ThemeSwitchWords; unit: number }) {
  const theme = useTheme(), flip = useDirection() === "rtl" ? -1 : 1;
  const day = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, 1 - at.value * 2.4)), transform: [{ translateX: 3.5 * open.value * unit }, { scaleX: flip }] }));
  const night = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, at.value * 2.4 - 1.4)), transform: [{ translateX: -3.5 * open.value * unit }, { scaleX: flip }] }));
  const text = [theme.type(11.5 * unit, "medium"), styles.word, { color: LIQUID.word, lineHeight: TRACK.height * unit }];
  const place = (middle: number) => [styles.corner, { left: (middle - 24) * unit, top: TRACK.y * unit, width: 48 * unit }];
  return (
    <>
      <Animated.View style={[place(54.5), day]}><Text allowFontScaling={false} numberOfLines={1} style={text}>{words.light}</Text></Animated.View>
      <Animated.View style={[place(27.5), night]}><Text allowFontScaling={false} numberOfLines={1} style={text}>{words.dark}</Text></Animated.View>
    </>
  );
}

interface PartProps { tone: "light" | "dark"; unit: number }
const part = (unit: number) => ({ width: GLASS.width * unit, height: GLASS.height * unit, viewBox: `0 0 ${GLASS.width} ${GLASS.height}` });

/** What the glass itself adds under the track: brighter at the top and, most, at the foot. */
function Glare({ tone, unit }: PartProps) {
  const { glare, glow } = LIQUID[tone], id = `vds-ts-glare-${tone}`;
  return (
    <Svg {...part(unit)}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {([[0, 0.5], [0.26, 0.08], [0.72, 0.1], [1, 0.8]] as const).map(([offset, share]) => <Stop key={offset} offset={offset} stopColor={glare} stopOpacity={share * glow} />)}
        </LinearGradient>
      </Defs>
      <Rect width={GLASS.width} height={GLASS.height} rx={GLASS.height / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

/** A thin dark line and a lit one inside it, brightest at the two ends of the diagonal. */
function Rim({ tone, unit }: PartProps) {
  const { glare, glow, rim, edge } = LIQUID[tone];
  const slope = (id: string, color: string, most: number) => (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{([[0, 1], [0.45, 0.3], [1, 0.9]] as const).map(([offset, share]) => <Stop key={offset} offset={offset} stopColor={color} stopOpacity={share * most} />)}</LinearGradient>
  );
  const ring = (inset: number, line: number, id: string) => <Rect x={inset} y={inset} width={GLASS.width - inset * 2} height={GLASS.height - inset * 2} rx={GLASS.height / 2 - inset} fill="none" stroke={`url(#${id})`} strokeWidth={line} />;
  return (
    <Svg {...part(unit)}>
      <Defs>{slope(`vds-ts-rim-${tone}`, rim, edge)}{slope(`vds-ts-lit-${tone}`, glare, glow)}</Defs>
      {ring(1.3, 1.2, `vds-ts-lit-${tone}`)}
      {ring(0.35, 0.7, `vds-ts-rim-${tone}`)}
    </Svg>
  );
}

const styles = StyleSheet.create({
  window: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  corner: { position: "absolute", top: 0, left: 0 },
  word: { textAlign: "center" },
});
