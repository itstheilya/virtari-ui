import { glassSelection, innerRadius, type ControlSize, type TextSize, type Theme } from "@virtari-packages/native-core";
import type { TravelBox } from "@virtari-packages/native-travel";

export type TabsVariant = "underline" | "line" | "pills" | "segmented" | "boxed" | "bordered" | "solid" | "soft" | "ghost";
export type TabsSize = ControlSize;
export type TabsOrientation = "horizontal" | "vertical";

export const TABS_SIZES: Record<TabsSize, { padding: keyof Theme["space"]; text: TextSize; gap: number; icon: number }> = {
  "2xs": { padding: 2, text: "xs", gap: 4, icon: 16 },
  xs: { padding: 2.5, text: "xs", gap: 4, icon: 16 },
  sm: { padding: 3, text: "sm", gap: 6, icon: 20 },
  md: { padding: 4, text: "sm", gap: 8, icon: 20 },
  lg: { padding: 5, text: "base", gap: 8, icon: 22 },
  xl: { padding: 6, text: "base", gap: 8, icon: 22 },
  "2xl": { padding: 7, text: "lg", gap: 10, icon: 24 },
  "3xl": { padding: 8, text: "xl", gap: 12, icon: 28 },
};

/** Thickness of the underline and of the top line. */
export const LINE = 2;
/** Points the line thickens while a finger holds it. A filled indicator grows by 4. */
export const LINE_LIFT = 2;
/** Space kept beside a tab that is scrolled into view, so the next one peeks in. */
export const SCROLL_PEEK = 24;
/** How far a new panel travels as it arrives. */
export const CONTENT_TRAVEL = 16;

/** `edge` is a line along one side, `fill` covers the tab, `box` is a browser tab open toward the panel. */
export type IndicatorShape = "edge" | "fill" | "box";

export interface TabsPaint {
  gap: number;
  /** Padding of the track. Only the segmented track has any. */
  inset: number;
  trackFill: string;
  trackRadius: number;
  /** Laid into the glass of the track. */
  trackDye?: string;
  /** The side a hairline runs along, in reading terms. */
  rule: "after" | "before" | null;
  triggerRadius: number;
  triggerBorder: string | null;
  ink: string;
  inkActive: string;
  /** A label the indicator is partly under, or has become a clear lens over: ink made for a solid fill would be lost there. */
  inkRaised: string;
  shape: IndicatorShape;
  /** Which side an `edge` or the open side of a `box` is on. */
  side: "after" | "before";
  indicatorFill: string;
  indicatorBorder: string | null;
  indicatorRadius: number;
  indicatorShadow: string | null;
  ruleColor: string;
}

/**
 * `glass`: the track is drawn as glass (`useControlGlass()`), which only the filled, segmented one is.
 * `glassMode`: the mode has glass controls (`useGlassMode()`), so a quiet selection on the bare page is made stronger.
 */
export function tabsPaint(theme: Theme, variant: TabsVariant, vertical: boolean, glass = false, glassMode = false): TabsPaint {
  const { color, radius, space } = theme;
  const base: TabsPaint = {
    gap: space[1], inset: 0, trackFill: "transparent", trackRadius: 0, rule: null,
    triggerRadius: radius.tabsTrigger, triggerBorder: null, ink: color.textMuted, inkActive: color.text, inkRaised: color.text,
    shape: "fill", side: "after", indicatorFill: color.primarySolid, indicatorBorder: null,
    indicatorRadius: radius.tabsTrigger, indicatorShadow: null, ruleColor: color.borderMuted,
  };
  switch (variant) {
    case "underline":
      return { ...base, gap: vertical ? 0 : space[4], rule: "after", triggerRadius: 0, shape: "edge", side: "after", indicatorRadius: LINE / 2 };
    case "line":
      return { ...base, gap: vertical ? 0 : space[4], rule: "before", triggerRadius: 0, shape: "edge", side: "before", indicatorRadius: LINE / 2 };
    case "pills":
      return { ...base, triggerRadius: radius.badge, indicatorRadius: radius.badge, inkActive: color.onPrimary };
    case "segmented": {
      // A column of short rows would curve under its first and last label as a capsule, so its corner stops at 24.
      // A track of glass is a capsule, and its selection a raised, nearly opaque pill lighter than it.
      const track = vertical ? Math.min(radius.segmented, radius[7]) : glass ? radius.full : radius.segmented;
      const tile = innerRadius(track, space[1]);
      if (glass) {
        const selection = glassSelection(theme);
        return {
          ...base, gap: 0, inset: space[1], trackRadius: track, trackDye: selection.track, triggerRadius: tile, ink: selection.quietInk,
          inkActive: selection.ink, inkRaised: selection.ink, indicatorFill: selection.fill, indicatorShadow: selection.shadow, indicatorRadius: tile,
        };
      }
      return {
        ...base, gap: 0, inset: space[1], trackFill: color.bgMuted, trackRadius: track, triggerRadius: tile,
        // On a dark track the tile is the lighter of the two, as a raised thing is.
        indicatorFill: theme.isDark ? theme.palette.neutral[6] : color.surface, indicatorRadius: tile,
        // Tone alone is 1.1:1 against the track, so the tile also casts a shadow and carries a line.
        indicatorShadow: theme.shadow.sm, indicatorBorder: color.border,
      };
    }
    case "boxed":
      return {
        ...base, gap: 0, rule: "after", triggerRadius: radius.tabsBoxed, shape: "box", side: "after",
        indicatorFill: color.surface, indicatorBorder: color.border, indicatorRadius: radius.tabsBoxed, ruleColor: color.border,
      };
    case "bordered":
      return { ...base, triggerBorder: color.border, inkActive: color.onPrimary };
    case "solid":
      return { ...base, inkActive: color.onPrimary };
    case "soft":
      if (glassMode) return { ...base, indicatorFill: color.primaryContainer, inkActive: color.onPrimaryContainer, inkRaised: color.primaryText };
      return { ...base, indicatorFill: color.primaryBg, inkActive: color.primaryText, inkRaised: color.primaryText };
    case "ghost":
      return { ...base, indicatorFill: glassMode ? theme.palette.neutral.a4 : color.bgMuted };
  }
}

/** Where the indicator rests on a tab. Boxes are measured from the physical left. */
export function indicatorBox(paint: TabsPaint, vertical: boolean, rtl: boolean): (item: TravelBox) => TravelBox {
  if (paint.shape !== "edge") return (item) => item;
  const far = paint.side === "after";
  if (!vertical) return (item) => ({ x: item.x, w: item.w, h: LINE, y: far ? item.y + item.h - LINE : item.y });
  // In a column the line sits toward the panel, which is the end side for an underline.
  const right = far !== rtl;
  return (item) => ({ y: item.y, h: item.h, w: LINE, x: right ? item.x + item.w - LINE : item.x });
}
