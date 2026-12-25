import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";

export type VirtariTheme = "light" | "dark" | "dark-oled";
export type ThemePreference = "light" | "dark" | "system";

export interface ThemeOptions {
  /** Key in `localStorage`. Default `vds-theme`. */
  storageKey?: string;
  /** What to use before the person has chosen. Default `system`. */
  defaultPreference?: ThemePreference;
  /** The theme that dark means. Default `dark`. */
  darkTheme?: "dark" | "dark-oled";
}

const KEY = "vds-theme";
const QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();
/** Holds the choice where storage is blocked. */
const chosen = new Map<string, ThemePreference>();

function read(key: string, fallback: ThemePreference): ThemePreference {
  let saved: string | null | undefined;
  try { saved = localStorage.getItem(key); } catch { /* blocked */ }
  saved ??= chosen.get(key);
  return saved === "light" || saved === "dark" || saved === "system" ? saved : fallback;
}

function subscribe(listener: () => void) {
  const system = matchMedia(QUERY);
  listeners.add(listener);
  addEventListener("storage", listener);
  system.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", listener);
    system.removeEventListener("change", listener);
  };
}

const isDark = (preference: ThemePreference) => (preference === "system" ? matchMedia(QUERY).matches : preference === "dark");

/**
 * The person's choice of theme: saved, shared by every use on the page and by
 * other tabs, and written to `data-theme` on the root element.
 */
export function useTheme({ storageKey = KEY, defaultPreference = "system", darkTheme = "dark" }: ThemeOptions = {}) {
  const preference = useSyncExternalStore(subscribe, () => read(storageKey, defaultPreference), () => defaultPreference);
  const dark = useSyncExternalStore(subscribe, () => isDark(read(storageKey, defaultPreference)), () => defaultPreference === "dark");

  useLayoutEffect(() => {
    // Read again: while hydrating, `dark` is still the server's guess and would undo the script in the head.
    document.documentElement.setAttribute("data-theme", isDark(read(storageKey, defaultPreference)) ? darkTheme : "light");
  }, [dark, storageKey, defaultPreference, darkTheme]);

  const setPreference = useCallback((next: ThemePreference) => {
    chosen.set(storageKey, next);
    try { localStorage.setItem(storageKey, next); } catch { /* blocked */ }
    listeners.forEach((listener) => listener());
  }, [storageKey]);

  return { preference, dark, theme: (dark ? darkTheme : "light") as VirtariTheme, setPreference };
}

/**
 * Source of a small script that sets `data-theme` before the first paint. Put
 * it inline in the document's head, with the same options as `useTheme`.
 */
export function themeScript({ storageKey = KEY, defaultPreference = "system", darkTheme = "dark" }: ThemeOptions = {}): string {
  const text = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");
  return `(function(){var p;try{p=localStorage.getItem(${text(storageKey)})}catch(e){}if(p!=="light"&&p!=="dark"&&p!=="system")p=${text(defaultPreference)};document.documentElement.setAttribute("data-theme",p==="dark"||p==="system"&&matchMedia("${QUERY}").matches?${text(darkTheme)}:"light")})()`;
}
