import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Easing, ReduceMotion, cancelAnimation, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { Canvas, Fill, Group, Image, ImageShader, Path, Shader, makeImageFromView, type SkImage, type SkRuntimeEffect } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ThemeTransitionContext, type Resolved } from "./context";
import { DURATION, EASE, dripRuns, outline, type MovingEffect, type Scene } from "./geometry";
import { refraction, sideIndex } from "./refraction";
import type { ThemeTransitionProps } from "./types";

interface Shot { image: SkImage; width: number; height: number; scene: Scene | null; crest: string | false; duration: number; end: () => void }

const frames = (count: number) => new Promise<void>((resolve) => {
  const next = (left: number) => (left ? requestAnimationFrame(() => next(left - 1)) : resolve());
  next(count);
});
/** The theme has to change even when the platform never answers, for example for a view that has just gone. */
const inTime = <T,>(answer: Promise<T>) => new Promise<T>((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("No answer")), 500);
  answer.then(resolve, reject).finally(() => clearTimeout(timer));
});
const measure = (view: ViewRef) => new Promise<{ x: number; y: number; width: number; height: number }>((resolve) => {
  view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
});

/**
 * Goes around the whole app. On a change of theme it takes a picture of the app,
 * lays it on top, lets the new theme render underneath, and then opens the
 * picture along a moving edge. The edge is drawn on the UI thread.
 */
export function ThemeTransition({ children, style }: ThemeTransitionProps) {
  const app = useRef<ViewRef | null>(null);
  const [shot, setShot] = useState<Shot | null>(null);
  const shown = useRef<Shot | null>(null);
  const turn = useRef(0);
  const progress = useSharedValue(0);

  const show = useCallback((next: Shot | null) => {
    const last = shown.current;
    shown.current = next;
    setShot(next);
    if (!last) return;
    last.end();
    // The canvas may still be drawing the picture in this frame.
    void frames(2).then(() => last.image.dispose());
  }, []);
  useEffect(() => () => { turn.current++; cancelAnimation(progress); shown.current?.end(); shown.current?.image.dispose(); shown.current = null; }, [progress]);

  const run = useCallback(async (update: () => void, { effect, side, origin, crest, duration }: Resolved) => {
    const mine = ++turn.current;
    let image: SkImage | null = null, box = { x: 0, y: 0, width: 0, height: 0 }, point: { x: number; y: number } | null = null;
    try {
      const view = app.current!;
      box = await inTime(measure(view));
      if (origin && "current" in origin) {
        if (origin.current) {
          const from = await inTime(measure(origin.current));
          point = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
        }
      } else point = origin ?? null;
      // Its types still name the class components of the old architecture. Any host view works.
      image = await inTime(makeImageFromView(app as unknown as Parameters<typeof makeImageFromView>[0]));
    } catch { /* No picture, no transition. */ }
    if (!image || mine !== turn.current) {
      image?.dispose();
      update();
      return;
    }
    const moving = effect !== "fade" && effect !== "none";
    const scene: Scene | null = moving ? {
      effect: effect as MovingEffect, side, width: box.width, height: box.height,
      x: point ? point.x - box.x : box.width / 2, y: point ? point.y - box.y : box.height / 2,
    } : null;
    cancelAnimation(progress);
    progress.value = 0;
    const picture = image, time = duration ?? DURATION[effect === "none" ? "fade" : effect];
    const ended = new Promise<void>((end) => show({ image: picture, width: box.width, height: box.height, scene, crest, duration: time, end }));
    // The picture has to be on the screen before the app changes beneath it, and the app has to be done before the picture opens.
    await frames(2);
    update();
    await frames(2);
    if (mine === turn.current) {
      const finish = () => { if (mine === turn.current) show(null); };
      progress.value = withTiming(1, { duration: time, easing: Easing.bezier(...EASE), reduceMotion: ReduceMotion.Never }, (done) => { "worklet"; if (done) scheduleOnRN(finish); });
    }
    await ended;
  }, [progress, show]);

  return (
    <ThemeTransitionContext.Provider value={run}>
      <View style={[styles.fill, style]}>
        {/* Android removes a view that only lays out, and then there is nothing to photograph. */}
        <View ref={app} collapsable={false} style={styles.fill}>{children}</View>
        {/* Always mounted: a canvas that starts with the picture shows it some frames late, and the new theme would flash. */}
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {shot ? <Picture shot={shot} progress={progress} /> : null}
        </Canvas>
      </View>
    </ThemeTransitionContext.Provider>
  );
}

function Picture({ shot, progress }: { shot: Shot; progress: SharedValue<number> }) {
  const { image, width, height, scene } = shot;
  const picture = <Image image={image} x={0} y={0} width={width} height={height} fit="fill" />;
  const opacity = useDerivedValue(() => 1 - progress.value);
  const water = scene && (scene.effect === "water" || scene.effect === "droplet") ? refraction() : null;
  if (scene && water) return <Refracted source={water} shot={shot} scene={scene} progress={progress} />;
  return scene ? <Opening scene={scene} crest={shot.crest} progress={progress}>{picture}</Opening> : <Group opacity={opacity}>{picture}</Group>;
}

function Refracted({ source, shot, scene, progress }: { source: SkRuntimeEffect; shot: Shot; scene: Scene; progress: SharedValue<number> }) {
  const { width, height } = shot, side = sideIndex(scene.effect as "water" | "droplet", scene.side);
  const uniforms = useDerivedValue(() => ({ size: [width, height], origin: [scene.x, scene.y], progress: progress.value, side }));
  return (
    <Fill>
      <Shader source={source} uniforms={uniforms}>
        <ImageShader image={shot.image} fit="fill" rect={{ x: 0, y: 0, width, height }} />
      </Shader>
    </Fill>
  );
}

function Opening({ scene, crest, progress, children }: { scene: Scene; crest: string | false; progress: SharedValue<number>; children: React.ReactNode }) {
  const runs = useMemo(() => dripRuns(scene.side === "top" || scene.side === "bottom" ? scene.width : scene.height), [scene]);
  const ribboned = crest !== false && (scene.effect === "wave" || scene.effect === "drip" || scene.effect === "ripple");
  const page = useDerivedValue(() => outline(scene, runs, progress.value, ribboned ? 1 : 0));
  const ahead = useDerivedValue(() => outline(scene, runs, ribboned ? progress.value : 0, 0));
  return (
    <Group clip={page} invertClip>
      {children}
      {ribboned ? <Path path={ahead} color={crest} /> : null}
    </Group>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
