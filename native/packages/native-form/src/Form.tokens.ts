import type { Theme } from "@virtari-packages/native-core";

export type FormItemOrientation = "vertical" | "horizontal";

export const formTokens = (theme: Theme) => ({
  itemGap: theme.spacing.labelGap,
  /** Between a label and its control when they share a row. */
  rowGap: theme.space[3],
  /** Between a label in its own column and the control beside it. */
  sideGap: theme.spacing.slotGap,
  /** A label beside a control is centred on a control of the default size. */
  sideLabelHeight: theme.size.md,
  description: { type: theme.type("xs", "normal", "snug"), color: theme.color.textMuted },
});
