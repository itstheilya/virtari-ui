import type { ViewStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";

export type LayoutGap = "xs" | "sm" | "md" | "lg" | "xl";
type Step = keyof Theme["space"];

export const STACK_GAP: Record<LayoutGap, Step> = { xs: 1, sm: 2, md: 4, lg: 6, xl: 8 };
export const CLUSTER_GAP: Record<LayoutGap, Step> = { xs: 1, sm: 2, md: 3, lg: 4, xl: 6 };
export const SECTION_GAP = { none: 0, xs: 2, sm: 4, md: 6, lg: 8, xl: 12, "2xl": 16 } as const satisfies Record<string, Step>;
export const CENTER_GUTTER = { none: 0, sm: 2, md: 4, lg: 6 } as const satisfies Record<string, Step>;
/** Reading widths in characters. */
export const CENTER_CHARACTERS = { sm: 40, md: 60, lg: 80, xl: 100 } as const;

export const SECTION_PADDING = {
  none: "sectionPaddingNone", xs: "sectionPaddingXs", sm: "sectionPaddingSm", md: "sectionPaddingMd",
  lg: "sectionPaddingLg", xl: "sectionPaddingXl", "2xl": "sectionPadding2xl", "3xl": "sectionPadding3xl",
} as const satisfies Record<string, keyof Theme["layout"]>;
export const GUTTER = {
  none: "sectionGutterNone", xs: "sectionGutterXs", sm: "sectionGutterSm", md: "sectionGutterMd", lg: "sectionGutterLg", xl: "sectionGutterXl",
} as const satisfies Record<string, keyof Theme["layout"]>;
export const ROW_GAP = {
  none: "rowGapNone", xs: "rowGapXs", sm: "rowGapSm", md: "rowGapMd", lg: "rowGapLg", xl: "rowGapXl", "2xl": "rowGap2xl",
} as const satisfies Record<string, keyof Theme["layout"]>;
const WIDTH = {
  xs: "containerWidthXs", sm: "containerWidthSm", md: "containerWidthMd", lg: "containerWidthLg", xl: "containerWidthXl", "2xl": "containerWidth2xl",
} as const satisfies Record<string, keyof Theme["layout"]>;
export type LayoutWidth = keyof typeof WIDTH | "prose" | "full";

/** The web measures reading width in `ch`. A digit is about 9 points wide at body size. */
export const characters = (theme: Theme, count: number) => Math.round(count * theme.fontSize.base * 0.5625);

export function contentWidth(theme: Theme, width: LayoutWidth): number | undefined {
  if (width === "full") return undefined;
  if (width === "prose") return characters(theme, 65);
  return theme.layout[WIDTH[width]];
}

export const ALIGN = {
  start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline",
} as const satisfies Record<string, ViewStyle["alignItems"]>;
export const JUSTIFY = {
  start: "flex-start", center: "center", end: "flex-end", between: "space-between", around: "space-around", evenly: "space-evenly",
} as const satisfies Record<string, ViewStyle["justifyContent"]>;
