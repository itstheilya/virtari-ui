import { useLayoutEffect, type RefObject } from "react";
import type { BottomNavVariant } from "./context";
import { dragSelection } from "../../lib/utils/dragSelection";
import { createTravel, type TravelBox } from "../../lib/utils/travel";

/** Where `el` sits in `host`, untouched by presses and other transforms. */
function offsetIn(host: HTMLElement, el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = el; node && node !== host; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

/**
 * Moves the active indicator between items. The span's own size and place are
 * written once per change; `translate` and `scale` carry it there.
 */
export function useTravelIndicator(
  hostRef: RefObject<HTMLElement | null>,
  indicatorRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  variant: BottomNavVariant,
) {
  useLayoutEffect(() => {
    const host = hostRef.current;
    const indicator = indicatorRef.current;
    if (!enabled || !host || !indicator) return;

    const line = variant === "underline";
    const travel = createTravel(({ box, dx, dy, sx, sy }) => {
      const { style } = indicator;
      style.width = `${box.w}px`;
      if (!line) style.height = `${box.h}px`;
      style.translate = `${(box.x + dx).toFixed(2)}px ${(box.y + dy).toFixed(2)}px`;
      style.scale = line ? `${sx.toFixed(4)} 1` : `${sx.toFixed(4)} ${sy.toFixed(4)}`;
      style.setProperty("--bottom-nav-indicator-sx", sx.toFixed(4));
      style.setProperty("--bottom-nav-indicator-sy", line ? "1" : sy.toFixed(4));
    }, line ? 0 : 6, host);

    const boxOf = (item: HTMLElement): TravelBox => {
      const at = offsetIn(host, item);
      if (line) {
        const w = Math.round(item.offsetWidth * 0.48);
        return { x: at.x + (item.offsetWidth - w) / 2, y: 0, w, h: indicator.offsetHeight };
      }
      // The pill hugs the icon, so it never runs under the label.
      const icon = item.querySelector<HTMLElement>(".vds-bottom-nav__icon");
      const iconAt = icon ? offsetIn(host, icon) : at;
      const w = (icon?.offsetWidth ?? 24) + 32;
      const h = (icon?.offsetHeight ?? 24) + 8;
      return { x: at.x + (item.offsetWidth - w) / 2, y: iconAt.y - 4, w, h };
    };
    let last: HTMLElement | null = null;

    const measure = (landing = false) => {
      if (host.hasAttribute("data-dragging")) return;
      const active = host.querySelector<HTMLElement>('.vds-bottom-nav__item[data-active="true"]');
      if (!active) {
        last = null;
        indicator.removeAttribute("data-measured");
        travel.hide();
        return;
      }
      travel.to(boxOf(active), landing || (last !== null && last !== active));
      indicator.dataset.measured = "true";
      last = active;
    };
    measure();

    // The bar is as wide as its container and never scrolls.
    host.toggleAttribute("data-touch-drag", true);
    const undrag = dragSelection(host, travel, {
      items: () => Array.from(host.querySelectorAll<HTMLElement>(".vds-bottom-nav__item")),
      selected: () => last,
      boxOf,
      vertical: () => false,
      settle: () => measure(true),
      give: 12,
    });
    const resize = new ResizeObserver(() => measure());
    resize.observe(host);
    const change = new MutationObserver(() => measure());
    // A direction switch moves every item without resizing the bar.
    for (let el: HTMLElement | null = host; el; el = el.parentElement) {
      change.observe(el, el === host
        ? { attributes: true, attributeFilter: ["data-active", "dir"], childList: true, subtree: true }
        : { attributes: true, attributeFilter: ["dir"] });
    }

    return () => {
      resize.disconnect();
      change.disconnect();
      undrag();
      travel.stop();
      host.removeAttribute("data-touch-drag");
    };
  }, [hostRef, indicatorRef, enabled, variant]);
}
