import { useEffect, type RefObject } from "react";
import { SPRINGS, animateFrames, prefersReducedMotion, rubberBand, stepSpring, type Spring } from "./spring";

export interface LiquidPressOptions {
  /** Let a held pointer pull the control a few pixels, then swing back. Default true. */
  pull?: boolean;
  disabled?: boolean;
}

/**
 * Press feedback for a control: publishes where the press landed as
 * `--vds-press-x/y` with `data-pressed` for the press light, and lets a held
 * mouse or pen pull the control through a rubber band. Touch is never pulled,
 * so scrolling is unaffected. Writes only `translate` and custom properties,
 * and never handles or prevents consumer events.
 */
export function useLiquidPress(ref: RefObject<HTMLElement | null>, { pull = true, disabled = false }: LiquidPressOptions = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    const x: Spring = { x: 0, v: 0 };
    const y: Spring = { x: 0, v: 0 };
    let goal = { x: 0, y: 0 };
    let from: { x: number; y: number; id: number } | null = null;
    let stop: (() => void) | null = null;

    const run = () => {
      stop ??= animateFrames((dt) => {
        const spring = from ? SPRINGS.drag : SPRINGS.gel;
        const a = stepSpring(x, goal.x, spring, dt);
        const b = stepSpring(y, goal.y, spring, dt);
        const moving = a || b;
        if (!moving && !from) el.style.removeProperty("translate");
        else el.style.translate = `${x.x.toFixed(2)}px ${y.x.toFixed(2)}px`;
        if (!moving) stop = null;
        return moving;
      });
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || el.matches(":disabled, [aria-disabled='true']")) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--vds-press-x", `${(e.clientX - box.left).toFixed(1)}px`);
      el.style.setProperty("--vds-press-y", `${(e.clientY - box.top).toFixed(1)}px`);
      el.setAttribute("data-pressed", "");
      from = { x: e.clientX, y: e.clientY, id: e.pointerId };
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      if (pull && e.pointerType !== "touch" && !prefersReducedMotion()) window.addEventListener("pointermove", move);
    };
    const move = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const long = Math.max(el.offsetWidth, el.offsetHeight);
      const reach = long <= 72 ? 4 + 0.15 * long : Math.min(10, 3 + 0.04 * long);
      goal = { x: rubberBand(e.clientX - from.x, reach), y: rubberBand(e.clientY - from.y, reach) };
      run();
    };
    const up = (e: PointerEvent) => {
      if (from && e.pointerId !== from.id) return;
      release();
    };
    const release = () => {
      from = null;
      goal = { x: 0, y: 0 };
      el.removeAttribute("data-pressed");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (x.x || y.x) run();
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("blur", release);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("blur", release);
      release();
      stop?.();
      el.style.removeProperty("translate");
    };
  }, [ref, pull, disabled]);
}
