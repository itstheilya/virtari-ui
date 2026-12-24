import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";

export type TagInputSize = "sm" | "md" | "lg";

export const TAG_INPUT_SIZES: Record<TagInputSize, { control: ControlSize; pad: number; gap: keyof Theme["space"]; text: TextSize; chipPad: keyof Theme["space"]; icon: number }> = {
  sm: { control: "sm", pad: 4, gap: 1, text: "xs", chipPad: 2.5, icon: 12 },
  md: { control: "md", pad: 5, gap: 1.5, text: "sm", chipPad: 3, icon: 14 },
  lg: { control: "lg", pad: 6, gap: 2, text: "base", chipPad: 3.5, icon: 16 },
};

/** Room the text entry asks for while typing, before it moves to its own line, and what it settles for at rest. */
export const TAG_FIELD_MIN = 112;
export const TAG_FIELD_REST = 24;
export const TAG_EXIT = 160;

/** Text someone edits with a finger is never under 16 points, as in `Input`. */
export const editSize = (theme: Theme, text: TextSize) => (theme.density === "touch" ? Math.max(16, theme.fontSize[text]) : theme.fontSize[text]);
