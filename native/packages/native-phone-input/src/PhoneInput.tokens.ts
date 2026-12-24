import type { TextSize, Theme } from "@virtari-packages/native-core";

export type PhoneInputSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export const PHONE_INPUT_SIZES: Record<PhoneInputSize, { padding: keyof Theme["space"]; text: TextSize; flag: number; chevron: number }> = {
  "2xs": { padding: 1.5, text: "xs", flag: 14, chevron: 12 },
  xs: { padding: 2, text: "xs", flag: 14, chevron: 12 },
  sm: { padding: 2.5, text: "sm", flag: 16, chevron: 14 },
  md: { padding: 3, text: "sm", flag: 18, chevron: 14 },
  lg: { padding: 3.5, text: "base", flag: 20, chevron: 16 },
  xl: { padding: 4, text: "lg", flag: 22, chevron: 18 },
  "2xl": { padding: 5, text: "xl", flag: 24, chevron: 20 },
};

/** The picker sheet. `spill` is drawn below the screen edge, so a spring or an upward pull never shows a gap. */
export const SHEET = { height: 0.86, spill: 48, pull: 24, closeAt: 0.25, flick: 900, exit: 220, grabber: { width: 36, height: 5 }, flag: 22 };

/** Text someone edits with a finger is never under 16 points, as in `Input`. */
export const editSize = (theme: Theme, text: TextSize) => (theme.density === "touch" ? Math.max(16, theme.fontSize[text]) : theme.fontSize[text]);
