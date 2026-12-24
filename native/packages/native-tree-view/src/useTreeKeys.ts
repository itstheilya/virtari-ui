import { useEffect } from "react";
import { Platform } from "react-native";
import { useDirection } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";

const SELECTOR = "[role=treeitem]:not([aria-disabled=true]):not([disabled])";

/**
 * Browsers only: the tree is one stop for Tab, and arrows, Home, End and letters move
 * inside it. Phones and tablets leave focus to the system.
 */
export function useTreeKeys(ref: { current: ViewRef | null }) {
  const rtl = useDirection() === "rtl";
  // After every render, because rows come and go.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const rows = items(ref);
    if (rows.length && !rows.some((row) => row.tabIndex === 0)) rows[0]!.tabIndex = 0;
  });
  useEffect(() => {
    const root = ref.current as unknown as HTMLElement | null;
    if (Platform.OS !== "web" || !root) return;
    const focus = (event: FocusEvent) => {
      const row = event.target as HTMLElement;
      if (row.getAttribute("role") === "treeitem") items(ref).forEach((other) => { other.tabIndex = other === row ? 0 : -1; });
    };
    const key = (event: KeyboardEvent) => {
      const rows = items(ref), at = rows.indexOf(event.target as HTMLElement), row = rows[at];
      if (!row || event.altKey || event.ctrlKey || event.metaKey) return;
      const open = row.getAttribute("aria-expanded"), level = Number(row.getAttribute("aria-level"));
      const toggle = () => (row.nextElementSibling as HTMLElement | null)?.click();
      let next: HTMLElement | undefined;
      switch (event.key) {
        case "ArrowDown": next = rows[at + 1]; break;
        case "ArrowUp": next = rows[at - 1]; break;
        case "Home": next = rows[0]; break;
        case "End": next = rows.at(-1); break;
        case rtl ? "ArrowLeft" : "ArrowRight": if (open === "false") toggle(); else if (open === "true") next = rows[at + 1]; break;
        case rtl ? "ArrowRight" : "ArrowLeft":
          if (open === "true") toggle();
          else next = rows.slice(0, at).findLast((other) => Number(other.getAttribute("aria-level")) < level);
          break;
        default: {
          if (event.key.length !== 1 || event.key === " ") return;
          const letter = event.key.toLocaleLowerCase();
          next = [...rows.slice(at + 1), ...rows.slice(0, at)].find((other) => other.textContent?.trim().toLocaleLowerCase().startsWith(letter));
        }
      }
      event.preventDefault();
      next?.focus();
    };
    root.addEventListener("focusin", focus);
    root.addEventListener("keydown", key);
    return () => { root.removeEventListener("focusin", focus); root.removeEventListener("keydown", key); };
  }, [ref, rtl]);
}

const items = (ref: { current: ViewRef | null }) =>
  [...((ref.current as unknown as HTMLElement | null)?.querySelectorAll<HTMLElement>(SELECTOR) ?? [])].filter((row) => !row.closest("[aria-hidden=true]"));
