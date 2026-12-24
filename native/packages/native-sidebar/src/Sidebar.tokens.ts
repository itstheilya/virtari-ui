import type { Theme } from "@virtari-packages/native-core";

export type SidebarSize = "sm" | "md" | "lg" | "xl";
export type SidebarBackground = "none" | "surface" | "subtle" | "muted";

export const sidebarWidth = ({ layout }: Theme, size: SidebarSize) =>
  ({ sm: layout.sidebarWidthSm, md: layout.sidebarWidthMd, lg: layout.sidebarWidthLg, xl: layout.sidebarWidthXl })[size];

export const sidebarFill = ({ color }: Theme, background: Exclude<SidebarBackground, "surface">) =>
  ({ none: "transparent", subtle: color.bgSubtle, muted: color.bgMuted })[background];

export const SIDEBAR = {
  /** Side padding of the full column and the drawer. */
  inset: 12,
  /** Part of the page a drawer leaves uncovered, to tap on. */
  peek: 56,
  /** Panel beyond the screen edge, so a pull or an overshoot never opens a gap there. */
  bleed: 32,
  /** How wide the strip on the inner edge is that a finger can drag. */
  grip: 14,
} as const;
