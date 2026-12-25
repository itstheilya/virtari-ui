import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "../../lib/utils/spring";
import { readDuration } from "../../lib/utils/motion";

const TAG = ":scope > [data-tag]:not([data-motion='exit'])";

/**
 * Call the returned function right before the tags change. After the change,
 * removed tags fade out where they stood and the others slide to their new place.
 */
export function useTagTravel(rootRef: RefObject<HTMLElement | null>, value: string[]) {
  const before = useRef<Map<HTMLElement, DOMRect> | null>(null);

  useLayoutEffect(() => {
    const places = before.current;
    before.current = null;
    const root = rootRef.current;
    if (!root || !places) return;
    const styles = getComputedStyle(root);
    const duration = readDuration(styles, "--vds-spring-slide-duration", 300);
    const easing = styles.getPropertyValue("--vds-spring-slide").trim();
    const frame = root.getBoundingClientRect();

    places.forEach((from, tag) => {
      if (!tag.isConnected) {
        const ghost = tag.cloneNode(true) as HTMLElement;
        ghost.removeAttribute("data-tag");
        ghost.dataset.motion = "exit";
        ghost.inert = true;
        ghost.setAttribute("aria-hidden", "true");
        Object.assign(ghost.style, {
          position: "absolute",
          margin: "0",
          left: `${from.left - frame.left - root.clientLeft}px`,
          top: `${from.top - frame.top - root.clientTop}px`,
          width: `${from.width}px`,
        });
        ghost.addEventListener("animationend", () => ghost.remove(), { once: true });
        ghost.addEventListener("animationcancel", () => ghost.remove(), { once: true });
        root.append(ghost);
        return;
      }
      const to = tag.getBoundingClientRect();
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (!x && !y) return;
      const frames = [{ translate: `${x}px ${y}px` }, { translate: "0px 0px" }];
      try {
        tag.animate(frames, { duration, easing: easing || "ease-out" });
      } catch {
        tag.animate(frames, { duration, easing: "ease-out" });
      }
    });
  }, [rootRef, value]);

  return useCallback(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion(root) || root.closest("[data-vds-no-micro]")) return;
    before.current = new Map(
      Array.from(root.querySelectorAll<HTMLElement>(TAG), (tag) => [tag, tag.getBoundingClientRect()]),
    );
  }, [rootRef]);
}
