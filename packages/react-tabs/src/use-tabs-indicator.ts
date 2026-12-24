import { useLayoutEffect, type RefObject } from "react";
import { createTravel, type TravelBox } from "@virtari-packages/utils";

export function useTabsIndicator(
  listRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    if (!enabled) {
      list.style.removeProperty("--tabs-indicator-ready");
      list.style.removeProperty("--tabs-indicator-tx");
      list.style.removeProperty("--tabs-indicator-ty");
      list.style.removeProperty("--tabs-indicator-w");
      list.style.removeProperty("--tabs-indicator-h");
      list.style.removeProperty("--tabs-indicator-dx");
      list.style.removeProperty("--tabs-indicator-dy");
      list.style.removeProperty("--tabs-indicator-sx");
      list.style.removeProperty("--tabs-indicator-sy");
      return;
    }

    // Added to a physical x: `::after` is anchored at the inline start, which
    // is the right edge in RTL, while offsets and translate are physical.
    let anchor = (_box: TravelBox) => 0;
    const travel = createTravel(({ box, dx, dy, sx, sy }) => {
      list.style.setProperty("--tabs-indicator-tx", `${box.x + anchor(box)}px`);
      list.style.setProperty("--tabs-indicator-ty", `${box.y}px`);
      list.style.setProperty("--tabs-indicator-w", `${box.w}px`);
      list.style.setProperty("--tabs-indicator-h", `${box.h}px`);
      list.style.setProperty("--tabs-indicator-dx", `${dx.toFixed(2)}px`);
      list.style.setProperty("--tabs-indicator-dy", `${dy.toFixed(2)}px`);
      list.style.setProperty("--tabs-indicator-sx", sx.toFixed(4));
      list.style.setProperty("--tabs-indicator-sy", sy.toFixed(4));
    }, 4);
    const boxOf = (item: HTMLElement): TravelBox => ({
      x: item.offsetLeft,
      y: item.offsetTop,
      w: item.offsetWidth,
      h: item.offsetHeight,
    });
    let last: HTMLElement | null = null;

    const measure = () => {
      const el = listRef.current;
      if (!el) return;
      const active = el.querySelector<HTMLElement>(
        '[role="tab"][data-state="active"]',
      );
      if (!active) {
        el.style.setProperty("--tabs-indicator-ready", "0");
        last = null;
        travel.hide();
        return;
      }

      /* offsetLeft/offsetTop are scroll-independent and measured from the
         list, which is `position: relative`, so the indicator lands on the
         trigger whether the list is scrolled or not. */
      const rtl = getComputedStyle(el).direction === "rtl";
      const width = el.clientWidth;
      anchor = (box) => (rtl ? box.w - width : 0);
      el.style.setProperty("--tabs-indicator-ready", "1");
      travel.to(boxOf(active), last !== null && last !== active);
      last = active;
    };

    let rafId = 0;
    const update = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    const ro = new ResizeObserver(update);
    ro.observe(list);
    const observeTriggers = () => {
      list
        .querySelectorAll<HTMLElement>('[role="tab"]')
        .forEach((t) => ro.observe(t));
    };
    observeTriggers();

    const mo = new MutationObserver((mutations) => {
      if (mutations.some((m) => m.type === "childList")) observeTriggers();
      update();
    });
    mo.observe(list, {
      attributes: true,
      attributeFilter: ["data-state", "data-orientation", "dir"],
      subtree: true,
      childList: true,
    });
    // Direction can change without any dimensions changing. Observe the
    // owning roots too, so a live locale switch repositions the indicator.
    for (let ancestor = list.parentElement; ancestor; ancestor = ancestor.parentElement) {
      mo.observe(ancestor, { attributes: true, attributeFilter: ["dir"] });
    }

    const press = (e: PointerEvent) => {
      if (e.button === 0 && e.target instanceof Node && last?.contains(e.target)) travel.lift(true);
    };
    const release = () => travel.lift(false);
    list.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("resize", update);
    measure();
    update();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      mo.disconnect();
      ro.disconnect();
      travel.stop();
      list.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("resize", update);
    };
  }, [listRef, enabled]);
}
