import type { TextSize, Theme } from "@virtari-packages/native-core";

export type NumberInputSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
/** `inline` puts minus before and plus after the number. `end` puts both after it. */
export type NumberInputStepper = "inline" | "end";

export const NUMBER_INPUT_SIZES: Record<NumberInputSize, { padding: keyof Theme["space"]; text: TextSize; icon: number }> = {
  "2xs": { padding: 1.5, text: "xs", icon: 14 },
  xs: { padding: 2, text: "xs", icon: 14 },
  sm: { padding: 2.5, text: "sm", icon: 16 },
  md: { padding: 3, text: "sm", icon: 18 },
  lg: { padding: 4, text: "base", icon: 20 },
  xl: { padding: 5, text: "lg", icon: 22 },
  "2xl": { padding: 6, text: "xl", icon: 24 },
};

/** Holding a button: wait, then repeat, then repeat faster. Milliseconds. */
export const HOLD = { wait: 400, slow: 110, fast: 50, slowSteps: 10 };
/** Points of sideways drag for one step, and how far the number itself may lean. */
export const SCRUB = { pointsPerStep: 10, lean: 14, slop: 8 };
/** Steps closer together than this are written without the roll. */
export const ROLL = { minGap: 150, length: 480, stagger: 40, travel: 0.52, scale: 0.7 };

/** Text someone edits with a finger is never under 16 points, as in `Input`. */
export const editSize = (theme: Theme, text: TextSize) => (theme.density === "touch" ? Math.max(16, theme.fontSize[text]) : theme.fontSize[text]);
