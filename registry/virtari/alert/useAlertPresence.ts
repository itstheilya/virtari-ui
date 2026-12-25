import { prefersReducedMotion } from "../../lib/utils/spring";
import { readDuration } from "../../lib/utils/motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The space the parent keeps under this node, which goes when the node goes. */
function gapBelow(node: HTMLElement): number {
  if (!node.parentElement || !node.nextElementSibling) return 0;
  const style = getComputedStyle(node.parentElement);
  return /flex|grid/.test(style.display) ? parseFloat(style.rowGap) || 0 : 0;
}

const TABBABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex^="-"])';

/**
 * A closing alert takes its Dismiss button away. When the keyboard is on it,
 * focus would fall to the page start; hand it to the control after the alert,
 * or before it when the alert was last. A pointer press needs no new focus.
 */
function moveFocusOut(node: HTMLElement) {
  const active = node.ownerDocument.activeElement;
  if (!active || !node.contains(active) || !active.matches(":focus-visible")) return;
  const others = Array.from(node.ownerDocument.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) => !node.contains(element) && element.getClientRects().length > 0,
  );
  const after = others.find((element) => node.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
  (after ?? others[others.length - 1])?.focus({ preventScroll: true });
}

/**
 * Keeps an alert mounted while it closes, and moves its height so that what is
 * below follows. An alert that is open from the start is simply there.
 */
export function useAlertPresence<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(open);
  const [wasOpen, setWasOpen] = useState(open);
  const running = useRef<Animation[]>([]);
  const changed = useRef(false);

  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setMounted(true);
  }

  useIsomorphicLayoutEffect(() => {
    const node = ref.current;
    if (!changed.current) {
      changed.current = true;
      return;
    }
    if (node && !open) moveFocusOut(node);
    if (!node || typeof node.animate !== "function" || prefersReducedMotion(node)) {
      setMounted(open);
      return;
    }

    // Turned around half way, it carries on from what is on screen.
    const interrupted = running.current.some((animation) => animation.playState === "running");
    const style = getComputedStyle(node);
    const shut = {
      blockSize: "0px",
      paddingBlock: "0px",
      borderBlockWidth: "0px",
      marginBlockEnd: `${-gapBelow(node)}px`,
    };
    const read = () => ({
      blockSize: style.blockSize,
      paddingBlock: style.paddingBlock,
      borderBlockWidth: style.borderBlockWidth,
      marginBlockEnd: style.marginBlockEnd,
    });
    const onScreen = { box: read(), opacity: style.opacity, scale: style.scale };
    for (const animation of running.current) animation.cancel();
    const rest = read();

    const spring = (name: string, duration: number) => {
      const value = style.getPropertyValue(`--vds-spring-${name}`).trim();
      return {
        duration: readDuration(style, `--vds-spring-${name}-duration`, duration),
        easing: value && CSS.supports("transition-timing-function", value) ? value : "cubic-bezier(0.22, 1, 0.36, 1)",
      };
    };
    const box = { ...(open ? spring("settle", 350) : spring("quick", 190)), fill: "forwards" as const };
    const from = interrupted ? onScreen.box : open ? shut : rest;
    const clip = { overflow: "clip" };
    running.current = [
      node.animate([{ ...from, ...clip }, { ...(open ? rest : shut), ...clip }], box),
      node.animate(
        [
          { opacity: interrupted ? onScreen.opacity : open ? 0 : 1, scale: interrupted ? onScreen.scale : open ? "0.96" : "1" },
          { opacity: open ? 1 : 0, scale: open ? "1" : "0.98" },
        ],
        { duration: open ? 150 : 120, easing: "ease-out", fill: "forwards" },
      ),
    ];
    const current = running.current;
    current[0].onfinish = () => {
      if (!open) return setMounted(false);
      for (const animation of current) animation.cancel();
    };
  }, [open]);

  useEffect(() => () => running.current.forEach((animation) => animation.cancel()), []);

  return { ref, mounted };
}
