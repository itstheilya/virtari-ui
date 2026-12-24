import type { Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type FlagSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number;

/** Widths. The height follows at 4:3. */
export const FLAG_SIZES: Record<Exclude<FlagSize, number>, number> = { "2xs": 14, xs: 16, sm: 18, md: 20, lg: 24, xl: 30, "2xl": 40 };

/** Emoji flags wave and have a margin. At this share of the width their solid middle covers a 4:3 box on iOS and Android. */
export const EMOJI_SCALE = 1.25;

export const flagOutline = (theme: Theme) => withAlpha(theme.color.text, 0.12);
/** A flag is a picture, so its corner stays a small detail in every radius mode. */
export const flagRadius = (theme: Theme) => Math.min(theme.radius.xs, theme.radius[2]);
