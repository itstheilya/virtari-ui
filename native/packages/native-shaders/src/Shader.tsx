import { controlText, directionProps, useDirection, useEnvironment, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import {
  SHADER_LIMITS, grainTile, paramsOf, strengthOf, toSksl,
  type ShaderDefinition, type ShaderStrength,
} from "@virtari-packages/native-shaders-core";
import { mergeRefs, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AppState, PixelRatio, Platform, StyleSheet, View, type GestureResponderEvent, type PointerEvent, type ViewProps, type ViewStyle } from "react-native";
import { useDerivedValue, useFrameCallback, useSharedValue, type FrameInfo } from "react-native-reanimated";
import {
  AlphaType, Canvas, ColorType, Fill, FilterMode, Group, ImageShader, LinearGradient, MipmapMode, Shader as Effect, Skia, vec,
  type SkImage, type SkRuntimeEffect,
} from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import { SHADER, canvasPlan, labToColor, readPalette, type ShaderPaletteInput } from "./Shader.tokens";

type ShaderParams<P extends string> = Partial<Record<P, number>>;
type Four = [number, number, number, number];
type Three = [number, number, number];
type Fade = "none" | "top" | "bottom" | "start" | "end" | "edges";

export interface ShaderProps<P extends string = string> extends Omit<ViewProps, "children"> {
  /** The image to draw, such as `mesh`. Import only the ones you use. */
  shader: ShaderDefinition<P>;
  /** A named palette, which follows the theme, or one to four theme colors from faint to strong. */
  palette?: ShaderPaletteInput;
  /** How strong it stands out from the surface. Keep `quiet` under body text. */
  strength?: ShaderStrength | number;
  /**
   * `auto` moves slowly. `hover` moves only under a mouse or trackpad pointer, so it is still on touch.
   * `still` draws one frame. Reduced motion always draws one frame.
   */
  motion?: "auto" | "hover" | "still";
  /** 1 is the intended pace. */
  speed?: number;
  /** Size of the pattern. 1 is the intended size. */
  scale?: number;
  /** Turn of the pattern in degrees. */
  angle?: number;
  /** Another arrangement of the same shader. */
  seed?: number;
  /** Fine film grain, 0 to 1. Each shader has its own default. */
  grain?: number;
  /** The numbers of this shader. Pass a worklet to change them on every frame without a render. */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: Fade;
  /** Follow the finger or pointer, in shaders that support it. Needs content inside: a `fill` shader takes no touches. */
  interactive?: boolean;
  /** Lie behind the other children of a parent, such as a Card, instead of wrapping content. Put it first. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  /** Stops the movement. Set it while the shader is scrolled out of view or covered, which it cannot find out itself. */
  paused?: boolean;
  /** The theme color of the surface behind, when that is neither the canvas nor, with `fill`, a panel. */
  ground?: string;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Milliseconds a frame must be apart from the one before. The display's own rhythm decides the rest. */
const FRAME = 1000 / SHADER_LIMITS.fps - 4;
const REST: Three = [0.5, 0.5, 0];
const SETTLED = 0.002;

const effects = new WeakMap<ShaderDefinition, SkRuntimeEffect | null>();
/** Compiled once for each shader. Null when the device rejects the source. */
function compile(shader: ShaderDefinition): SkRuntimeEffect | null {
  let effect = effects.get(shader);
  if (effect === undefined) {
    try { effect = Skia.RuntimeEffect.Make(toSksl(shader)); } catch { effect = null; }
    if (!effect) console.error(`Virtari shader "${shader.name}" did not compile. A plain gradient is shown instead.`);
    effects.set(shader, effect);
  }
  return effect;
}

let tile: SkImage | null | undefined;
/** The grain tile as an image, made once for the app. */
function grainImage(): SkImage | null {
  if (tile === undefined) {
    const size = SHADER.grainTile;
    try {
      tile = Skia.Image.MakeImage({ width: size, height: size, alphaType: AlphaType.Unpremul, colorType: ColorType.RGBA_8888 }, Skia.Data.fromBytes(new Uint8Array(grainTile(size).buffer)), size * 4);
    } catch { tile = null; }
  }
  return tile;
}

interface Spec { key: string; default: number; min: number; max: number }
/** `paramsOf`, for the UI thread. */
function clampParams(specs: readonly Spec[], values: Partial<Record<string, number>>): Four {
  "worklet";
  const out: Four = [0, 0, 0, 0];
  for (let index = 0; index < specs.length && index < 4; index++) {
    const spec = specs[index]!;
    out[index] = Math.min(spec.max, Math.max(spec.min, values[spec.key] ?? spec.default));
  }
  return out;
}

const settled = (place: readonly number[], aim: readonly number[]) => {
  "worklet";
  return Math.abs(place[0]! - aim[0]!) < SETTLED && Math.abs(place[1]! - aim[1]!) < SETTLED && Math.abs(place[2]! - aim[2]!) < SETTLED;
};

const phone = () => Platform.OS !== "web" || typeof matchMedia !== "function" || matchMedia("(pointer: coarse)").matches;

/** Alpha masks over a finished layer, in canvas pixels. Only their alpha is used. */
function FadeMask({ fade, width, height, rtl, color }: { fade: Fade; width: number; height: number; rtl: boolean; color: string }) {
  if (fade === "none") return null;
  const clear = withAlpha(color, 0);
  if (fade === "edges") {
    const colors = [clear, color, color, clear], positions = [0, SHADER.fadeEdges, 1 - SHADER.fadeEdges, 1];
    return (
      <>
        <Fill blendMode="dstIn"><LinearGradient start={vec(0, 0)} end={vec(width, 0)} colors={colors} positions={positions} /></Fill>
        <Fill blendMode="dstIn"><LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={colors} positions={positions} /></Fill>
      </>
    );
  }
  const fromLeft = (fade === "start") !== rtl;
  const [start, end] = fade === "top" ? [vec(0, 0), vec(0, height * SHADER.fade)]
    : fade === "bottom" ? [vec(0, height), vec(0, height * (1 - SHADER.fade))]
    : fromLeft ? [vec(0, 0), vec(width * SHADER.fade, 0)]
    : [vec(width, 0), vec(width * (1 - SHADER.fade), 0)];
  return <Fill blendMode="dstIn"><LinearGradient start={start} end={end} colors={[clear, color]} /></Fill>;
}

/** Skia's own view takes one plain style object on the web. */
const GROW = { flex: 1 } as const;
const PHYSICAL = { direction: "ltr" } as const;
const RADII = ["borderRadius", "borderTopStartRadius", "borderTopEndRadius", "borderBottomStartRadius", "borderBottomEndRadius", "borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius", "borderCurve"] as const;

/** A themed background or texture, drawn on the graphics chip with Skia. Decorative: it has no meaning to announce and takes no touches. */
export function Shader<P extends string = string>({
  shader, palette = "brand", strength = "soft", motion = "auto", speed = 1, scale = 1, angle = 0, seed = 0, grain, params, fade = "none",
  interactive = false, fill = false, time, paused = false, ground, style, children, ref, ...rest
}: ShaderProps<P>) {
  const theme = useTheme();
  const { options } = useEnvironment();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const host = useRef<ViewRef>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [quality, setQuality] = useState(1);
  const [front, setFront] = useState(AppState.currentState !== "background");
  const [hovered, setHovered] = useState(false);

  const effect = useMemo(() => compile(shader), [shader]);
  const paletteKey = typeof palette === "string" ? palette : palette.join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the key stands for the list
  const colors = useMemo(() => readPalette(theme, palette, fill, ground), [theme, paletteKey, fill, ground]);
  const strengthValue = strengthOf(strength, colors.palette), grainValue = Math.min(1, Math.max(0, grain ?? shader.grain ?? 0));
  const pixelRatio = PixelRatio.get();
  const plan = box.width > 0 && box.height > 0 ? canvasPlan(box.width, box.height, shader, { pixelRatio, phone: phone(), quality: quality || SHADER.reducedQuality }) : null;

  const follows = interactive && !fill && !!shader.pointer;
  const playing = !!effect && !!plan && time === undefined && speed !== 0 && !reduced && !paused && front && quality > 0 && (motion === "auto" || (motion === "hover" && hovered));

  const clock = useSharedValue(shader.still), before = useSharedValue(0), late = useSharedValue(0);
  const run = useSharedValue(false), pace = useSharedValue(speed);
  const pointer = useSharedValue<Three>(REST), aim = useSharedValue<Three>(REST);
  const specs = useMemo<Spec[]>(() => Object.entries<{ default: number; min: number; max: number }>(shader.params).map(([key, value]) => ({ key, default: value.default, min: value.min, max: value.max })), [shader]);
  const call = typeof params === "function" ? params : null;
  const fixed = typeof params === "function" ? null : paramsOf(shader, params);
  const fixedKey = fixed?.join(",");
  const live = useSharedValue<Four>(paramsOf(shader));

  const state = useRef<{ playing: boolean; frame: { setActive(active: boolean): void; isActive: boolean } | null }>({ playing, frame: null });
  state.current.playing = playing;
  /** Stops the frames, unless the image moves or the pointer place is still on its way. */
  const sleep = useCallback(() => {
    if (!state.current.playing && settled(pointer.value, aim.value)) state.current.frame?.setActive(false);
  }, [pointer, aim]);
  const giveWay = useCallback(() => setQuality((now) => (now === 1 ? SHADER.reducedQuality : 0)), []);

  const step = useCallback((info: FrameInfo) => {
    "worklet";
    const now = info.timestamp, passed = before.value ? now - before.value : 0;
    if (before.value && passed < FRAME) return;
    before.value = now;
    if (run.value) {
      // Late frames mean that the device has other work. Give way: smaller first, then still.
      if (passed) {
        late.value = passed > SHADER.lateFrame ? late.value + 1 : Math.max(0, late.value - 1);
        if (late.value > SHADER.patience) { late.value = 0; scheduleOnRN(giveWay); }
      }
      clock.value += (Math.min(passed, 100) / 1000) * pace.value;
      if (call) live.value = clampParams(specs, call());
    }
    const place = pointer.value, target = aim.value;
    if (!settled(place, target)) {
      const ease = 1 - Math.exp(-Math.max(passed, 16) / SHADER.pointerEase);
      pointer.value = [place[0] + (target[0] - place[0]) * ease, place[1] + (target[1] - place[1]) * ease, place[2] + (target[2] - place[2]) * ease];
    } else if (!run.value) scheduleOnRN(sleep);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shared values never change
  }, [call, specs, giveWay, sleep]);
  const frame = useFrameCallback(step, false);
  state.current.frame = frame;

  const wake = useCallback(() => {
    if (frame.isActive) return;
    before.value = 0;
    frame.setActive(true);
  }, [frame, before]);

  useEffect(() => {
    run.value = playing;
    pace.value = speed;
    late.value = 0;
    if (playing) wake();
    else sleep();
  }, [playing, speed, run, pace, late, wake, sleep]);
  useEffect(() => () => frame.setActive(false), [frame]);
  // A still image shows what the function returns now.
  useEffect(() => { if (call) live.value = clampParams(specs, call()); }, [call, specs, live]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (next) => setFront(next === "active"));
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (!follows) { aim.value = REST; pointer.value = REST; }
  }, [follows, aim, pointer]);

  /* What a frame does not change. It reaches the UI thread as one value, so the worklets below never have to be made again. */
  const steady = useMemo(() => ({
    u_size: [box.width, box.height],
    u_scale: scale,
    u_angle: (angle * Math.PI) / 180,
    u_seed: seed,
    u_mirror: rtl ? 1 : 0,
    u_dark: colors.dark ? 1 : 0,
    u_strength: strengthValue,
    u_density: plan?.density ?? 1,
    u_ground: [...colors.palette.ground],
    u_c1: [...colors.palette.colors[0]],
    u_c2: [...colors.palette.colors[1]],
    u_c3: [...colors.palette.colors[2]],
    u_c4: [...colors.palette.colors[3]],
  }), [box.width, box.height, scale, angle, seed, rtl, colors, strengthValue, plan?.density]);
  const held = useSharedValue({ steady, time: time ?? null, follows, fixed });
  useLayoutEffect(() => {
    held.value = { steady, time: time ?? null, follows, fixed };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key stands for the numbers
  }, [steady, time, follows, fixedKey, held]);
  const uniforms = useDerivedValue(() => {
    const now = held.value;
    return Object.assign({}, now.steady, {
      u_time: now.time ?? clock.value,
      u_pointer: now.follows ? pointer.value : REST,
      u_param: now.fixed ?? live.value,
    });
  });

  /* The finger or pointer, as a place in the box. Touches are read as they pass; nothing is claimed. */
  const origin = useRef({ x: 0, y: 0 });
  const aimAt = (x: number, y: number) => {
    if (!box.width || !box.height) return;
    const across = (x - origin.current.x) / box.width;
    aim.value = [rtl ? 1 - across : across, (y - origin.current.y) / box.height, 1];
    wake();
  };
  const locate = (then?: () => void) => host.current?.measureInWindow((x, y) => { origin.current = { x, y }; then?.(); });
  const release = () => { aim.value = [aim.value[0], aim.value[1], 0]; wake(); };
  const touch = follows ? {
    onTouchStart: (event: GestureResponderEvent) => { const { pageX, pageY } = event.nativeEvent; locate(() => aimAt(pageX, pageY)); rest.onTouchStart?.(event); },
    onTouchMove: (event: GestureResponderEvent) => { aimAt(event.nativeEvent.pageX, event.nativeEvent.pageY); rest.onTouchMove?.(event); },
    onTouchEnd: (event: GestureResponderEvent) => { release(); rest.onTouchEnd?.(event); },
    onTouchCancel: (event: GestureResponderEvent) => { release(); rest.onTouchCancel?.(event); },
  } : null;
  const mouse = !fill && (follows || motion === "hover") ? {
    onPointerEnter: (event: PointerEvent) => { if (event.nativeEvent.pointerType !== "touch") { setHovered(true); locate(); } rest.onPointerEnter?.(event); },
    onPointerMove: (event: PointerEvent) => { if (follows && event.nativeEvent.pointerType !== "touch") aimAt(event.nativeEvent.pageX, event.nativeEvent.pageY); rest.onPointerMove?.(event); },
    onPointerLeave: (event: PointerEvent) => { setHovered(false); if (follows) release(); rest.onPointerLeave?.(event); },
  } : null;

  const flat = StyleSheet.flatten(style) as Record<string, unknown> | undefined;
  const corners = flat ? Object.fromEntries(RADII.filter((key) => flat[key] !== undefined).map((key) => [key, flat[key]])) as ViewStyle : null;
  const mask = { fade, rtl, color: theme.surface.canvas };
  const image = grainValue > 0 ? grainImage() : null;
  const [tint, middle, strong] = colors.palette.colors;

  return (
    <View {...rest} {...touch} {...mouse} ref={mergeRefs(host, ref)} style={[fill ? styles.fill : styles.wrap, style]}>
      {/* High contrast asks for plain surfaces, so nothing is drawn. */}
      {!options.highContrast && (
        <View
          aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="shader-art"
          {...directionProps("ltr")} style={[styles.art, PHYSICAL, corners]} onLayout={(event) => { const { width, height } = event.nativeEvent.layout; if (width !== box.width || height !== box.height) setBox({ width, height }); }}
        >
          {plan && (
            // Drawn small and enlarged by the compositor, which costs nothing for each frame.
            <View style={[styles.canvas, { width: plan.width / pixelRatio, height: plan.height / pixelRatio, transform: [{ scaleX: (box.width * pixelRatio) / plan.width }, { scaleY: (box.height * pixelRatio) / plan.height }] }]}>
              <Canvas style={GROW} colorSpace="srgb">
                <Group transform={[{ scale: 1 / pixelRatio }]}>
                  <Fill>
                    {effect
                      ? <Effect source={effect} uniforms={uniforms} />
                      : <LinearGradient start={vec(0, 0)} end={vec(0, plan.height)} positions={[0, SHADER.gradientStop, 1]} colors={[tint, middle, strong].map((color) => labToColor(color, colors.palette.ground, strengthValue))} />}
                  </Fill>
                  <FadeMask {...mask} width={plan.width} height={plan.height} />
                </Group>
              </Canvas>
            </View>
          )}
          {plan && image && (
            // One tile pixel on one screen pixel. Nothing in it changes, so it is drawn once.
            <View style={[StyleSheet.absoluteFill, { opacity: grainValue * SHADER.grainOpacity }]}>
              <Canvas style={GROW} colorSpace="srgb">
                <Group transform={[{ scale: 1 / pixelRatio }]}>
                  <Fill><ImageShader image={image} tx="repeat" ty="repeat" sampling={{ filter: FilterMode.Nearest, mipmap: MipmapMode.None }} /></Fill>
                  <FadeMask {...mask} width={box.width * pixelRatio} height={box.height * pixelRatio} />
                </Group>
              </Canvas>
            </View>
          )}
        </View>
      )}
      {controlText(children)}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative" },
  fill: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, overflow: "hidden", pointerEvents: "none" },
  // Measured and placed by hand, so it does not mirror.
  art: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, overflow: "hidden", pointerEvents: "none" },
  canvas: { position: "absolute", left: 0, top: 0, transformOrigin: "left top" },
});
