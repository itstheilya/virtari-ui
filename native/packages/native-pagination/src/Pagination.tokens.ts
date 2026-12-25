import type { TextSize, Theme } from "@virtari-packages/native-core";

export type PaginationSize = "sm" | "md" | "lg";

export const PAGINATION_SIZES: Record<PaginationSize, { text: TextSize; icon: number }> = {
  sm: { text: "sm", icon: 16 },
  md: { text: "sm", icon: 18 },
  lg: { text: "base", icon: 20 },
};

/** A page number is as wide as the control is high, and may narrow to `min` so seven fit on a phone. */
export const PAGE_CELL = { share: 1, min: 28 };

/** `glass`: the mode has glass controls (`useGlassMode()`), so the current page is filled with the primary color. */
export function paginationPaint(theme: Theme, glass = false) {
  return {
    ink: theme.color.text,
    inkActive: glass ? theme.color.onPrimary : theme.color.primaryText,
    /** The current page while its fill is on its way or is a clear lens. It reads on the page and on the fill. */
    inkRaised: theme.color.text,
    inkMuted: theme.color.textMuted,
    activeFill: glass ? theme.color.primarySolid : theme.color.primaryBg,
    pressedFill: theme.color.surfaceHover,
    radius: theme.radius.paginationButton,
    gap: theme.space[2],
    pageGap: theme.space[0.5],
  };
}
