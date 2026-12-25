import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "./spring";

/* Adapted from Liquid Glass UI (MIT), see THIRD_PARTY_NOTICES.md. */
const SHAKE = ["0px", "-2px", "2px", "-2px", "2px", "0px"];
const SHAKE_MS = 200;
/** Long enough for a controlled form to clear errors that no longer apply. */
const RECHECK_MS = 60;

/**
 * Shakes a field once each time its value fails a check: when it becomes
 * invalid, when the browser reports it on submit, and when a form is submitted
 * again with the error still there. A field that mounts invalid stays still.
 *
 * @param ref the element that carries `aria-invalid`
 * @param host selector of the closest ancestor to move instead of the element
 */
export function useFailedCheckShake(ref: RefObject<HTMLElement | null>, host?: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const isInvalid = () => el.hasAttribute("aria-invalid") && el.getAttribute("aria-invalid") !== "false";
    const form = (el as HTMLInputElement).form ?? el.closest("form");
    let was = isInvalid();
    let playedAt = -Infinity;
    let timer = 0;

    const play = () => {
      const target = (host && el.closest<HTMLElement>(host)) || el;
      const now = performance.now();
      if (now - playedAt < SHAKE_MS || prefersReducedMotion(target) || target.closest("[data-vds-no-micro]")) return;
      playedAt = now;
      target.animate(
        SHAKE.map((x) => ({ translate: x, easing: "cubic-bezier(0.42, 0, 1, 1)" })),
        { duration: SHAKE_MS },
      );
    };
    const recheck = () => {
      window.clearTimeout(timer);
      if (was) timer = window.setTimeout(() => isInvalid() && play(), RECHECK_MS);
    };
    const observer = new MutationObserver(() => {
      const next = isInvalid();
      if (next && !was) play();
      was = next;
    });

    observer.observe(el, { attributes: true, attributeFilter: ["aria-invalid"] });
    el.addEventListener("invalid", play, true);
    form?.addEventListener("submit", recheck);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      el.removeEventListener("invalid", play, true);
      form?.removeEventListener("submit", recheck);
    };
  }, [ref, host]);
}
