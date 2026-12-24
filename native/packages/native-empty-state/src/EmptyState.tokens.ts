import type { Theme } from "@virtari-packages/native-core";
import type { HeadingSize, TextSize } from "@virtari-packages/native-text";

export type EmptyStateSize = "sm" | "md" | "lg";
export type EmptyStateOrientation = "vertical" | "horizontal";

type Step = keyof Theme["space"];
export const EMPTY_STATE_SIZES: Record<EmptyStateSize, { gap: Step; words: Step; padding: Step; maxWidth: number; icon: number; title: HeadingSize; description: TextSize }> = {
  sm: { gap: 3, words: 1, padding: 5, maxWidth: 320, icon: 32, title: "2", description: "1" },
  md: { gap: 4, words: 1.5, padding: 6, maxWidth: 448, icon: 48, title: "3", description: "2" },
  lg: { gap: 6, words: 2, padding: 8, maxWidth: 576, icon: 64, title: "4", description: "3" },
};

/** The parts follow one another in, once. */
export const ENTRANCE = { stagger: 40, rise: 8, riseTime: 400, fadeTime: 240, iconScale: 0.8 };
