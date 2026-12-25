import type { Theme } from "@virtari-packages/native-core";
import type { ButtonSize } from "@virtari-packages/native-button";

export const GROUP_GAPS: Record<ButtonSize, keyof Theme["space"]> = { "2xs": 1, xs: 1, sm: 1.5, md: 2, lg: 2, xl: 2, "2xl": 2.5, "3xl": 3 };
/** Joined filled buttons have no border to share, so a hairline of the background parts them. */
export const SEAM = 1;
export const GROUP_PRESS_SCALE = 0.98;

/** Width of an average letter, as a share of its font size, for judging whether labels fit before they are drawn. Wide scripts count as one. */
export const LETTER = 0.56;
export const WIDE_SCRIPT_FROM = 0x2e80;
