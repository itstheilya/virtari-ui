import { CONTROL_ICON, innerRadius, type Theme } from "@virtari-packages/native-core";

/** Hold the trigger this long, in milliseconds, and the menu opens under the finger. */
export const HOLD = 180;
/** Rest a held finger on a submenu this long and it opens. */
export const DWELL = 380;
export const MENU_EXIT = 120;
/** Scale it grows from, along and across. It leaves with much less travel than it arrives. */
export const MENU_ENTER = { across: 0.8, along: 0.45 };
export const FIELD_MENU_ENTER = { across: 0.92, along: 0.45 };
export const MENU_LEAVE = { across: 0.96, along: 0.92 };

export const menuMetrics = (theme: Theme) => {
  const inset = theme.space[1.5];
  return {
    inset,
    radius: theme.radius.surface,
    rowRadius: innerRadius(theme.radius.surface, inset),
    minWidth: theme.space[52],
    maxWidth: theme.layout.surfaceWidthXs,
    rowHeight: theme.size.md,
    rowPadding: theme.space[3],
    icon: CONTROL_ICON.base,
    gap: theme.space[2.5],
  };
};
