import { animateFrames } from "@virtari-packages/utils";
import { useCallback, useRef } from "react";

/**
 * Lets a disclosure turn around half way. Keyframes always start at a fixed
 * height, so while one runs we remember the height on screen, and the next one
 * starts there (`--vds-disclosure-from`) instead of jumping to fully open or shut.
 *
 * `data-entering` marks a panel that has just been opened, as opposed to one that
 * was open from the start: only then does its content play an entrance.
 *
 * Returns a callback ref: the content opens and closes inside the primitive,
 * without this component rendering again.
 */
export function useHeightHandoff<T extends HTMLElement>() {
  const detach = useRef<(() => void) | null>(null);

  return useCallback((node: T | null) => {
    detach.current?.();
    detach.current = null;
    if (!node || typeof MutationObserver === "undefined") return;

    let height: number | null = null;
    let opacity = "1";
    let stop = () => {};

    const onStart = (event: AnimationEvent) => {
      if (event.target !== node) return;
      stop();
      stop = animateFrames(() => {
        height = node.getBoundingClientRect().height;
        opacity = getComputedStyle(node).opacity;
        return true;
      });
    };
    const onEnd = (event: AnimationEvent) => {
      if (event.target !== node) return;
      if (node.getAnimations?.().some((animation) => animation.playState === "running")) return;
      stop();
      height = null;
      node.removeAttribute("data-entering");
    };
    // Runs after React's commit and before the next paint.
    const observer = new MutationObserver(() => {
      node.toggleAttribute("data-entering", height === null && node.dataset.state === "open");
      if (height === null) {
        node.style.removeProperty("--vds-disclosure-from");
        node.style.removeProperty("--vds-disclosure-from-opacity");
      } else {
        node.style.setProperty("--vds-disclosure-from", `${height}px`);
        node.style.setProperty("--vds-disclosure-from-opacity", opacity);
      }
    });

    observer.observe(node, { attributes: true, attributeFilter: ["data-state"] });
    node.addEventListener("animationstart", onStart);
    node.addEventListener("animationend", onEnd);
    detach.current = () => {
      stop();
      observer.disconnect();
      node.removeEventListener("animationstart", onStart);
      node.removeEventListener("animationend", onEnd);
    };
  }, []);
}
