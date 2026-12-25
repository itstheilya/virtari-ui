import { SPRINGS, stepSpring } from "@virtari-packages/utils";
import type { Swiper as SwiperInstance, SwiperModule } from "swiper/types";

/** How long a slide takes to come to rest. Matches `--vds-spring-glide-duration`. */
export const SLIDE_MS = 430;
const STEPS = 24;
/** Movement over the last moments is the speed of the release. */
const VELOCITY_WINDOW = 80; // ms

/** px/ms above which letting go is a flick, however long the finger was down. */
const FLICK = 0.25;

/**
 * The glide spring as a CSS easing that starts at the speed of the finger.
 * `velocity` is in distances per second: 1 covers the whole way in a second.
 */
function releaseEasing(velocity: number): string {
  const spring = { x: 0, v: Math.max(-8, Math.min(14, velocity)) };
  const points = [0];
  for (let i = 1; i < STEPS; i++) {
    stepSpring(spring, 1, SPRINGS.glide, SLIDE_MS / 1000 / STEPS);
    points.push(Number(spring.x.toFixed(4)));
  }
  return `linear(${points.join(", ")}, 1)`;
}

const isLinearSupported = () =>
  typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)");

/**
 * Two things Swiper leaves to a fixed curve: a released track keeps the speed it
 * was let go with, and while it is dragged the active dot stretches over into the
 * dot of the slide that is coming.
 */
export const Momentum: SwiperModule = ({ swiper, on }) => {
  let samples: Array<{ x: number; t: number }> = [];
  let longSwipesRatio: number | undefined;

  /** px/ms at the moment of release; a pause before letting go is no speed. */
  const releaseSpeed = () => {
    const first = samples[0];
    const last = samples[samples.length - 1];
    if (!last || last.t === first.t || performance.now() - last.t > VELOCITY_WINDOW) return 0;
    return (last.x - first.x) / (last.t - first.t);
  };
  const restoreRatio = () => {
    if (longSwipesRatio === undefined) return;
    swiper.params.longSwipesRatio = longSwipesRatio;
    longSwipesRatio = undefined;
  };

  const slides = (s: SwiperInstance) => !s.params.effect || s.params.effect === "slide";
  const dots = (s: SwiperInstance): HTMLElement[] => {
    const options = s.params.pagination;
    // With a loop or moving dots, Swiper's own order of the dots does not follow the track.
    if (!options || typeof options === "boolean" || options.type !== "bullets") return [];
    if (options.dynamicBullets || s.params.loop) return [];
    const bullets = s.pagination?.bullets as unknown as HTMLElement[] | undefined;
    return bullets?.length === s.snapGrid.length ? [...bullets] : [];
  };
  const clearDots = (s: SwiperInstance) => {
    for (const dot of dots(s)) dot.style.removeProperty("--_dot");
  };

  on("touchMove", () => {
    const now = performance.now();
    samples.push({ x: swiper.translate, t: now });
    while (now - samples[0].t > VELOCITY_WINDOW) samples.shift();

    const grid = swiper.snapGrid;
    const at = -swiper.translate * (swiper.rtlTranslate ? -1 : 1);
    let i = grid.findIndex((snap) => snap > at) - 1;
    if (i === -2) i = grid.length - 1;
    i = Math.max(0, i);
    const span = (grid[i + 1] ?? Infinity) - grid[i];
    const part = Math.min(1, Math.max(0, (at - grid[i]) / span));
    dots(swiper).forEach((dot, n) => {
      const share = n === i ? 1 - part : n === i + 1 ? part : 0;
      dot.style.setProperty("--_dot", String(share));
    });
  });

  // Swiper only counts short touches as a flick. Emitted before it picks the slide.
  on("touchEnd", () => {
    if (Math.abs(releaseSpeed()) < FLICK) return;
    longSwipesRatio = swiper.params.longSwipesRatio;
    swiper.params.longSwipesRatio = 0.05;
  });

  // Runs in the same task that sets the target, so the transition starts with it.
  on("transitionStart", () => {
    clearDots(swiper);
    restoreRatio();
    const speed = releaseSpeed();
    const distance = swiper.translate - (samples[samples.length - 1]?.x ?? swiper.translate);
    samples = [];
    if (!speed || !distance || !slides(swiper) || !isLinearSupported()) return;
    // On the root, so slides that an effect moves settle on the same curve as the track.
    swiper.el.style.setProperty("--_ease", releaseEasing((speed * 1000) / distance));
  });

  const reset = () => {
    samples = [];
    restoreRatio();
    clearDots(swiper);
    swiper.el?.style.removeProperty("--_ease");
  };
  // A loop moves the track by whole rounds, which is not speed.
  on("loopFix", () => {
    samples = [];
  });
  on("touchStart", reset);
  on("transitionEnd", reset);
};
