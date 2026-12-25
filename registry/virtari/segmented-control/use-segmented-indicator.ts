import { useLayoutEffect, type RefObject } from "react";
import { dragSelection } from "../../lib/utils/dragSelection";
import { createTravel, type TravelBox } from "../../lib/utils/travel";

export function useSegmentedIndicator(
  listRef: RefObject<HTMLDivElement | null>,
) {
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    // Added to a physical x: `::after` is anchored at the inline start, which
    // is the right edge in RTL, while offsets and translate are physical.
    let anchor = (_box: TravelBox) => 0;
    const travel = createTravel(
      ({ box, dx, dy, sx, sy }) => {
        list.style.setProperty("--tabs-indicator-tx", `${box.x + anchor(box)}px`);
        list.style.setProperty("--tabs-indicator-ty", `${box.y}px`);
        list.style.setProperty("--tabs-indicator-w", `${box.w}px`);
        list.style.setProperty("--tabs-indicator-h", `${box.h}px`);
        list.style.setProperty("--tabs-indicator-dx", `${dx.toFixed(2)}px`);
        list.style.setProperty("--tabs-indicator-dy", `${dy.toFixed(2)}px`);
        list.style.setProperty("--tabs-indicator-sx", sx.toFixed(4));
        list.style.setProperty("--tabs-indicator-sy", sy.toFixed(4));
      },
      // Clear glass is a lens: it rises further under the press.
      () => (getComputedStyle(list).getPropertyValue("--vds-control-fill").trim().startsWith("100") ? 4 : 10),
      list,
    );
    const boxOf = (item: HTMLElement): TravelBox => ({
      x: item.offsetLeft,
      y: item.offsetTop,
      w: item.offsetWidth,
      h: item.offsetHeight,
    });
    let last: HTMLElement | null = null;

    const measure = (landing = false) => {
      const el = listRef.current;
      if (!el || el.hasAttribute("data-dragging")) return;
      const all = Array.from(el.querySelectorAll<HTMLElement>('[role="radio"]'));
      const [start, end] = all.reduce(
        ([low, high], item) => [Math.min(low, item.offsetLeft), Math.max(high, item.offsetLeft + item.offsetWidth)],
        [Infinity, 0],
      );
      // Nothing to scroll: the lens may rise past the edge of the track.
      const fits = start >= 0 && end <= el.clientWidth + 1;
      el.toggleAttribute("data-fits", fits);
      // A finger may drag along the row only where the row itself cannot scroll.
      if (el.dataset.orientation !== "vertical" && fits) el.setAttribute("data-touch-drag", "all");
      else el.removeAttribute("data-touch-drag");
      const active = el.querySelector<HTMLElement>('[data-state="checked"]');
      if (!active) {
        el.style.setProperty("--tabs-indicator-ready", "0");
        last = null;
        travel.hide();
        return;
      }

      const rtl = getComputedStyle(el).direction === "rtl";
      const width = el.clientWidth;
      anchor = (box) => (rtl ? box.w - width : 0);
      el.style.setProperty("--tabs-indicator-ready", "1");
      travel.to(boxOf(active), landing || (last !== null && last !== active));
      last = active;
    };

    let rafId = 0;
    const update = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => measure());
    };

    const ro = new ResizeObserver(update);
    ro.observe(list);
    const observeItems = () => {
      list
        .querySelectorAll<HTMLElement>('[role="radio"]')
        .forEach((t) => ro.observe(t));
    };
    observeItems();

    const mo = new MutationObserver((mutations) => {
      if (mutations.some((m) => m.type === "childList")) observeItems();
      update();
    });
    mo.observe(list, {
      attributes: true,
      attributeFilter: ["data-state", "data-orientation", "dir"],
      subtree: true,
      childList: true,
    });
    // A direction switch changes physical offsets even if sizes stay equal.
    for (let ancestor = list.parentElement; ancestor; ancestor = ancestor.parentElement) {
      mo.observe(ancestor, { attributes: true, attributeFilter: ["dir"] });
    }

    const undrag = dragSelection(list, travel, {
      items: () => Array.from(list.querySelectorAll<HTMLElement>('[role="radio"]')),
      selected: () => last,
      boxOf,
      vertical: () => list.dataset.orientation === "vertical",
      settle: () => measure(true),
      give: 12,
    });

    window.addEventListener("resize", update);
    measure();
    update();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      mo.disconnect();
      ro.disconnect();
      undrag();
      travel.stop();
      window.removeEventListener("resize", update);
    };
  }, [listRef]);
}
