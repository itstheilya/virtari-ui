import { useCallback, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Easing, ReduceMotion, cancelAnimation, useAnimatedReaction, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { Canvas, Fill, ImageShader, Shader, makeImageFromView, type SkImage, type SkRuntimeEffect } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import { ShaderLayer, readPalette, type ShaderColors } from "../shaders";
import { burst } from "../../lib/shaders-core/shaders/burst";
import { surge } from "../../lib/shaders-core/shaders/surge";
import type { ViewRef } from "../../lib/utils";
import { bend } from "./bend";
import { WaveContext, type Origin, type Run, type Stage } from "./context";
import type { WaveProps } from "./types";
import { bandParams, bendUniforms, isOver, isRing, ringParams, timeOf, type Course } from "./motion";

interface Picture { image: SkImage; width: number; height: number }
interface Show { course: Course; colors: ShaderColors; mirror: boolean }

const frames = (count: number) => new Promise<void>((resolve) => {
  const next = (left: number) => (left ? requestAnimationFrame(() => next(left - 1)) : resolve());
  next(count);
});
/** The content has to change even when the platform never answers, for example for a view that has just gone. */
const inTime = <T,>(answer: Promise<T>) => new Promise<T>((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("No answer")), 500);
  answer.then(resolve, reject).finally(() => clearTimeout(timer));
});
const measure = (view: ViewRef) => new Promise<{ x: number; y: number; width: number; height: number }>((resolve) => {
  view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
});
async function placeOf(origin: Origin | null | undefined) {
  if (!origin || !("current" in origin)) return origin ?? null;
  if (!origin.current) return null;
  const box = await inTime(measure(origin.current));
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * A place that a wave of color can cross: the whole app, for a change of theme,
 * or one box, for new content or a confirmation. `useWave` and `useThemeWave`
 * send the wave. The old content stays on top as a picture, and the wave cuts it
 * away. Everything that moves is drawn on the UI thread.
 */
export function Wave({ children, radius = 0, style, ref }: WaveProps) {
  const around = useContext(WaveContext), box = around !== null;
  const content = useRef<ViewRef | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const live = useRef(size);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [show, setShow] = useState<Show | null>(null);
  const held = useRef<Picture | null>(null), done = useRef<(() => void) | null>(null);
  const turn = useRef(0);
  const passed = useSharedValue(0);
  /** The course of this wave, for the moment at which the old content has gone. */
  const watched = useSharedValue<{ turn: number; course: Course; width: number; height: number; corner: number } | null>(null);

  const hold = useCallback((next: Picture | null) => {
    const last = held.current;
    held.current = next;
    setPicture(next);
    // The canvas may still be drawing it in this frame.
    if (last) void frames(2).then(() => last.image.dispose());
  }, []);
  /** The new content is there. The last light still fades. */
  const arrive = useCallback((mine: number) => {
    if (mine !== turn.current) return;
    hold(null);
    done.current?.();
    done.current = null;
  }, [hold]);
  const end = useCallback((mine: number) => {
    arrive(mine);
    if (mine === turn.current) setShow(null);
  }, [arrive]);
  useEffect(() => () => {
    turn.current++;
    cancelAnimation(passed);
    done.current?.();
    held.current?.image.dispose();
    held.current = null;
  }, [passed]);
  useAnimatedReaction(
    () => { const now = watched.value; return now && isOver(now.course, passed.value, now.width, now.height, now.corner) ? now.turn : 0; },
    (now, before) => { if (now && now !== before) scheduleOnRN(arrive, now); },
  );

  const play = useCallback<Stage>(async ({ update, origin, side, lean = !box, mirror, dark, light, theme }: Run) => {
    const mine = ++turn.current;
    // A newer wave takes over from an older one.
    done.current?.();
    done.current = null;
    let at = { x: 0, y: 0, width: 0, height: 0 }, point: { x: number; y: number } | null = null, image: SkImage | null = null;
    try {
      at = await inTime(measure(content.current!));
      point = await placeOf(origin);
      // Its types still name the class components of the old architecture. Any host view works.
      if (update && bend()) image = await inTime(makeImageFromView(content as unknown as Parameters<typeof makeImageFromView>[0]));
    } catch { /* No picture: the content changes in one step, and the color still passes. */ }
    if (mine !== turn.current || !at.width || !at.height) {
      image?.dispose();
      update?.();
      return;
    }
    cancelAnimation(passed);
    watched.value = null;
    passed.value = 0;
    const within = (value: number, most: number) => Math.min(most, Math.max(0, value));
    const course: Course = {
      side, box, lean: lean && !!image,
      x: point ? within(point.x - at.x, at.width) : at.width / 2, y: point ? within(point.y - at.y, at.height) : at.height / 2,
    };
    setShow(null);
    hold(image && { image, width: at.width, height: at.height });
    const arrived = new Promise<void>((resolve) => { done.current = resolve; });
    if (update) {
      // The picture has to be on the screen before the content changes beneath it, and the content has to be done before the picture opens.
      if (image) await frames(2);
      update();
      await frames(2);
      if (mine !== turn.current) return;
    }
    const { width, height } = live.current.width ? live.current : at;
    const now = theme(), colors = readPalette(now, dark, false);
    setShow({ course, colors: colors.dark ? colors : readPalette(now, light, false), mirror });
    watched.value = { turn: mine, course, width, height, corner: radius };
    const time = timeOf(course);
    passed.value = withTiming(time, { duration: time, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, (whole) => { "worklet"; if (whole) scheduleOnRN(end, mine); });
    await arrived;
  }, [box, radius, passed, watched, hold, end]);

  useImperativeHandle(ref, () => ({ play }), [play]);
  const context = useMemo(() => ({ near: play, app: around?.app ?? play }), [play, around]);
  const layout = ({ nativeEvent: { layout: { width, height } } }: LayoutChangeEvent) => {
    live.current = { width, height };
    setSize((now) => (now.width === width && now.height === height ? now : { width, height }));
  };

  return (
    <WaveContext.Provider value={context}>
      <View style={[box ? null : styles.app, style]} onLayout={layout}>
        {/* Android removes a view that only lays out, and then there is nothing to photograph. */}
        <View ref={content} collapsable={false} style={box ? styles.box : styles.app}>{children}</View>
        <View
          pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="wave"
          style={[StyleSheet.absoluteFill, styles.stage, { borderRadius: radius }]}
        >
          {/* Always mounted: a canvas that starts with the picture shows it some frames late, and the new content would flash. */}
          <Canvas style={StyleSheet.absoluteFill}>
            {picture ? <Old picture={picture} course={show?.course ?? null} radius={radius} passed={passed} /> : null}
          </Canvas>
          {show && size.width > 0 && size.height > 0 ? <Color {...show} {...size} radius={radius} passed={passed} /> : null}
        </View>
      </View>
    </WaveContext.Provider>
  );
}

const RESTING: Course = { side: 0, x: 0, y: 0, lean: false, box: false };

function Old({ picture: { image, width, height }, course, radius, passed }: { picture: Picture; course: Course | null; radius: number; passed: SharedValue<number> }) {
  const uniforms = useDerivedValue(() => ({ ...bendUniforms(course ?? RESTING, passed.value, width, height, radius), ...(course ? null : { front: -9 }) }));
  return (
    <Fill>
      <Shader source={bend() as SkRuntimeEffect} uniforms={uniforms}>
        <ImageShader image={image} fit="fill" rect={{ x: 0, y: 0, width, height }} tx="clamp" ty="clamp" />
      </Shader>
    </Fill>
  );
}

function Color({ course, colors, mirror, width, height, radius, passed }: Show & { width: number; height: number; radius: number; passed: SharedValue<number> }) {
  const ring = useCallback(() => { "worklet"; return ringParams(course, passed.value, width, height, radius, mirror); }, [course, passed, width, height, radius, mirror]);
  const band = useCallback(() => { "worklet"; return bandParams(course, passed.value, width, height, mirror); }, [course, passed, width, height, mirror]);
  const box = { colors, mirror, width, height };
  return isRing(course) ? <ShaderLayer shader={burst} params={ring} {...box} /> : <ShaderLayer shader={surge} params={band} {...box} />;
}

const styles = StyleSheet.create({ app: { flex: 1 }, box: { flexGrow: 1 }, stage: { overflow: "hidden", direction: "ltr" } });
