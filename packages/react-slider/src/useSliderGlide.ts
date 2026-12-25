import { useEffect, type RefObject } from "react";
import { SPRINGS, animateFrames, prefersReducedMotion, stepSpring, type Spring } from "@virtari-packages/utils";

/** Once a held thumb has caught up, it stays this close to the pointer. */
const FOLLOW = { omega: 120, zeta: 1 };
const CAUGHT_PX = 2;
const STRETCH_PER_PX_S = 1.2e-4;
const STRETCH_MAX = 0.12;

interface ThumbState {
  el: HTMLElement;
  /** Center of the thumb as a share of the track, so a resize needs no reset. */
  goal: number;
  spring: Spring;
}

/**
 * Glides the thumbs and the filled range to a new value instead of jumping, and
 * stretches a thumb with its speed. The primitive keeps owning the value, the
 * keyboard and ARIA: this only offsets what is painted, in `translate`, `scale`
 * and a clip on the range.
 */
export function useSliderGlide(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || root.dataset.orientation === "vertical") return;
    let thumbs: ThumbState[] = [];
    let stop: (() => void) | null = null;
    let held = false;
    let caught = false;
    let stretch = 0;

    const measure = () => {
      const box = root.getBoundingClientRect();
      return Array.from(root.querySelectorAll<HTMLElement>(".vds-slider-thumb"), (el) => {
        // The wrapper is where the thumb belongs; the thumb itself may be offset.
        const place = (el.parentElement ?? el).getBoundingClientRect();
        return { el, goal: box.width ? (place.left + place.width / 2 - box.left) / box.width : 0 };
      });
    };

    const rest = () => {
      stop?.();
      stop = null;
      stretch = 0;
      root.removeAttribute("data-gliding");
      root.style.removeProperty("--_slider-shift-left");
      root.style.removeProperty("--_slider-shift-right");
      for (const { el } of thumbs) {
        el.style.removeProperty("translate");
        el.style.removeProperty("--_slider-stretch");
      }
    };

    const frame = (dt: number) => {
      const width = root.clientWidth;
      let moving = false;
      let farthest = 0;
      for (const { el, goal, spring } of thumbs) {
        moving = stepSpring(spring, goal, held && caught ? FOLLOW : SPRINGS.settle, dt) || moving;
        const offset = (spring.x - goal) * width;
        farthest = Math.max(farthest, Math.abs(offset));
        const speed = Math.abs(spring.v) * width;
        if (speed > 0 || thumbs.length === 1) {
          stretch += (Math.min(STRETCH_MAX, speed * STRETCH_PER_PX_S) - stretch) * Math.min(1, dt * 30);
          el.style.setProperty("--_slider-stretch", stretch.toFixed(4));
        }
        el.style.translate = `${offset.toFixed(2)}px`;
      }
      if (farthest < CAUGHT_PX) caught = true;

      const shifts = [...thumbs].sort((a, b) => a.goal - b.goal).map(({ goal, spring }) => (spring.x - goal) * width);
      const first = shifts[0] ?? 0;
      const last = shifts[shifts.length - 1] ?? 0;
      const rtl = root.getAttribute("dir") === "rtl";
      // One thumb moves the range's far edge; its other edge is the track's start.
      const single = thumbs.length === 1;
      root.style.setProperty("--_slider-shift-left", `${(single && !rtl ? 0 : first).toFixed(2)}px`);
      root.style.setProperty("--_slider-shift-right", `${(single && rtl ? 0 : last).toFixed(2)}px`);

      if (moving || stretch > 0.002) return true;
      stop = null;
      rest();
      return false;
    };

    const sync = () => {
      const next = measure();
      const changed = next.length !== thumbs.length || next.some(({ el, goal }, i) => thumbs[i]?.el !== el || Math.abs(thumbs[i]!.goal - goal) > 1e-4);
      if (!changed) return;
      if (next.length !== thumbs.length || next.some(({ el }, i) => thumbs[i]?.el !== el) || prefersReducedMotion(root)) {
        rest();
        thumbs = next.map(({ el, goal }) => ({ el, goal, spring: { x: goal, v: 0 } }));
        return;
      }
      thumbs.forEach((thumb, i) => { thumb.goal = next[i]!.goal; });
      if (!stop) {
        const range = root.querySelector(".vds-slider-range");
        if (range) root.style.setProperty("--_slider-range-bg", getComputedStyle(range).backgroundColor);
        root.setAttribute("data-gliding", "");
        // Painted at the old place in this same frame.
        frame(0);
        stop = animateFrames(frame);
      }
    };

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || root.hasAttribute("data-disabled")) return;
      held = true;
      caught = false;
      root.setAttribute("data-held", "");
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      window.addEventListener("blur", up);
    };
    const up = () => {
      held = false;
      root.removeAttribute("data-held");
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };

    sync();
    // The primitive places each thumb through its wrapper's inline style.
    const observer = new MutationObserver((records) => {
      if (records.some(({ target, type }) => type === "childList" || (target as HTMLElement).querySelector?.(":scope > .vds-slider-thumb"))) sync();
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
    root.addEventListener("pointerdown", down);
    return () => {
      observer.disconnect();
      root.removeEventListener("pointerdown", down);
      up();
      rest();
    };
  }, [rootRef]);
}
