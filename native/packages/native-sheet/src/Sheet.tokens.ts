import type { Theme } from "@virtari-packages/native-core";

/** `sheet` rises from the bottom edge, `popover` opens at its trigger, `panel` sits in the middle of the window. */
export type SheetMode = "sheet" | "popover" | "panel";
/** `auto` picks by the room the window has. `sheet` keeps the bottom sheet at any size. */
export type SheetPresentation = "auto" | "sheet";

export const sheetMetrics = (theme: Theme) => ({
  radius: theme.radius.drawer,
  panelRadius: theme.radius.dialog,
  popoverRadius: theme.radius.surface,
  gutter: theme.space[4],
  /** Rows sit further out than the title, so their text lines up with it and the highlight has room. */
  rowInset: theme.space[1.5],
  rowHeight: theme.size.lg,
  /** Widest a bottom sheet gets. */
  maxWidth: theme.layout.containerWidthSm,
  /** Width as a popover or a panel. */
  width: theme.layout.surfaceWidthSm,
  /** A popover follows a wider trigger up to here. */
  popoverMax: theme.layout.surfaceWidthMd,
  /** Share of the window a bottom sheet with a search field takes. It stays the same while results change. */
  tall: 0.82,
  /** Height of the same list as a popover or a panel. */
  tallHeight: theme.space[96] + theme.space[24],
  /** With less room than this beside its trigger, a popover becomes a panel. */
  popoverMin: theme.space[72],
  margin: theme.space[4],
  grabber: { width: 36, height: 5 },
  close: { icon: 20, stroke: 1.75 },
  /** Surface below the screen edge, so a pull upwards or a spring never shows a gap. */
  skirt: 48,
  /** Scale a popover or panel grows from. */
  enter: 0.96,
});
