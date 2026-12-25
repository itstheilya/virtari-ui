import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";

export type ChoiceSize = "sm" | "md" | "lg";

/** The box follows its text, not the control height. Rows and hit areas make it finger sized. */
export const MARK_SIZES: Record<ChoiceSize, { box: number; icon: number; text: TextSize }> = {
  sm: { box: 14, icon: 10, text: "sm" },
  md: { box: 18, icon: 12, text: "sm" },
  lg: { box: 22, icon: 14, text: "base" },
};
export const MARK_BORDER = 2;
export const MARK_PRESS_SCALE = 0.86;
export const CARD_BORDER = 1.5;
/** How strongly the color of a chosen card is laid into its glass. */
export const CARD_DYE = 0.22;
export const CARD_ICON = { tile: 40, glyph: 20 };

/** Small boxes stay square enough not to be read as a radio. */
export const markRadius = (theme: Theme, box: number) => Math.min(theme.radius.checkbox, box / 4);

export const CHIP_SIZES: Record<ChoiceSize, { height: ControlSize; padding: keyof Theme["space"]; text: TextSize; icon: number }> = {
  sm: { height: "xs", padding: 3, text: "xs", icon: 12 },
  md: { height: "sm", padding: 3.5, text: "sm", icon: 14 },
  lg: { height: "md", padding: 4, text: "sm", icon: 14 },
};

export interface ChoicePaint { rest: string; edge: string; solid: string; solidActive: string; ink: string; wash: string; text: string }

export function choicePaint({ color }: Theme, error: boolean): ChoicePaint {
  return {
    rest: color.surface,
    edge: error ? color.dangerSolid : color.borderInteractive,
    solid: error ? color.dangerSolid : color.primarySolid,
    solidActive: error ? color.dangerSolidActive : color.primarySolidActive,
    ink: error ? color.onDanger : color.onPrimary,
    wash: error ? color.dangerBgSubtle : color.primaryBgSubtle,
    text: error ? color.dangerText : color.primaryText,
  };
}
