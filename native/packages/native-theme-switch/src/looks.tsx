import { createContext, useContext, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useTheme } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { Liquid } from "./Liquid";
import { PILL_GAP, SKY, pillPaint, type ThemeSwitchLook, type ThemeSwitchWords } from "./ThemeSwitch.tokens";

/* Each drawing is a stack of still pictures. Only the views around them move, so
   nothing is drawn again while it animates, except the bite out of a moon. */

export interface Scene { dark: boolean; reduced: boolean; width: number; height: number; ink: string; /** Where a finger or a spring of its own has the drawing, 0 light and 1 dark. */ at?: SharedValue<number> }
export const SceneContext = createContext<Scene>({ dark: false, reduced: true, width: 0, height: 0, ink: "transparent" });

type Spring = "glide" | "gel" | "slide";
/** 0 in light and 1 in dark, on a spring. */
export function useTurn(spring: Spring) {
  const { dark, reduced, at } = useContext(SceneContext);
  return useDerivedValue(() => (at ? at.value : springTo(dark ? 1 : 0, spring, reduced)));
}

interface Pose { x?: number; y?: number; scale?: number; rotate?: number; opacity?: number }
interface LayerProps {
  /** Size of the drawing's own grid. */
  grid: readonly [width: number, height: number];
  light?: Pose;
  dark?: Pose;
  spring?: Spring;
  /** What it turns and grows around, on the grid. Default the middle. */
  around?: readonly [x: number, y: number];
  children: ReactNode;
}

/** A still picture that takes one place in light and another in dark. Lengths are on its grid. */
function Layer({ grid, light = {}, dark = {}, spring = "glide", around, children }: LayerProps) {
  const scene = useContext(SceneContext);
  const unit = scene.height / grid[1];
  const at = useTurn(spring);
  const hold = scene.at, from = light.opacity ?? 1, to = dark.opacity ?? 1;
  const shown = useDerivedValue(() => (hold ? from + (to - from) * Math.min(1, Math.max(0, hold.value * 1.7)) : fadeTo((scene.dark ? dark.opacity : light.opacity) ?? 1, "slow", "out", scene.reduced)));
  const style = useAnimatedStyle(() => {
    const mix = (a = 0, b = 0) => a + (b - a) * at.value;
    return {
      opacity: shown.value,
      transform: [
        { translateX: mix(light.x, dark.x) * unit },
        { translateY: mix(light.y, dark.y) * unit },
        { rotate: `${mix(light.rotate, dark.rotate)}deg` },
        { scale: Math.max(0, mix(light.scale ?? 1, dark.scale ?? 1)) },
      ],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: around ? [around[0] * unit, around[1] * unit, 0] : "50% 50%" }, style]}>
      <Svg width={scene.width} height={scene.height} viewBox={`0 0 ${grid[0]} ${grid[1]}`} style={styles.open}>{children}</Svg>
    </Animated.View>
  );
}

/** A disc with a round bite out of it, whole when the bite is elsewhere and a ring when it is inside. Fill it even-odd. */
export function bitten(cx: number, cy: number, r: number, bx: number, by: number, bite: number): string {
  "worklet";
  const disc = (x: number, y: number, radius: number) => `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
  const dx = bx - cx, dy = by - cy, apart = Math.hypot(dx, dy);
  if (apart >= r + bite) return disc(cx, cy, r);
  if (apart + bite <= r) return disc(cx, cy, r) + disc(bx, by, bite);
  if (apart + r <= bite) return "M0 0";
  const along = (apart * apart + r * r - bite * bite) / (2 * apart), half = Math.sqrt(Math.max(0, r * r - along * along));
  const ux = dx / apart, uy = dy / apart;
  const x1 = cx + ux * along - uy * half, y1 = cy + uy * along + ux * half;
  const x2 = cx + ux * along + uy * half, y2 = cy + uy * along - ux * half;
  // Outer edge the long way round, then back along the bite.
  return `M${x1} ${y1}A${r} ${r} 0 ${along > 0 ? 1 : 0} 1 ${x2} ${y2}A${bite} ${bite} 0 ${along > apart ? 1 : 0} 0 ${x1} ${y1}Z`;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
function Bitten({ from, to, bite, color }: { from: readonly [r: number, bx: number, by: number]; to: readonly [r: number, bx: number, by: number]; bite: number; color: string }) {
  const { width, height } = useContext(SceneContext);
  const at = useTurn("glide");
  const props = useAnimatedProps(() => {
    const mix = (i: 0 | 1 | 2) => from[i] + (to[i] - from[i]) * at.value;
    return { d: bitten(12, 12, mix(0), mix(1), mix(2), bite) };
  });
  return <Svg width={width} height={height} viewBox="0 0 24 24" style={[StyleSheet.absoluteFill, styles.open]}><AnimatedPath animatedProps={props} fill={color} fillRule="evenodd" /></Svg>;
}

const ICON = [24, 24] as const, WIDE = [72, 36] as const, ARCH = [60, 36] as const;
const RAYS = "M12 1.75v2M12 20.25v2M1.75 12h2M20.25 12h2M4.75 4.75l1.4 1.4M17.85 17.85l1.4 1.4M19.25 4.75l-1.4 1.4M6.15 17.85l-1.4 1.4";
const MOON = "M20.5 14.1A8.6 8.6 0 1 1 9.9 3.5a6.9 6.9 0 0 0 10.6 10.6Z";
const STAR = "M0-2.6Q.35-.35 2.6 0 .35.35 0 2.6-.35.35-2.6 0-.35-.35 0-2.6Z";
const line = (color: string) => ({ stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }) as const;

function Sky() {
  return (
    <>
      <Layer grid={WIDE}><Rect width={72} height={36} fill={SKY.day} /></Layer>
      <Layer grid={WIDE} light={{ opacity: 0 }}><Rect width={72} height={36} fill={SKY.night} /></Layer>
      <Layer grid={WIDE} light={{ opacity: 0, scale: 0.6 }} spring="gel" around={[22, 18]}>
        <G fill={SKY.star}>
          {([[13, 10, 1], [24, 19, 0.6], [11, 25, 0.7], [32, 9, 0.75], [34, 27, 0.9]] as const).map(([x, y, scale]) => <Path key={x} d={STAR} transform={`translate(${x} ${y}) scale(${scale})`} />)}
        </G>
      </Layer>
      <Layer grid={WIDE} dark={{ x: 36 }}><Circle cx={18} cy={18} r={30} fill={SKY.glow} opacity={0.1} /><Circle cx={18} cy={18} r={22} fill={SKY.glow} opacity={0.14} /></Layer>
      <Layer grid={WIDE} dark={{ y: 30 }}>
        <Path opacity={0.5} fill={SKY.cloud} d="M30 36a7 7 0 0 1 9-7 8 8 0 0 1 13-5 9 9 0 0 1 15-7 9 9 0 0 1 9-3v22Z" />
        <Path fill={SKY.cloud} d="M26 38a7 7 0 0 1 11-4 8 8 0 0 1 13-4 9 9 0 0 1 14-6 9 9 0 0 1 12-3v17Z" />
      </Layer>
      <SkyKnob />
    </>
  );
}

/** The moon slides over the sun inside the knob, while the knob crosses the track. */
function SkyKnob() {
  const { height } = useContext(SceneContext);
  const at = useTurn("glide"), unit = height / 36, size = 28 * unit;
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: (4 + at.value * 36) * unit }] }));
  const moon = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - at.value) * 32 * unit }] }));
  return (
    <Animated.View style={[styles.knob, { top: 4 * unit, width: size, height: size, borderRadius: size / 2, backgroundColor: SKY.sun }, knob]}>
      <Animated.View style={moon}>
        <Svg width={size} height={size} viewBox="4 4 28 28">
          <Circle cx={18} cy={18} r={14.5} fill={SKY.moon} />
          <G fill={SKY.crater}><Circle cx={13.5} cy={20} r={3.6} /><Circle cx={22.5} cy={12} r={2.4} /><Circle cx={23} cy={23.5} r={1.8} /></G>
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

function Dial() {
  return (
    <>
      <Layer grid={ARCH}><Rect width={60} height={36} fill={SKY.day} /></Layer>
      <Layer grid={ARCH} light={{ opacity: 0 }}><Rect width={60} height={36} fill={SKY.night} /></Layer>
      <Layer grid={ARCH} dark={{ rotate: 180 }} around={[30, 40]}>
        <Circle cx={30} cy={16} r={7} fill={SKY.sun} />
        <Path d="M30 4v2.5M20.2 8.2l1.8 1.8M39.8 8.2 38 10M17 17h2.5M43 17h-2.5" {...line(SKY.sun)} />
        <G transform="rotate(180 30 40)">
          <Path d="M36.5 18.4A8 8 0 1 1 28 8.2a6.4 6.4 0 0 0 8.5 10.2Z" fill={SKY.moon} />
          <G fill={SKY.star}><Path d={STAR} transform="translate(14 17) scale(0.8)" /><Path d={STAR} transform="translate(44 11)" /><Path d={STAR} transform="translate(47 20) scale(0.6)" /></G>
        </G>
      </Layer>
      <Layer grid={ARCH} light={{ opacity: 0.9 }} dark={{ opacity: 0.25 }}><Path d="M0 36V31Q15 25 30 28T60 28v8Z" fill={SKY.cloud} /></Layer>
    </>
  );
}

const Rays = ({ d = RAYS }: { d?: string }) => {
  const { ink } = useContext(SceneContext);
  return <Layer grid={ICON} dark={{ scale: 0.4, rotate: 60, opacity: 0 }} spring="gel"><Path d={d} {...line(ink)} /></Layer>;
};

function Morph() {
  const { ink } = useContext(SceneContext);
  return <><Rays /><Bitten from={[4.5, 27, -3]} to={[9, 17, 7]} bite={8} color={ink} /></>;
}

function Pill() {
  const theme = useTheme();
  const scene = useContext(SceneContext);
  const paint = pillPaint(theme);
  const size = scene.height - PILL_GAP * 2, icon = size * 0.72;
  const at = useTurn("slide");
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: PILL_GAP + at.value * (scene.width - scene.height) }] }));
  return (
    <View style={[StyleSheet.absoluteFill, { borderRadius: scene.height / 2, backgroundColor: paint.track, borderWidth: 1, borderColor: paint.line }]}>
      <Animated.View style={[styles.knob, styles.center, { top: PILL_GAP - 1, left: -1, width: size, height: size, borderRadius: size / 2, backgroundColor: paint.knob }, knob]}>
        <View style={{ width: icon, height: icon }}>
          <SceneContext.Provider value={{ ...scene, width: icon, height: icon, ink: paint.ink }}><Morph /></SceneContext.Provider>
        </View>
      </Animated.View>
    </View>
  );
}

function Eclipse() {
  const { ink } = useContext(SceneContext);
  return (
    <>
      <Layer grid={ICON} light={{ opacity: 0.16 }} dark={{ opacity: 0, scale: 0.7 }} spring="gel"><Circle cx={12} cy={12} r={11.5} fill={ink} /></Layer>
      <Bitten from={[8.4, 27, 3]} to={[8.4, 12, 12]} bite={6.4} color={ink} />
    </>
  );
}

function Horizon() {
  const { ink, height } = useContext(SceneContext);
  return (
    <>
      <View style={[styles.above, { height: (height * 17) / 24 }]}>
        <View style={{ height }}>
          <Layer grid={ICON} dark={{ y: 18 }}><Circle cx={12} cy={13} r={5} fill={ink} /><Path d="M12 4v1.5M3 13h1.5M19.5 13H21M5.6 6.6l1.1 1.1M18.4 6.6l-1.1 1.1" {...line(ink)} /></Layer>
          <Layer grid={ICON} light={{ y: 18 }}><Path d="M17.6 11.4A6 6 0 1 1 10.6 4a4.8 4.8 0 0 0 7 7.4Z" {...line(ink)} fill={ink} /></Layer>
        </View>
      </View>
      <Layer grid={ICON}><Path d="M2.5 20h19" {...line(ink)} /></Layer>
    </>
  );
}

function Bulb() {
  const { ink } = useContext(SceneContext);
  return (
    <>
      <Layer grid={ICON} dark={{ scale: 0.4, opacity: 0 }} spring="gel"><Path d="M12 1v1.5M3.5 4.5l1.1 1.1M20.5 4.5l-1.1 1.1M1 12h1.5M21.5 12H23" {...line(ink)} /></Layer>
      <Layer grid={ICON} dark={{ opacity: 0 }}><Path d="M9 16.5a6 6 0 1 1 6 0V18H9Z" fill={ink} /></Layer>
      <Layer grid={ICON}><Path d="M9 16.5a6 6 0 1 1 6 0V18H9ZM9.75 21.25h4.5" {...line(ink)} /></Layer>
    </>
  );
}

function Coin() {
  const { ink } = useContext(SceneContext);
  return (
    <>
      <Face from={0}><Circle cx={12} cy={12} r={5.25} fill={ink} /><Path d={RAYS} {...line(ink)} /></Face>
      <Face from={180}><Path d={MOON} {...line(ink)} fill={ink} /></Face>
    </>
  );
}

function Face({ from, children }: { from: number; children: ReactNode }) {
  const { width, height } = useContext(SceneContext);
  const at = useTurn("gel");
  const turned = useAnimatedStyle(() => ({ transform: [{ perspective: 128 }, { rotateY: `${from + at.value * 180}deg` }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, styles.face, turned]}><Svg width={width} height={height} viewBox="0 0 24 24" style={styles.open}>{children}</Svg></Animated.View>;
}

export const LOOKS: Record<ThemeSwitchLook, (props: { words: ThemeSwitchWords }) => ReactNode> = { sky: Sky, pill: Pill, dial: Dial, morph: Morph, eclipse: Eclipse, horizon: Horizon, bulb: Bulb, coin: Coin, liquid: ({ words }) => <Liquid words={words}><Morph /></Liquid> };

const styles = StyleSheet.create({
  open: { overflow: "visible" },
  knob: { position: "absolute", left: 0, overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  above: { position: "absolute", top: 0, start: 0, end: 0, overflow: "hidden" },
  face: { backfaceVisibility: "hidden" },
});
