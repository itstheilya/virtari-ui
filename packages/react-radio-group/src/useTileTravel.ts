import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@virtari-packages/utils";

/** Tells a newly checked segment where the last one was, so its tile can slide from there. */
export function useTileTravel(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const checked = () => root.querySelector<HTMLElement>(".vds-segmented-radio-item[data-state='checked']");
    let current = checked();
    const observer = new MutationObserver(() => {
      const next = checked();
      const last = current;
      if (next === last) return;
      current = next;
      last?.removeAttribute("data-arriving");
      if (!next || !last?.isConnected || prefersReducedMotion(next)) return;
      next.style.setProperty("--_from-x", `${last.offsetLeft - next.offsetLeft}px`);
      next.style.setProperty("--_from-y", `${last.offsetTop - next.offsetTop}px`);
      next.style.setProperty("--_from-w", String(last.offsetWidth / (next.offsetWidth || 1)));
      next.style.setProperty("--_from-h", String(last.offsetHeight / (next.offsetHeight || 1)));
      next.setAttribute("data-arriving", "");
    });
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["data-state"] });
    return () => observer.disconnect();
  }, [rootRef]);
}
