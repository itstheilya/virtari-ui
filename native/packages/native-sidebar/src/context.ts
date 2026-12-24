import { createContext, useContext } from "react";
import type { SharedValue } from "react-native-reanimated";
import type { ViewRef } from "@virtari-packages/native-utils";

export type SidebarSide = "start" | "end";
/** `docked` is a column beside the page, `drawer` slides over it. */
export type SidebarPresentation = "docked" | "drawer";

export interface SidebarContextValue {
  presentation: SidebarPresentation;
  /** The docked column is a rail of icons. Always false in a drawer. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  collapsible: boolean;
  /** The drawer is out. Always false when docked. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Opens or closes the drawer, or collapses and expands the column. */
  toggle: () => void;
  side: SidebarSide;
}
export const SidebarContext = createContext<SidebarContextValue | null>(null);

/** State of the surrounding `SidebarProvider` or `Sidebar`. */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar() must be used inside <SidebarProvider> or <Sidebar>.");
  return context;
}
/** `null` where there is no sidebar. */
export const useSidebarOptional = () => useContext(SidebarContext);

export interface DrawerMotion {
  /** 0 off the screen, 1 out, a little over 1 while it is pulled. */
  position: SharedValue<number>;
  /** Only fades when motion is reduced. */
  alpha: SharedValue<number>;
  width: SharedValue<number>;
  /** 1 when it comes in from the physical left, -1 from the right. */
  from: 1 | -1;
  mounted: boolean;
  /** Mounts it for a finger that starts pulling. */
  grab: () => void;
  /** Comes to rest where the finger threw it. */
  release: (open: boolean, velocity: number) => void;
  setSide: (side: SidebarSide) => void;
  triggerRef: { current: ViewRef | null };
}
export const DrawerContext = createContext<DrawerMotion | null>(null);

/** Side padding of the slots. It shrinks with the column. */
export const InsetContext = createContext<SharedValue<number> | null>(null);
