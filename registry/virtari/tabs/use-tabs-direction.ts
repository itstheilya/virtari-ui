import { useLayoutEffect, type RefObject } from "react";

/**
 * Marks the root with `data-travel="forward" | "back"` when the selection
 * moves, before the new panel is painted, so the panel can arrive from the
 * side its tab is on. Nothing is marked until the first change.
 */
export function useTabsDirection(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const current = () =>
      Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]'))
        .filter((tab) => tab.closest(".vds-tabs") === root)
        .findIndex((tab) => tab.dataset.state === "active");
    let index = current();
    const observer = new MutationObserver(() => {
      const next = current();
      if (next === index || next < 0) return;
      if (index >= 0) root.dataset.travel = next > index ? "forward" : "back";
      index = next;
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-state"], subtree: true });
    return () => observer.disconnect();
  }, [rootRef]);
}
