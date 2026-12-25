import { useEffect, useState } from "react";

/* Time a pointer may spend between two rows before the highlight lets go. */
const GAP_MS = 90;

/**
 * Lets one highlight travel between the rows of a list. It only watches which
 * row the list has already marked, so keyboard, pointer and typeahead behavior
 * stay with the list, and publishes that row's box to the container as
 * `--_highlight-*` with `data-highlight` ("place" on arrival, "travel" after).
 * Returns a ref for the scrolling container.
 */
export function useTravelingHighlight(selector: string, colorProperty: string) {
  const [node, setNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!node) return;
    let gap = 0;

    const place = (moved = true) => {
      const row = node.querySelector<HTMLElement>(selector);
      if (!row) {
        gap ||= window.setTimeout(() => {
          gap = 0;
          node.removeAttribute("data-highlight");
        }, GAP_MS);
        return;
      }
      window.clearTimeout(gap);
      gap = 0;

      // The panel may still be scaling open: measure in its own, unscaled pixels.
      const box = node.getBoundingClientRect();
      const at = row.getBoundingClientRect();
      const scaleX = box.width / node.offsetWidth || 1;
      const scaleY = box.height / node.offsetHeight || 1;
      const style = getComputedStyle(row);
      const next: Record<string, string> = {
        x: `${Math.round((at.left - box.left) / scaleX - node.clientLeft + node.scrollLeft)}px`,
        y: `${Math.round((at.top - box.top) / scaleY - node.clientTop + node.scrollTop)}px`,
        w: `${row.offsetWidth}px`,
        h: `${row.offsetHeight}px`,
        radius: style.borderRadius,
        bg: style.getPropertyValue(colorProperty),
      };
      for (const key in next) {
        const name = `--_highlight-${key}`;
        if (node.style.getPropertyValue(name) !== next[key]) node.style.setProperty(name, next[key]!);
      }
      const shown = node.getAttribute("data-highlight");
      const phase = !shown ? "place" : moved ? "travel" : shown;
      if (node.getAttribute("data-highlight") !== phase) node.setAttribute("data-highlight", phase);
    };

    place();
    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.target !== node || record.type === "childList")) place();
    });
    observer.observe(node, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted", "data-selected", "style"],
    });
    // A popup gets its final width after it is placed (the trigger's width, for
    // one), which changes no watched attribute. Measure the row again in place.
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place(false));
    resize?.observe(node);
    return () => {
      resize?.disconnect();
      observer.disconnect();
      window.clearTimeout(gap);
    };
  }, [node, selector, colorProperty]);

  return setNode;
}
