import { glassSelection, innerRadius, type Intent, type TextSize, type Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type BottomNavVariant = "material" | "ios" | "floating" | "underline";
export type BottomNavSize = "sm" | "md" | "lg";
export type BottomNavFabColor = Extract<Intent, "primary" | "accent" | "success">;

export const BOTTOM_NAV_SIZES: Record<BottomNavSize, { height: "xl" | "2xl" | "3xl"; icon: number; text: TextSize }> = {
  sm: { height: "xl", icon: 20, text: "xs" },
  md: { height: "2xl", icon: 24, text: "xs" },
  lg: { height: "3xl", icon: 26, text: "sm" },
};

/** The material pill reaches this far past the icon on each side, and this far above and below. */
export const PILL_REACH = { x: 16, y: 4 };
/** The underline: share of the item it spans, and its thickness. */
export const UNDERLINE = { span: 0.48, thickness: 3 };
export const FAB = { size: 56, icon: 24, lift: 22 };
export const BADGE = { size: 16, dot: 8, ring: 2, text: 10 };
/** Width of the side rail, safe area apart. */
export const RAIL_WIDTH = 80;
/** Space between a floating bar and the screen edges. */
export const FLOAT_MARGIN = { side: 24, bottom: 12 };

/**
 * The mark as a lens: the pill reaches `over` points past its item, a mark on its way has landed within `near` points,
 * and it stays up `hang` milliseconds at the least.
 */
export const LENS = { over: 4, near: 8, hang: 220 };

/** How the selected item is marked. `none` leaves it to color and weight. */
export type BottomNavMark = "pill" | "capsule" | "underline" | "none";

/** A rail holds several rows, so its corner stops here. */
export const RAIL_RADIUS = 24;

/** `cap`: the roundest the bar may be where it stands. `glassy`: the mode has a lens, so the pill and the capsule rest as a raised, nearly opaque pill, lighter than the bar. */
export function bottomNavPaint(theme: Theme, variant: BottomNavVariant, glassy = false, cap = Number.POSITIVE_INFINITY) {
  const mark: BottomNavMark = variant === "material" ? "pill" : variant === "floating" ? "capsule" : variant === "underline" ? "underline" : "none";
  const barRadius = variant === "floating" ? Math.min(theme.radius.bottomNav, cap) : 0;
  const inset = theme.space[2];
  const selection = glassy ? glassSelection(theme) : null;
  const raised = mark === "underline" || mark === "none" ? null : selection;
  return {
    mark,
    /** The mark takes its whole item. */
    wide: raised !== null,
    /** Laid over the bar of glass, so the mark stands out from it. */
    wash: raised?.track,
    markShadow: raised?.shadow,
    barRadius,
    inset,
    itemRadius: variant === "floating" ? innerRadius(barRadius, theme.space[1]) : theme.radius.navItem,
    ink: selection?.quietInk ?? theme.color.textMuted,
    inkActive: selection?.accentInk ?? theme.color.primaryText,
    // Translucent, so the same mark sits on a solid bar and on glass.
    markFill: mark === "underline" ? theme.color.primarySolid
      : raised ? raised.fill
      : mark === "capsule" ? withAlpha(theme.color.text, theme.stateOpacity.hover)
      : withAlpha(theme.color.primarySolid, theme.stateOpacity.pressed),
    markRadius: glassy && mark === "pill" ? theme.radius.full : mark === "capsule" ? innerRadius(barRadius, theme.space[1]) : theme.radius.full,
  };
}
export type BottomNavPaint = ReturnType<typeof bottomNavPaint>;

export function fabPaint(theme: Theme, color: BottomNavFabColor, pressed: boolean) {
  const name = `${color[0]!.toUpperCase()}${color.slice(1)}` as "Primary";
  return { fill: pressed ? theme.color[`${color}SolidActive`] : theme.color[`${color}Solid`], ink: theme.color[`on${name}`] };
}
