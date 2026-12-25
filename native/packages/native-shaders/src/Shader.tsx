import { controlText, directionProps, useDirection, useEnvironment, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import {
  SHADER_LIMITS, SIM_CELLS, createInput, createSim, grainTile, inputUniforms, moveInput, paramsOf, placeInput, pressInput, readSim, releaseInput, scrollInput, stepInput, stepSim, strengthOf,
  type ShaderDefinition, type ShaderInputKind, type ShaderStrength, type Sim,
} from "@virtari-packages/native-shaders-core";
import { withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AppState, PixelRatio, Platform, StyleSheet, View, useWindowDimensions, type PointerEvent, type ViewProps, type ViewStyle } from "react-native";
import { measure, useAnimatedReaction, useAnimatedRef, useDerivedValue, useFrameCallback, useSharedValue, type FrameInfo, type SharedValue } from "react-native-reanimated";
import {
  AlphaType, Canvas, ColorType, Fill, FilterMode, Group, ImageShader, LinearGradient, MipmapMode, Shader as Effect, Skia, vec,
  type SkImage,
} from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import { clampParams, compile, phone, sheetOf, specsOf, type Four } from "./compile";
import { useShaderTouch, type ShaderTouch } from "./touch";
import { SHADER, canvasPlan, labToColor, readPalette, type ShaderPaletteInput } from "./Shader.tokens";

type ShaderParams<P extends string> = Partial<Record<P, number>>;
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
  /**
   * The numbers of this shader. Pass a worklet to drive them from shared values without a render:
   * it runs again whenever one of them changes, also in a still image.
   */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: Fade;
  /**
   * React to the finger, the pointer and scrolling, in shaders that list them in `input`.
   * On by default for those. Reduced motion turns it off.
   */
  interactive?: boolean;
  /**
   * Where the touches come from, made with `useShaderTouch`. Needed with `fill`, which takes no touches itself:
   * put `touch.handlers` on the parent, or feed it from a gesture. Without it a wrapping shader reads its own touches.
   */
  touch?: ShaderTouch;
  /**
   * The vertical offset of the scroll view around it, for shaders that read the scroll.
   * Without it the shader measures its own place, which can lag while a list is dragged.
   */
  scroll?: SharedValue<number>;
  /** Lie behind the other children of a parent, such as a Card, instead of wrapping content. Put it first. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  /** Stops it. It stops by itself outside the window; set this while it is covered, such as on a screen under another one. */
  paused?: boolean;
  /** The theme color of the surface behind, when that is neither the canvas nor, with `fill`, a panel. */
  ground?: string;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Milliseconds a frame must be apart from the one before, and while it follows a finger or a scroll. The display's own rhythm decides the rest. */
/** Milliseconds of a frame that the matter may take. */
const SIM_BUDGET = 4;
const FRAME = 1000 / SHADER_LIMITS.fps - 4, LIVE_FRAME = 1000 / SHADER_LIMITS.liveFps - 4;
const REST: Three = [0.5, 0.5, 0];
const ZERO: Four = [0, 0, 0, 0];
const NONE: readonly ShaderInputKind[] = [];

/** Where the box is in the window, as far as the UI thread knows. */
interface Spot {
  /** Inside the window, or near enough. True until it is known. */
  seen: boolean;
  /** When it was last measured, and whether it had moved since the frame before. */
  checked: number;
  shifted: boolean;
  height: number;
  /** The top edge when it was measured, and the scroll offset at that moment. */
  anchor: number | null;
  from: number;
  /** The scroll offset at the last look, and the top edge on the last frame. */
  polled: number;
  top: number | null;
}
const createSpot = (): Spot => ({ seen: true, checked: -1000, shifted: false, height: 0, anchor: null, from: 0, polled: 0, top: null });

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

/** A themed background or texture, drawn on the graphics chip with Skia. Decorative: it has no meaning to announce, and it never claims a touch. */
export function Shader<P extends string = string>({
  shader, palette = "brand", strength = "soft", motion = "auto", speed = 1, scale = 1, angle = 0, seed = 0, grain, params, fade = "none",
  interactive = true, touch, scroll, fill = false, time, paused = false, ground, style, children, ref, ...rest
}: ShaderProps<P>) {
  const theme = useTheme();
  const { options } = useEnvironment();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const screen = useWindowDimensions();
  const art = useAnimatedRef<View>();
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

  const kinds = shader.input ?? NONE;
  const hand = kinds.some((kind) => kind !== "scroll"), scrolls = kinds.includes("scroll");
  const shown = !!effect && !!plan && !options.highContrast && !paused && front;
  /** It answers the finger, the pointer or the scroll. Reduced motion shows the image at rest. */
  const reacts = shown && interactive && kinds.length > 0 && !reduced;
  const playing = shown && time === undefined && speed !== 0 && !reduced && quality > 0 && (motion === "auto" || (motion === "hover" && hovered));
  /** It has to know where it is in the window: to stop outside of it, and to read the scroll. */
  const watch = playing || (reacts && scrolls);

  const clock = useSharedValue(shader.still), before = useSharedValue(0), late = useSharedValue(0);
  const run = useSharedValue(false), pace = useSharedValue(speed);
  const calm = useMemo(() => Object.assign({ u_pointer: REST as number[] }, inputUniforms(createInput(), kinds)), [kinds]);
  /* The state of `input.ts` and the place of the box live on the UI thread and are changed in place there. Only `feel` is a new value each frame. */
  const input = useSharedValue(createInput()), spot = useSharedValue(createSpot()), feel = useSharedValue(calm);
  /* The matter of a shader that has some: a grid on the UI thread, and a picture of it for the shader. */
  const matter = shader.sim ?? null, sim = useSharedValue<(Sim & { box?: number[]; steps?: number; cost?: number }) | null>(null);
  const flatSheet = useMemo(() => (matter ? sheetOf(1, 1, new Uint16Array([0, 0, 0, 0x3c00])) : null), [matter]);
  const sheet = useSharedValue<SkImage | null>(flatSheet), spent = useSharedValue<SkImage | null>(null);
  const cells = useSharedValue(0);
  const most = matter ? SIM_CELLS[matter.kind][Platform.OS === "web" ? (phone() ? "phone" : "desktop") : "native"] : 0;
  const moving = useSharedValue(false), awake = useSharedValue(false), stamp = useSharedValue(0), taken = useSharedValue(0);
  const own = useShaderTouch(), feed = (touch ?? own).feed;
  const specs = useMemo(() => specsOf(shader), [shader]);
  const call = typeof params === "function" ? params : null;
  const fixed = typeof params === "function" ? null : paramsOf(shader, params);
  const fixedKey = fixed?.join(",");
  /*
   * The function runs again when a shared value it holds changes, also in a still image, so a control can drive it
   * with nothing else moving. Reanimated finds those values in what a worklet holds, not in a function it calls,
   * so they are named here. While the image moves, `tick` runs it on every frame as well.
   */
  const reads = (call as { __closure?: Record<string, unknown> } | null)?.__closure ?? null, tick = useSharedValue(0);
  const live = useDerivedValue<Four>(() => (call && (tick.value >= 0 || reads) ? clampParams(specs, call()) : ZERO));

  /* What a frame does not change. It reaches the UI thread as one value, so the worklets never have to be made again. */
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
  const settings = { steady, calm, time: time ?? null, fixed, calls: !!call, reacts, hand, scrolls, watch, rtl, screen: [screen.width, screen.height] as [number, number] };
  const held = useSharedValue(settings);
  useLayoutEffect(() => {
    held.value = settings;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key stands for the numbers
  }, [steady, calm, time, fixedKey, !!call, reacts, hand, scrolls, watch, rtl, screen.width, screen.height, held]);

  const frame = useRef<{ setActive(active: boolean): void; isActive: boolean } | null>(null);
  const wakes = useRef(0);
  const wake = useCallback(() => {
    stamp.value = ++wakes.current;
    awake.value = true;
    if (frame.current?.isActive) return;
    before.value = 0;
    frame.current?.setActive(true);
  }, [stamp, awake, before]);
  /** Asked for by the UI thread when nothing moves. Ignored when something woke the frames after it asked. */
  const sleep = useCallback((asked: number) => {
    if (asked !== wakes.current) return;
    frame.current?.setActive(false);
    awake.value = false;
  }, [awake]);
  const giveWay = useCallback(() => setQuality((now) => (now === 1 ? SHADER.reducedQuality : 0)), []);

  const step = useCallback((info: FrameInfo) => {
    "worklet";
    const now = info.timestamp, passed = before.value ? now - before.value : 0, set = held.value;
    if (before.value && passed < (set.reacts && moving.value ? LIVE_FRAME : FRAME)) return;
    before.value = now;

    // Where the box is in the window: a few times a second, and on each frame while it scrolls.
    const place = spot.value, [wide, tall] = set.screen;
    const reads = set.reacts && set.scrolls;
    if (set.watch && (now - place.checked >= SHADER.poll * 0.8 || (reads && !scroll && (place.shifted || moving.value)))) {
      const found = measure(art);
      place.checked = now;
      if (found) {
        place.seen = found.pageY + found.height > -SHADER.margin && found.pageY < tall + SHADER.margin && found.pageX + found.width > -SHADER.margin && found.pageX < wide + SHADER.margin;
        place.height = found.height;
        const at = scroll ? scroll.value : 0;
        // With a scroll offset, the place is trusted only while the offset rests.
        if (!scroll || place.anchor === null || at === place.polled) { place.anchor = found.pageY; place.from = at; }
        place.polled = at;
      }
    }
    const inside = place.seen;
    let shifted = false;
    if (reads && inside && place.anchor !== null) {
      const top = scroll ? place.anchor - (scroll.value - place.from) : place.anchor, state = input.value;
      const along = (tall - top) / (tall + place.height);
      if (place.top === null) { placeInput(state, along); feel.value = Object.assign({ u_pointer: state.place }, inputUniforms(state, kinds)); }
      else {
        shifted = Math.abs(place.top - top) > 0.25;
        scrollInput(state, along, place.top - top);
      }
      place.top = top;
    } else if (!inside) place.top = null;
    place.shifted = shifted;

    if (run.value && inside) {
      // Late frames mean that the device has other work. Give way: smaller first, then still.
      if (passed) {
        late.value = passed > SHADER.lateFrame ? late.value + 1 : Math.max(0, late.value - 1);
        if (late.value > SHADER.patience) { late.value = 0; scheduleOnRN(giveWay); }
      }
      clock.value += (Math.min(passed, 100) / 1000) * pace.value;
      if (set.calls) tick.value += 1;
    }
    if (set.reacts && inside && (moving.value || shifted)) {
      const state = input.value;
      const seconds = Math.max(passed, 8) / 1000;
      let still = !stepInput(state, seconds) && !shifted;
      if (matter && set.steady.u_size[0]! > 0) {
        const size = set.steady.u_size;
        let grid = sim.value;
        if (!grid || grid.box !== size) sim.value = grid = Object.assign(createSim(matter.kind, size[0]!, size[1]!, cells.value || most), { box: size, steps: 0, cost: 0 });
        const before = performance.now();
        if (stepSim(grid, state, seconds, matter)) still = false;
        /* A slow phone shows it in the first steps, when the matter has hardly moved. Then a coarser grid takes over. */
        grid.steps!++;
        if (grid.steps! > 2 && grid.steps! < 9) grid.cost! += performance.now() - before;
        if (grid.steps === 8 && grid.cost! / 6 > SIM_BUDGET && (cells.value || most) > most / 3) {
          cells.value = (cells.value || most) * 0.55;
          sim.value = null;
        }
        // The canvas may still be drawing the last one, so the one before it goes.
        spent.value?.dispose();
        spent.value = sheet.value === flatSheet ? null : sheet.value;
        sheet.value = sheetOf(grid.columns, grid.rows, readSim(grid));
      }
      moving.value = !still;
      feel.value = Object.assign({ u_pointer: state.place }, inputUniforms(state, kinds));
    }
    const busy = inside && (run.value || (set.reacts && moving.value));
    if (busy !== awake.value) {
      awake.value = busy;
      if (busy) scheduleOnRN(wake);
      else scheduleOnRN(sleep, stamp.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shared values never change
  }, [kinds, scroll, giveWay, wake, sleep, matter, cells, flatSheet]);
  frame.current = useFrameCallback(step, false);

  useAnimatedReaction(() => feed.value, (now, old) => {
    const fresh = Math.min(now.count - taken.value, now.list.length), set = held.value;
    taken.value = now.count;
    if (old === null || fresh <= 0 || !set.reacts || !set.hand) return;
    const state = input.value;
    for (let index = now.list.length - fresh; index < now.list.length; index++) {
      const [kind, x, y] = now.list[index]!;
      if (kind > 1) { releaseInput(state, kind === 3); continue; }
      const found = measure(art);
      if (!found || !found.width || !found.height) continue;
      const across = (x - found.pageX) / found.width, down = (y - found.pageY) / found.height;
      if (kind === 1) pressInput(state, set.rtl ? 1 - across : across, down);
      else moveInput(state, set.rtl ? 1 - across : across, down);
    }
    moving.value = true;
    if (!awake.value) { awake.value = true; scheduleOnRN(wake); }
  });
  useAnimatedReaction(() => (scroll ? scroll.value : 0), (now, old) => {
    if (old === null || now === old || !held.value.reacts || !held.value.scrolls) return;
    moving.value = true;
    if (!awake.value) { awake.value = true; scheduleOnRN(wake); }
  });

  useEffect(() => {
    run.value = playing;
    pace.value = speed;
    late.value = 0;
    if (playing) wake();
    // Nothing can move. With input the UI thread decides, because a spring may still be on its way.
    else if (!reacts) sleep(wakes.current);
  }, [playing, speed, reacts, run, pace, late, wake, sleep]);
  useEffect(() => {
    if (reacts) return;
    input.value = createInput();
    spot.value = createSpot();
    feel.value = calm;
    moving.value = false;
    sim.value = null;
    sheet.value = flatSheet;
  }, [reacts, calm, input, spot, feel, moving, sim, sheet, flatSheet]);
  useEffect(() => {
    if (!watch) return;
    // A sleeping shader looks where it is a few times a second: it may have come into the window, or the page may scroll.
    const look = () => { if (!frame.current?.isActive) wake(); };
    const timer = setInterval(look, SHADER.poll);
    look();
    return () => clearInterval(timer);
  }, [watch, wake]);
  useEffect(() => () => frame.current?.setActive(false), []);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (next) => setFront(next === "active"));
    return () => listener.remove();
  }, []);

  const uniforms = useDerivedValue(() => {
    const now = held.value;
    const all = Object.assign({}, now.steady, now.reacts ? feel.value : now.calm, { u_time: now.time ?? clock.value, u_param: now.fixed ?? live.value });
    return matter ? Object.assign(all, { u_grid: [sheet.value?.width() ?? 1, sheet.value?.height() ?? 1] }) : all;
  });

  /* The shader's own touches, when it wraps content. They are read as they pass; nothing is claimed. */
  const listens = reacts && hand && !touch && !fill;
  const hovers = !fill && motion === "hover";
  const handlers = (listens ? own.handlers : {}) as Record<string, ((event: never) => void) | undefined>;
  const given = rest as Record<string, ((event: never) => void) | undefined>;
  const both = (name: string, more?: (event: never) => void) => (handlers[name] || given[name] || more ? (event: never) => { handlers[name]?.(event); more?.(event); given[name]?.(event); } : undefined);
  const listeners = listens || hovers ? {
    onTouchStart: both("onTouchStart"), onTouchMove: both("onTouchMove"), onTouchEnd: both("onTouchEnd"), onTouchCancel: both("onTouchCancel"),
    onPointerDown: both("onPointerDown"), onPointerMove: both("onPointerMove"), onPointerUp: both("onPointerUp"), onPointerCancel: both("onPointerCancel"),
    onPointerEnter: both("onPointerEnter", hovers ? (event: PointerEvent) => { if (event.nativeEvent.pointerType !== "touch") setHovered(true); } : undefined),
    onPointerLeave: both("onPointerLeave", hovers ? () => setHovered(false) : undefined),
  } as unknown as ViewProps : null;

  const flat = StyleSheet.flatten(style) as Record<string, unknown> | undefined;
  const corners = flat ? Object.fromEntries(RADII.filter((key) => flat[key] !== undefined).map((key) => [key, flat[key]])) as ViewStyle : null;
  const mask = { fade, rtl, color: theme.surface.canvas };
  const image = grainValue > 0 ? grainImage() : null;
  const [tint, middle, strong] = colors.palette.colors;

  return (
    <View {...rest} {...listeners} ref={ref} style={[fill ? styles.fill : styles.wrap, style]}>
      {/* High contrast asks for plain surfaces, so nothing is drawn. */}
      {!options.highContrast && (
        <View
          ref={art} collapsable={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="shader-art"
          {...directionProps("ltr")} style={[styles.art, PHYSICAL, corners]} onLayout={(event) => { const { width, height } = event.nativeEvent.layout; if (width !== box.width || height !== box.height) setBox({ width, height }); }}
        >
          {plan && (
            // Drawn small and enlarged by the compositor, which costs nothing for each frame.
            <View style={[styles.canvas, { width: plan.width / pixelRatio, height: plan.height / pixelRatio, transform: [{ scaleX: (box.width * pixelRatio) / plan.width }, { scaleY: (box.height * pixelRatio) / plan.height }] }]}>
              <Canvas style={GROW} colorSpace="srgb">
                <Group transform={[{ scale: 1 / pixelRatio }]}>
                  <Fill>
                    {effect
                      ? <Effect source={effect} uniforms={uniforms}>{matter ? <ImageShader image={sheet} tx="clamp" ty="clamp" fit="none" /> : null}</Effect>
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
