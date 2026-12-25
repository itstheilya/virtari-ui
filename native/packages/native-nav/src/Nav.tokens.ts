import type { ViewStyle } from "react-native";
import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";

export type NavOrientation = "vertical" | "horizontal";
export type NavSubmenuMode = "inline" | "popover";
/**
 * How an item shows a press and the current page. There is no hover on touch,
 * so what the web shows on hover appears under the finger.
 *
 * - `ghost`: tinted block. `filled`: the same, with a quiet block at rest. `pill`: fully round.
 * - `outline`: a ring. `lift`: a raised card. `none`: ink and weight only.
 * - `underline`, `reveal`, `dot`, `tab`: a mark under the label. Made for horizontal navigation.
 */
export type NavVariant = "ghost" | "filled" | "pill" | "underline" | "reveal" | "outline" | "lift" | "none" | "dot" | "tab";
export type NavSize = "sm" | "md" | "lg";

/* Every size pads by 12, and 12 + icon + 12 is the item height, so an icon stays put when a sidebar becomes a rail. */
export const NAV_SIZES: Record<NavSize, { height: ControlSize; text: TextSize; icon: number; gap: number }> = {
  sm: { height: "sm", text: "xs", icon: 16, gap: 8 },
  md: { height: "md", text: "sm", icon: 20, gap: 10 },
  lg: { height: "lg", text: "base", icon: 24, gap: 12 },
};
export const NAV_PADDING = 12;
export const NAV_INDENT = 20;
export const NAV_PANEL_WIDTH = 224;
export const NAV_MEGA_COLUMN = 144;
export const NAV_DOT = 8;

export interface NavPaint {
  background: string;
  ink: string;
  icon: string;
  border: string | null;
  shadow?: string;
  radius: number;
  mark: ViewStyle | null;
  /** The block is the primary color itself, so what lies on it needs another. */
  solid?: boolean;
}

/** `glass`: the mode has glass controls (`useGlassMode()`), so the block of the current page is filled with the primary color. */
export function navPaint(theme: Theme, variant: NavVariant, { current, pressed, disabled }: { current: boolean; pressed: boolean; disabled: boolean }, glass = false): NavPaint {
  const { color } = theme;
  const line = color.primarySolid;
  const plain: NavPaint = {
    background: pressed ? color.active : "transparent",
    ink: disabled ? color.textDisabled : current ? color.primaryText : color.text,
    icon: disabled ? color.iconDisabled : current ? color.primaryText : color.iconMuted,
    border: null,
    radius: variant === "pill" ? theme.radius.full : theme.radius.navItem,
    mark: null,
  };
  const block = current && !disabled ? glass ? { background: pressed ? color.primarySolidActive : color.primarySolid, ink: color.onPrimary, icon: color.onPrimary, solid: true } : { background: pressed ? color.primaryBgActive : color.primaryContainer, ink: color.onPrimaryContainer, icon: color.onPrimaryContainer } : null;
  switch (variant) {
    case "filled": return { ...plain, background: pressed ? color.active : color.hover, ...block };
    case "outline": return { ...plain, background: current ? color.primaryBg : "transparent", border: current ? line : pressed ? color.borderInteractive : "transparent" };
    case "lift": return current || pressed ? { ...plain, background: theme.surface.overlay.solid, border: color.borderMuted, shadow: theme.elevation.raised } : plain;
    case "underline": return { ...plain, radius: 0, mark: { start: 0, end: 0, height: 2, backgroundColor: line } };
    case "reveal": return { ...plain, radius: 0, mark: { start: NAV_PADDING, end: NAV_PADDING, height: 2, backgroundColor: line } };
    case "tab": return { ...plain, radius: 0, mark: { start: NAV_PADDING, end: NAV_PADDING, height: 4, backgroundColor: line, borderTopStartRadius: theme.radius.navItem, borderTopEndRadius: theme.radius.navItem } };
    case "dot": return { ...plain, mark: { start: "50%", marginStart: -3, bottom: 3, width: 6, height: 6, borderRadius: 3, backgroundColor: line } };
    case "none": return { ...plain, background: "transparent", ink: pressed && !disabled ? color.primaryText : plain.ink };
    default: return { ...plain, ...block };
  }
}
