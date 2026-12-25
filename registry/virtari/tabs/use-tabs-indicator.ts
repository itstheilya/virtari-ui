import { useLayoutEffect, type RefObject } from "react";
import { createTravel, type TravelBox } from "../../lib/utils/travel";
import { dragSelection } from "../../lib/utils/dragSelection";
import { chooseTab, type TabsLink } from "./tabs-link";

const VARS = ["ready", "tx", "ty", "w", "h", "dx", "dy", "sx", "sy"];

export function useTabsIndicator(
  listRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  draggable: boolean,
  link: TabsLink | null,
) {
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    if (!enabled) {
      VARS.forEach((name) => list.style.removeProperty(`--tabs-indicator-${name}`));
      return;
    }

    const tabs = () =>
      Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
    const activeTab = () =>
      list.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    const vertical = () => list.getAttribute("data-orientation") === "vertical";
    const boxOf = (item: HTMLElement): TravelBox => ({
      x: item.offsetLeft,
      y: item.offsetTop,
      w: item.offsetWidth,
      h: item.offsetHeight,
    });
    const middle = (item: HTMLElement) =>
      vertical() ? item.offsetTop + item.offsetHeight / 2 : item.offsetLeft + item.offsetWidth / 2;

    /** From the start of a drag until the indicator has landed. */
    let loose = false;
    /** The panels are the ones being dragged. */
    let pulled = false;

    /** Tells the panels how far the indicator is from one tab to the next. */
    const lead = () => {
      const all = tabs();
      if (!link?.panels || all.length < 2) return;
      const centre = travel.centre();
      const at = vertical() ? centre.y : centre.x;
      const stops = all.map(middle);
      const sign = stops[stops.length - 1]! >= stops[0]! ? 1 : -1;
      let i = 0;
      while (i < all.length - 2 && (at - stops[i + 1]!) * sign > 0) i++;
      link.panels.follow(all[i]!, all[i + 1]!, (at - stops[i]!) / (stops[i + 1]! - stops[i]! || 1));
    };

    /** Every label and where it starts along the row, measured once a drag. */
    let labels: { el: HTMLElement; at: number }[] = [];
    const takeLabels = () => {
      const from = list.getBoundingClientRect();
      const start = vertical() ? from.top + list.clientTop - list.scrollTop : from.left + list.clientLeft - list.scrollLeft;
      labels = Array.from(list.querySelectorAll<HTMLElement>(".vds-control-text")).map((el) => {
        const r = el.getBoundingClientRect();
        return { el, at: (vertical() ? r.top : r.left) - start };
      });
    };
    const dropLabels = () => {
      labels.forEach(({ el }) => ["from", "to"].forEach((edge) => el.style.removeProperty(`--tabs-cover-${edge}`)));
      labels = [];
    };

    // Added to a physical x: `::after` is anchored at the inline start, which
    // is the right edge in RTL, while offsets and translate are physical.
    let anchor = (_box: TravelBox) => 0;
    const travel = createTravel(
      ({ box, dx, dy, sx, sy, moving }) => {
        list.style.setProperty("--tabs-indicator-tx", `${box.x + anchor(box)}px`);
        list.style.setProperty("--tabs-indicator-ty", `${box.y}px`);
        list.style.setProperty("--tabs-indicator-w", `${box.w}px`);
        list.style.setProperty("--tabs-indicator-h", `${box.h}px`);
        list.style.setProperty("--tabs-indicator-dx", `${dx.toFixed(2)}px`);
        list.style.setProperty("--tabs-indicator-dy", `${dy.toFixed(2)}px`);
        list.style.setProperty("--tabs-indicator-sx", sx.toFixed(4));
        list.style.setProperty("--tabs-indicator-sy", sy.toFixed(4));
        const dragging = list.hasAttribute("data-dragging");
        // Held by itself, the indicator leads again.
        if (list.hasAttribute("data-held")) pulled = false;
        if (dragging && !loose) {
          loose = true;
          list.setAttribute("data-loose", "");
          takeLabels();
        }
        if (!loose) return;
        // A label has the selected colour exactly where the indicator covers it.
        const [centre, half] = vertical()
          ? [box.y + box.h / 2 + dy, (box.h * sy) / 2]
          : [box.x + box.w / 2 + dx, (box.w * sx) / 2];
        for (const { el, at } of labels) {
          el.style.setProperty("--tabs-cover-from", `${(centre - half - at).toFixed(1)}px`);
          el.style.setProperty("--tabs-cover-to", `${(centre + half - at).toFixed(1)}px`);
        }
        if (!pulled) lead();
        if (dragging || moving) return;
        loose = pulled = false;
        list.removeAttribute("data-loose");
        dropLabels();
        link?.panels?.land();
      },
      // Clear glass is a lens: it rises further under the press.
      () => (getComputedStyle(list).getPropertyValue("--vds-control-fill").trim().startsWith("100") ? 4 : 10),
      list,
    );
    let last: HTMLElement | null = null;

    const measure = (landing = false) => {
      if (list.hasAttribute("data-dragging")) return;
      const all = tabs();
      const [start, end] = all.reduce(
        ([low, high], el) => [Math.min(low, el.offsetLeft), Math.max(high, el.offsetLeft + el.offsetWidth)],
        [Infinity, 0],
      );
      // Nothing to scroll: the lens may rise past the edge of the track.
      const fits = start >= 0 && end <= list.clientWidth + 1 && list.scrollHeight <= list.clientHeight + 12;
      list.toggleAttribute("data-fits", fits);
      // A finger drags from any tab, except where that would keep the row or the page from scrolling.
      if (draggable) list.setAttribute("data-touch-drag", fits && !vertical() ? "all" : "");
      const active = activeTab();
      if (!active) {
        list.style.setProperty("--tabs-indicator-ready", "0");
        last = null;
        travel.hide();
        return;
      }

      /* offsetLeft/offsetTop are scroll-independent and measured from the
         list, which is `position: relative`, so the indicator lands on the
         trigger whether the list is scrolled or not. */
      const rtl = getComputedStyle(list).direction === "rtl";
      const width = list.clientWidth;
      anchor = (box) => (rtl ? box.w - width : 0);
      list.style.setProperty("--tabs-indicator-ready", "1");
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
    const observeTriggers = () => tabs().forEach((t) => ro.observe(t));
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
    window.addEventListener("resize", update);
    measure();
    update();

    if (!draggable) list.removeAttribute("data-touch-drag");
    const undrag = draggable
      ? dragSelection(list, travel, {
          items: tabs,
          selected: activeTab,
          boxOf,
          vertical,
          settle: () => measure(true),
          choose: chooseTab,
          give: 12,
        })
      : null;

    let over: HTMLElement | null = null;
    const mark = (tab: HTMLElement | null) => {
      if (tab === over) return;
      over?.removeAttribute("data-drag-over");
      tab?.setAttribute("data-drag-over", "");
      over = tab;
    };
    const indicator: TabsLink["indicator"] = {
      pull(tab, next, share) {
        const near = next && share > 0.5 ? next : tab;
        pulled = true;
        list.setAttribute("data-dragging", "");
        mark(near);
        const at = middle(tab) + (next ? (middle(next) - middle(tab)) * share : 0);
        travel.follow(boxOf(near), at, vertical());
      },
      release() {
        if (!pulled) return;
        mark(null);
        list.removeAttribute("data-dragging");
        requestAnimationFrame(() => measure(true));
      },
    };
    if (link) link.indicator = indicator;

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (link?.indicator === indicator) link.indicator = null;
      mo.disconnect();
      ro.disconnect();
      undrag?.();
      mark(null);
      if (loose) link?.panels?.land();
      travel.stop();
      list.removeAttribute("data-dragging");
      list.removeAttribute("data-loose");
      dropLabels();
      window.removeEventListener("resize", update);
    };
  }, [listRef, enabled, draggable, link]);
}
