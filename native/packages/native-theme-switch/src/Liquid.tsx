import { useContext, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";
import { useDirection, useTheme } from "@virtari-packages/native-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { SceneContext, useTurn } from "./looks";
import { LIQUID, type ThemeSwitchWords } from "./ThemeSwitch.tokens";

/*
 * A plain track that says which theme is on, and a clear glass bubble, taller than the track, that holds the sun or
 * the moon. The glass is a drawing, so it looks the same on every system: the track stops at the bubble and is shown
 * again inside it, a little smaller about the bubble's middle, which is what a lens does. Only transforms and
 * opacities move, so no picture is drawn again on the way.
 */
const WIDTH = 82, HEIGHT = 46, BUBBLE = 37, TRAVEL = 45, ZOOM = 0.8;
const TRACK = { x: 6.5, y: 10.5, width: 69, height: 25, rx: 12.5 };
/** The track goes this far under the bubble's rim, which covers the straight end. */
const UNDER = 1.8;

const shade = (id: string, [from, to]: readonly [string, string]) => (
  <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={from} /><Stop offset="1" stopColor={to} /></LinearGradient></Defs>
);

export function Liquid({ words, children }: { words: ThemeSwitchWords; children: ReactNode }) {
  const scene = useContext(SceneContext);
  const { dark, reduced, width, height } = scene, unit = height / HEIGHT, icon = 16 * unit;
  const at = useTurn("glide");
  const night = useDerivedValue(() => fadeTo(dark ? 1 : 0, "slow", "out", reduced));
  const track = <Track at={at} night={night} words={words} unit={unit} />;
  const left = useAnimatedStyle(() => ({ transform: [{ translateX: (at.value * TRAVEL + UNDER) * unit - width }] }));
  const leftInside = useAnimatedStyle(() => ({ transform: [{ translateX: width - (at.value * TRAVEL + UNDER) * unit }] }));
  const right = useAnimatedStyle(() => ({ transform: [{ translateX: (at.value * TRAVEL + BUBBLE - UNDER) * unit }] }));
  const rightInside = useAnimatedStyle(() => ({ transform: [{ translateX: -(at.value * TRAVEL + BUBBLE - UNDER) * unit }] }));
  const bubble = useAnimatedStyle(() => ({ transform: [{ translateX: at.value * TRAVEL * unit }] }));
  // Smaller about the middle of the bubble, the track moves the other way inside it by what is left of the travel.
  const seen = useAnimatedStyle(() => ({ transform: [{ translateX: ((BUBBLE - WIDTH) / 2 + (0.5 - at.value) * TRAVEL * ZOOM) * unit }, { scale: ZOOM }] }));
  const day = useAnimatedStyle(() => ({ opacity: 1 - night.value }));
  const late = useAnimatedStyle(() => ({ opacity: night.value }));
  const box = { width, height };
  return (
    <>
      <Svg width={width} height={height} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={[StyleSheet.absoluteFill, styles.open]}>
        <Defs><RadialGradient id="vds-ts-cast"><Stop offset="0" stopColor="#000" stopOpacity={0.16} /><Stop offset="1" stopColor="#000" stopOpacity={0} /></RadialGradient></Defs>
        <Ellipse cx={41} cy={37} rx={41} ry={16} fill="url(#vds-ts-cast)" />
      </Svg>
      <Animated.View style={[styles.window, box, left]}><Animated.View style={[box, leftInside]}>{track}</Animated.View></Animated.View>
      <Animated.View style={[styles.window, box, right]}><Animated.View style={[box, rightInside]}>{track}</Animated.View></Animated.View>
      <Animated.View style={[styles.window, { width: BUBBLE * unit, height, borderRadius: (BUBBLE / 2) * unit }, bubble]}>
        <Animated.View style={[StyleSheet.absoluteFill, day]}><Glare tone="light" /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, late]}><Glare tone="dark" /></Animated.View>
        <Animated.View style={[styles.start, box, seen]}>{track}</Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, day]}><Rim tone="light" /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, late]}><Rim tone="dark" /></Animated.View>
        <View style={[styles.start, { left: 10.5 * unit, top: 15 * unit, width: icon, height: icon }]}>
          <SceneContext.Provider value={{ ...scene, width: icon, height: icon, ink: LIQUID.word }}>{children}</SceneContext.Provider>
        </View>
      </Animated.View>
    </>
  );
}

/** The track at its full size with both words, of which one is gone before the other comes. */
function Track({ at, night, words, unit }: { at: SharedValue<number>; night: SharedValue<number>; words: ThemeSwitchWords; unit: number }) {
  const theme = useTheme(), rtl = useDirection() === "rtl";
  const late = useAnimatedStyle(() => ({ opacity: night.value }));
  const day = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - at.value * 2.5), transform: [{ translateX: -8 * at.value * unit }, { scaleX: rtl ? -1 : 1 }] }));
  const dark = useAnimatedStyle(() => ({ opacity: 0.85 * Math.min(1, Math.max(0, at.value * 2.5 - 1.5)), transform: [{ translateX: 8 * (1 - at.value) * unit }, { scaleX: rtl ? -1 : 1 }] }));
  const text = [theme.type(11.5 * unit, "medium"), styles.word, { color: LIQUID.word, lineHeight: TRACK.height * unit }];
  const place = (middle: number) => [styles.start, { left: (middle - 24) * unit, top: TRACK.y * unit, width: 48 * unit }];
  return (
    <>
      <Svg width={WIDTH * unit} height={HEIGHT * unit} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={StyleSheet.absoluteFill}>{shade("vds-ts-day", LIQUID.day)}<Rect {...TRACK} fill="url(#vds-ts-day)" /></Svg>
      <Animated.View style={[StyleSheet.absoluteFill, late]}>
        <Svg width={WIDTH * unit} height={HEIGHT * unit} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>{shade("vds-ts-night", LIQUID.night)}<Rect {...TRACK} fill="url(#vds-ts-night)" /></Svg>
      </Animated.View>
      <Animated.View style={[place(54), day]}><Text allowFontScaling={false} numberOfLines={1} style={text}>{words.light}</Text></Animated.View>
      <Animated.View style={[place(28), dark]}><Text allowFontScaling={false} numberOfLines={1} style={text}>{words.dark}</Text></Animated.View>
    </>
  );
}

type Tone = "light" | "dark";

/** What the glass itself adds under the track: brighter at the top and, most, at the foot. */
function Glare({ tone }: { tone: Tone }) {
  const { height } = useContext(SceneContext), { glare, glow } = LIQUID[tone], id = `vds-ts-glare-${tone}`;
  return (
    <Svg width={(height * BUBBLE) / HEIGHT} height={height} viewBox={`0 0 ${BUBBLE} ${HEIGHT}`}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {([[0, 0.5], [0.26, 0.08], [0.72, 0.1], [1, 0.8]] as const).map(([offset, share]) => <Stop key={offset} offset={offset} stopColor={glare} stopOpacity={share * glow} />)}
        </LinearGradient>
      </Defs>
      <Rect width={BUBBLE} height={HEIGHT} rx={BUBBLE / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

/** A thin dark line and a lit one inside it, brightest at the two ends of the diagonal. */
function Rim({ tone }: { tone: Tone }) {
  const { height } = useContext(SceneContext), { glare, glow, rim, edge } = LIQUID[tone];
  const slope = (id: string, color: string, stops: readonly (readonly [number, number])[]) => (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{stops.map(([offset, opacity]) => <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />)}</LinearGradient>
  );
  const ring = (inset: number, line: number, id: string) => <Rect x={inset} y={inset} width={BUBBLE - inset * 2} height={HEIGHT - inset * 2} rx={BUBBLE / 2 - inset} fill="none" stroke={`url(#${id})`} strokeWidth={line} />;
  return (
    <Svg width={(height * BUBBLE) / HEIGHT} height={height} viewBox={`0 0 ${BUBBLE} ${HEIGHT}`}>
      <Defs>
        {slope(`vds-ts-rim-${tone}`, rim, [[0, edge], [0.45, edge * 0.3], [1, edge * 0.85]])}
        {slope(`vds-ts-lit-${tone}`, glare, [[0, glow], [0.4, glow * 0.2], [1, glow * 0.9]])}
      </Defs>
      {ring(0.35, 0.7, `vds-ts-rim-${tone}`)}
      {ring(1.3, 1.2, `vds-ts-lit-${tone}`)}
    </Svg>
  );
}

const styles = StyleSheet.create({
  open: { overflow: "visible" },
  window: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  start: { position: "absolute", top: 0, left: 0 },
  word: { textAlign: "center" },
});
