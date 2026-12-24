import type { Theme } from "@virtari-packages/native-core";

export type DrawerDirection = "top" | "bottom" | "left" | "right";
export type DrawerSizeMode = "adaptive" | "full" | "fixed";
export type DrawerIndicatorPlacement = "inside" | "outside" | "progress" | "hidden";
export type DrawerHeaderVariant = "plain" | "bordered";

/** How far the panel reaches past its screen edge, so pulling it out never opens a gap. */
export const BLEED = 48;
/** Points it can be pulled past fully open. */
export const GIVE = 20;
/** Points it can be pushed down when it may not close. */
export const RESIST = 36;
export const HANDLE = { length: 40, thickness: 5, pad: 8 };
/** The panel never covers this much at the far edge, so there is something to tap. */
export const CLEAR = { block: 8, inline: 48 };
export const MAX_WIDTH = 640;
/** Footer buttons stack below this width. */
export const STACK_BELOW = 416;

export function drawerMetrics({ spacing, space }: Theme) {
  return { inline: spacing.surfacePaddingInline, block: space[4], gap: spacing.slotGap, footerGap: space[3] };
}

/** Width of a side drawer that names none: a third of the screen, 288 to 448. */
export const adaptiveWidth = (width: number) => Math.max(288, Math.min(width * 0.32, 448));
