import { createContext, useContext, type ReactNode } from "react";
import type { AnchorAlign, AnchorSide } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import type { NavOrientation, NavSize, NavSubmenuMode, NavVariant } from "./Nav.tokens";

export type NavPlacement = AnchorSide | `${AnchorSide}-${AnchorAlign}`;

export interface NavContextValue {
  orientation: NavOrientation;
  submenuMode: NavSubmenuMode;
  variant: NavVariant;
  size: NavSize;
  currentPath?: string;
  matchStrategy: "exact" | "startsWith";
  /** Icons only. */
  collapsed: boolean;
  tree: boolean;
  /** Corner of an item in a floating panel: the panel's corner less its padding. */
  itemRadius?: number;
  onNavigate?: (href: string) => void;
}
export const NavContext = createContext<NavContextValue>({
  orientation: "vertical", submenuMode: "inline", variant: "ghost", size: "md", matchStrategy: "exact", collapsed: false, tree: false,
});
export const useNavContext = () => useContext(NavContext);

export interface NavHostContextValue {
  /** Default for `Nav`'s `collapsed`. The host owns the width, so items stay as wide as it is. */
  collapsed?: boolean;
  /** Runs after a link was followed, to close a drawer. */
  onFollow?: () => void;
}
/** What the container of a `Nav`, such as `Sidebar`, tells it. */
export const NavHostContext = createContext<NavHostContextValue | null>(null);

/** How many submenus an item sits in. */
export const NavLevelContext = createContext(0);

export interface NavSubmenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: NavSubmenuMode;
  /** The mode before a rail turned it into a popover. */
  baseMode: NavSubmenuMode;
  placement?: NavPlacement;
  heading?: ReactNode;
  triggerRef: { current: ViewRef | null };
}
export const NavSubmenuContext = createContext<NavSubmenuContextValue | null>(null);

/** Closes the popovers a link sits in. */
export const NavCloserContext = createContext<(() => void) | null>(null);

const clean = (path: string) => path.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1");

/** Whether an item's `href` is where the app is. */
export function isActivePath(href: string | undefined, currentPath: string | undefined, strategy: "exact" | "startsWith" = "exact"): boolean {
  if (!href || !currentPath) return false;
  const target = clean(href), here = clean(currentPath);
  if (target === here) return true;
  return strategy === "startsWith" && target !== "/" && here.startsWith(`${target}/`);
}
