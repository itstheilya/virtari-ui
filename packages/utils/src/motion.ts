import { useCallback, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const SCOPE = '[data-motion="none"], [data-motion="full"]';

/**
 * True when motion is off for `el`: the system asks for reduced motion, or the
 * nearest `data-motion` of `el` and its ancestors is "none". Without `el` it
 * reads `<html>`, which also covers overlays in a portal.
 */
export function prefersReducedMotion(el?: Element | null): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.(QUERY).matches) return true;
  const scope = (el ?? document.documentElement).closest?.(SCOPE);
  return scope?.getAttribute("data-motion") === "none";
}

/** Turns animation off ("none") or on again ("full") for `el` and what is inside it. `null` removes the choice. */
export function setMotion(motion: "none" | "full" | null, el?: Element | null): void {
  const target = el ?? (typeof document === "undefined" ? null : document.documentElement);
  if (!target) return;
  if (motion) target.setAttribute("data-motion", motion);
  else target.removeAttribute("data-motion");
}

const listeners = new Set<() => void>();
let unwatch: (() => void) | null = null;

/** Calls `listener` when the system setting or a `data-motion` on the page changes. Returns a stop function. */
export function watchMotion(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  listeners.add(listener);
  if (!unwatch) {
    const tell = () => listeners.forEach((each) => each());
    const query = window.matchMedia?.(QUERY);
    query?.addEventListener?.("change", tell);
    // Other attributes share the name (a chip's "enter" and "exit"): only the setting counts.
    const attributes = typeof MutationObserver === "undefined" ? null : new MutationObserver((records) => {
      const counts = (value: string | null) => value === "none" || value === "full";
      if (records.some((r) => counts(r.oldValue) || counts((r.target as Element).getAttribute("data-motion")))) tell();
    });
    attributes?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"], attributeOldValue: true, subtree: true });
    unwatch = () => {
      query?.removeEventListener?.("change", tell);
      attributes?.disconnect();
    };
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      unwatch?.();
      unwatch = null;
    }
  };
}

const onServer = () => false;

/** `prefersReducedMotion` as state: it follows the system setting and `data-motion`. False on the server. */
export function useReducedMotion(target?: { readonly current: Element | null } | Element | null): boolean {
  const read = useCallback(
    () => prefersReducedMotion(target && "current" in target ? target.current : target),
    [target],
  );
  return useSyncExternalStore(watchMotion, read, onServer);
}

/** A duration token in milliseconds. A minified stylesheet writes `350ms` as `.35s`, so the unit counts. */
export function readDuration(style: CSSStyleDeclaration, name: string, fallback: number): number {
  const value = style.getPropertyValue(name).trim();
  const amount = parseFloat(value);
  if (Number.isNaN(amount)) return fallback;
  return /[\d.]s$/.test(value) ? amount * 1000 : amount;
}
