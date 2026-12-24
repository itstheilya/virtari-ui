import type { Theme } from "@virtari-packages/native-core";

export type FormItemOrientation = "vertical" | "horizontal";

export const formTokens = (theme: Theme) => ({
  itemGap: theme.spacing.labelGap,
  /** Between a label and its control when they share a row. */
  rowGap: theme.space[3],
  description: { type: theme.type("xs", "normal", "snug"), color: theme.color.textMuted },
});
