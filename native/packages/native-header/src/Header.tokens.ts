import type { Theme } from "@virtari-packages/native-core";

export type HeaderBackground = "none" | "subtle" | "muted" | "emphasis";
export type HeaderGutter = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type HeaderWidth = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";
export type HeaderGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type HeaderHeight = "sm" | "md" | "lg" | "xl";

/** Least heights. A row grows with larger text. */
export const HEADER_HEIGHTS: Record<HeaderHeight, number> = { sm: 48, md: 56, lg: 64, xl: 80 };

export const headerGutter = ({ layout: l }: Theme, gutter: HeaderGutter) =>
  ({ none: l.sectionGutterNone, xs: l.sectionGutterXs, sm: l.sectionGutterSm, md: l.sectionGutterMd, lg: l.sectionGutterLg, xl: l.sectionGutterXl })[gutter];

export const headerWidth = ({ layout: l }: Theme, width: HeaderWidth) =>
  ({ xs: l.containerWidthXs, sm: l.containerWidthSm, md: l.containerWidthMd, lg: l.containerWidthLg, xl: l.containerWidthXl, "2xl": l.containerWidth2xl, full: undefined })[width];

export const headerGap = ({ space }: Theme, gap: HeaderGap) => ({ none: 0, xs: space[2], sm: space[3], md: space[4], lg: space[6], xl: space[8] })[gap];

export function headerFill({ color }: Theme, background: HeaderBackground): { fill?: string; ink?: string } {
  switch (background) {
    case "subtle": return { fill: color.bgSubtle };
    case "muted": return { fill: color.bgMuted };
    case "emphasis": return { fill: color.bgEmphasis, ink: color.onEmphasis };
    default: return {};
  }
}
