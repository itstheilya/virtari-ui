import type { Theme } from "../../lib/core";

export interface LabelState { disabled: boolean; invalid: boolean }

export const labelType = (theme: Theme) => theme.type("sm", "medium", "snug");

export function labelColor({ color }: Theme, { disabled, invalid }: LabelState): string {
  return disabled ? color.textDisabled : invalid ? color.dangerText : color.text;
}

/** The marker is step 11 ink, because the solid step does not read as text. */
export const requiredColor = ({ color }: Theme, disabled: boolean) => (disabled ? color.textDisabled : color.dangerText);
