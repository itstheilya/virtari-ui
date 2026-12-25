import type { Theme } from "@virtari-packages/native-core";

export type FieldMetaLayout = "stacked" | "inline";
export type FieldMetaAlign = "start" | "end";

/** Where the label sits. `auto` puts it beside the control once the field itself is wide enough. */
export type FieldLabelPlacement = "top" | "side" | "auto";

/** Own widths, in points, at which a field and a grid of fields change shape. */
export const FIELD_LAYOUT = {
  /** A field this wide has room for its label beside the control. */
  side: 480,
  /** Share of the field the label takes beside the control, and the most it takes. */
  label: "32%", labelMax: 240,
  /** Narrowest column of a `FieldGrid`. */
  column: 240,
} as const;

export interface GroupState { invalid: boolean; disabled: boolean }

export const fieldsetTokens = (theme: Theme, { invalid, disabled }: GroupState) => ({
  padding: theme.space[5],
  gap: theme.space[4],
  radius: theme.radius.card,
  border: disabled ? theme.color.borderDisabled : invalid ? theme.color.borderDangerStrong : theme.color.border,
  legend: {
    type: theme.type("sm", "semibold", "snug"),
    color: disabled ? theme.color.textDisabled : invalid ? theme.color.dangerText : theme.color.text,
    marker: disabled ? theme.color.textDisabled : theme.color.dangerText,
  },
  description: {
    type: theme.type("xs", "normal", "snug"),
    color: disabled ? theme.color.textDisabled : theme.color.textMuted,
    /* Pulls the description up to its legend, inside the fieldset's wider gap. */
    lift: theme.space[1] - theme.space[4],
  },
});

export const fieldTokens = (theme: Theme) => ({
  labelGap: theme.spacing.labelGap,
  /** Between a label and the control beside it, and between the columns and rows of a grid. */
  sideGap: theme.spacing.slotGap,
  /** A label beside a control is centred on a control of the default size. */
  sideLabelHeight: theme.size.md,
  metaGap: theme.spacing.labelGap,
  metaRowGap: theme.space[1],
  metaSlotGap: theme.space[2],
  meta: theme.type("xs", "normal", "snug"),
  description: theme.color.textMuted,
  error: theme.color.dangerText,
  counter: theme.color.textSubtle,
  errorIcon: 16,
  errorIconGap: theme.space[1],
});

/** A failed check: two short swings and back, once. The web uses the same keyframes. */
export const SHAKE = { offsets: [-2, 2, -2, 2, 0], duration: 200 } as const;
/** Long enough for a form to drop errors that no longer apply before a repeated submit is judged. */
export const RECHECK_MS = 60;
