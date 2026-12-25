import { createContext, useContext } from "react";
import type { LayoutRectangle } from "react-native";
import type { Travel } from "@virtari-packages/native-primitives";
import type { BottomNavSize, BottomNavVariant } from "./BottomNav.tokens";

export type BottomNavMatchStrategy = "exact" | "startsWith";

/** `bar` along the bottom, `rail` down the start edge, `compact` a low bar with each label beside its icon. */
export type BottomNavLayout = "bar" | "rail" | "compact";

export interface BottomNavContextValue {
  variant: BottomNavVariant;
  layout: BottomNavLayout;
  size: BottomNavSize;
  currentPath?: string;
  matchStrategy: BottomNavMatchStrategy;
  /** Null when the variant has no travelling mark. */
  travel: Travel | null;
  /** The item under the finger while the mark is dragged. */
  hot: string | null;
  /** Each item reports itself, so a drag can press the item it lands on. */
  setItem: (id: string, item: { active: boolean; disabled: boolean; press: () => void } | null) => void;
  /** An item's box in the bar, and the box of its icon inside the item. The mark is placed from both. */
  place: (id: string, part: "item" | "icon", box: LayoutRectangle) => void;
}

export const BottomNavContext = createContext<BottomNavContextValue | null>(null);

export function useBottomNav(): BottomNavContextValue {
  const context = useContext(BottomNavContext);
  if (!context) throw new Error("Virtari BottomNav: BottomNavItem and BottomNavFab belong inside <BottomNav>.");
  return context;
}

export function matchesCurrent(href: string | undefined, currentPath: string | undefined, strategy: BottomNavMatchStrategy): boolean {
  if (!href || !currentPath) return false;
  return strategy === "startsWith" ? currentPath.startsWith(href) : currentPath === href;
}
