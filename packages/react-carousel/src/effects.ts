import { prefersReducedMotion } from "@virtari-packages/utils";
import type { SwiperModule } from "swiper/types";

/** Effects drawn by Virtari on top of the plain row, in Carousel.css. */
export const OWN_EFFECTS = ["depth", "reveal", "stack", "focus"] as const;
export type OwnEffect = (typeof OWN_EFFECTS)[number];
export const isOwnEffect = (effect: string | undefined): effect is OwnEffect =>
  (OWN_EFFECTS as readonly string[]).includes(effect ?? "");

type Slide = HTMLElement & { progress?: number; swiperSlideSize?: number };

/**
 * Hands every slide its place as numbers, and the stylesheet turns them into the
 * look. `--_p` is how many slides it is from the resting place: above 0 it has
 * left toward the start, below 0 it is still to come. The track keeps moving as a
 * row, so dragging, snapping, loop and the dots work as they do for `slide`.
 */
export const Effects: SwiperModule = ({ swiper, on }) => {
  let active = false;
  const last = new WeakMap<Slide, string>();

  const read = () => {
    const el = swiper.el;
    const root = el?.closest<HTMLElement>(".vds-carousel");
    const wanted = isOwnEffect(root?.dataset.effect) || Boolean(el?.querySelector("[data-carousel-enter]"));
    if (active && !wanted) {
      for (const slide of swiper.slides as Slide[]) {
        for (const name of ["--_p", "--_step", "--_z"]) slide.style.removeProperty(name);
        last.delete(slide);
      }
    }
    active = wanted;
    el?.style.setProperty("--_dir", swiper.rtlTranslate ? "-1" : "1");
    el?.style.setProperty("--_gap", `${gap()}px`);
  };
  const gap = () => (typeof swiper.params.spaceBetween === "number" ? swiper.params.spaceBetween : 0);

  const place = () => {
    if (!active || swiper.destroyed) return;
    const space = gap();
    for (const slide of swiper.slides as Slide[]) {
      if (typeof slide.progress !== "number") continue;
      // Far slides all look the same, so they stop costing style work.
      const p = Math.max(-4, Math.min(4, slide.progress));
      const step = (slide.swiperSlideSize ?? 0) + space;
      const key = `${p.toFixed(4)} ${step}`;
      if (last.get(slide) === key) continue;
      last.set(slide, key);
      slide.style.setProperty("--_p", p.toFixed(4));
      slide.style.setProperty("--_step", `${step}px`);
      // For a pile: a slide that leaves lies above the one it uncovers.
      slide.style.setProperty("--_z", String(10 + Math.round(p)));
    }
  };

  on("init", () => {
    read();
    place();
  });
  for (const name of ["update", "breakpoint"] as const) {
    on(name, () => {
      read();
      place();
    });
  }
  on("setTranslate", place);
  on("setTransition", (_swiper, duration) => {
    swiper.el?.style.setProperty("--_dur", `${duration}ms`);
  });

  // A key press at either end has nowhere to go. The row gives a little and comes back.
  on("keyPress", (_swiper, key) => {
    if (swiper.animating || swiper.params.loop || swiper.params.rewind) return;
    const code = Number(key);
    const flat = swiper.isHorizontal();
    const rtl = swiper.rtlTranslate;
    const next = code === 34 || code === (flat ? (rtl ? 37 : 39) : 40);
    const prev = code === 33 || code === (flat ? (rtl ? 39 : 37) : 38);
    if (!(next && swiper.isEnd) && !(prev && swiper.isBeginning)) return;
    if (swiper.isEnd && swiper.isBeginning) return;
    const wrapper = swiper.wrapperEl;
    if (!wrapper?.animate || prefersReducedMotion(wrapper)) return;
    const by = (next ? -12 : 12) * (flat && rtl ? -1 : 1);
    const peak = flat ? `${by}px 0` : `0 ${by}px`;
    wrapper.animate(
      [
        { translate: "0 0", easing: "cubic-bezier(0.2, 0, 0, 1)" },
        { translate: peak, offset: 0.3, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { translate: "0 0" },
      ],
      { duration: 380 },
    );
  });
};
