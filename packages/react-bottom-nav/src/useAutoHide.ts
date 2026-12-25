import { useEffect, useState } from "react";
import { useReducedMotion } from "@virtari-packages/utils";

/**
 * Tracks window scroll direction and returns `true` when the nav should be
 * hidden (user scrolled down past the threshold). Returns `false` when near
 * the top or after any scroll-up.
 *
 * - Listener is rAF-throttled to one update per frame.
 * - Stays visible under reduced motion and `data-motion="none"` on `<html>` (no surprise jumps).
 * - SSR-safe: returns `false` until mounted.
 */
export function useAutoHide(enabled: boolean): boolean {
  const [hidden, setHidden] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }

    if (typeof window === "undefined") return;

    if (reducedMotion) {
      setHidden(false);
      return;
    }

    let lastY = window.scrollY;
    let ticking = false;
    const threshold = 8;
    const topEpsilon = 16;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - lastY;

      if (y <= topEpsilon) {
        setHidden(false);
      } else if (delta > threshold) {
        setHidden(true);
      } else if (delta < -threshold) {
        setHidden(false);
      }

      lastY = y;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled, reducedMotion]);

  return hidden;
}
