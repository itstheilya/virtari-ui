import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "../../lib/utils/spring";
import { readDuration } from "../../lib/utils/motion";

/**
 * Turning a page moves two things: the highlight travels to the new page, and
 * when the window of numbers shifts, each number glides from where it was. The
 * highlight is the list's `::before`; until this runs (or without scripts) the
 * active button paints its own.
 */
export function usePagesMotion(listRef: RefObject<HTMLUListElement | null>, page: number) {
  const places = useRef(new Map<Element, number>());
  const shown = useRef<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const css = getComputedStyle(list);
    const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const duration = readDuration(css, "--vds-spring-settle-duration", 350);
    const easing = token("--vds-spring-settle", "ease-out");
    const moves = shown.current !== null && !prefersReducedMotion(list) && duration > 0 && !!list.animate;

    const active = list.querySelector<HTMLElement>("[data-active]");
    const before = places.current;
    const now = new Map<Element, number>();
    for (const item of Array.from(list.children) as HTMLElement[]) {
      const x = item.offsetLeft;
      now.set(item, x);
      if (!moves || item.contains(active)) continue;
      const was = before.get(item);
      if (was === undefined) {
        item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      } else if (was !== x) {
        item.animate([{ translate: `${was - x}px 0` }, { translate: "0 0" }], { duration, easing });
      }
    }
    places.current = now;

    if (!active) {
      shown.current = null;
      list.removeAttribute("data-measured");
      return;
    }
    const place = () => {
      const next = { x: active.offsetLeft, w: active.offsetWidth };
      list.style.setProperty("--vds-pagination-active-x", `${next.x}px`);
      list.style.setProperty("--vds-pagination-active-w", `${next.w}px`);
      list.dataset.measured = "true";
      return next;
    };
    const last = shown.current;
    const next = (shown.current = place());
    if (moves && last && last.x !== next.x) {
      const pseudoElement = "::before";
      list.animate([{ translate: `${last.x}px 0` }, { translate: `${next.x}px 0` }], { duration, easing, pseudoElement });
      const reach = Math.min(0.24, Math.abs(next.x - last.x) / 600 + 0.04);
      list.animate(
        [
          { scale: "1 1" },
          { scale: `${1 + reach} ${1 - reach / 2}`, offset: 0.22 },
          { scale: "0.97 1.02", offset: 0.62 },
          { scale: "1 1" },
        ],
        { duration, easing: "ease-in-out", pseudoElement },
      );
    }

    const resize = new ResizeObserver(() => (shown.current = place()));
    resize.observe(active);
    return () => resize.disconnect();
  }, [listRef, page]);
}
