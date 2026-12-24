import type { ViewStyle } from "react-native";
import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";
import { fieldFrameStyle, type FieldFrameState } from "@virtari-packages/native-primitives";

export type SelectSize = Exclude<ControlSize, "3xl">;
export type SelectAppearance = "soft" | "outline" | "ghost" | "filled";
/** `auto` is a menu for short lists and a sheet with search for long ones. */
export type SelectPresentation = "auto" | "menu" | "sheet";

/** Longer than this, a list is a sheet. Eight rows fit above or below a field on a small phone. */
export const MENU_LIMIT = 8;

export const SELECT_SIZES: Record<SelectSize, { padding: keyof Theme["space"]; text: TextSize; icon: number; chip: number }> = {
  "2xs": { padding: 1.5, text: "xs", icon: 14, chip: 22 },
  xs: { padding: 2, text: "xs", icon: 14, chip: 24 },
  sm: { padding: 2.5, text: "sm", icon: 16, chip: 28 },
  md: { padding: 3, text: "base", icon: 18, chip: 32 },
  lg: { padding: 4, text: "base", icon: 20, chip: 32 },
  xl: { padding: 5, text: "lg", icon: 20, chip: 36 },
  "2xl": { padding: 6, text: "xl", icon: 22, chip: 40 },
};

export function selectFrame(theme: Theme, appearance: SelectAppearance, state: FieldFrameState & { pressed?: boolean }): ViewStyle {
  const base = fieldFrameStyle(theme, state);
  if (state.disabled || appearance === "soft") return base;
  const { neutral } = theme.palette;
  // Status and focus keep their colored edge in every appearance.
  const edge = state.status || state.focused ? null : appearance === "outline"
    ? { borderColor: state.pressed ? theme.surface.field.lineHover : theme.surface.field.line, borderBottomColor: state.pressed ? theme.surface.field.lineHover : theme.surface.field.line }
    : { borderColor: "transparent", borderBottomColor: "transparent" };
  const fill = appearance === "filled" ? (state.pressed ? neutral.a5 : neutral.a4) : state.pressed ? neutral.a3 : "transparent";
  return { ...base, backgroundColor: fill, boxShadow: undefined, ...edge };
}

export const sheetMetrics = (theme: Theme) => ({
  radius: theme.radius.drawer,
  gutter: theme.space[4],
  /** Rows sit further out than the title, so their text lines up with it and the highlight has room. */
  rowInset: theme.space[1.5],
  rowHeight: theme.size.lg,
  maxWidth: theme.layout.containerWidthSm,
  /** Share of the screen a sheet with a search field takes. It stays the same while results change. */
  tall: 0.82,
  grabber: { width: 36, height: 5 },
  /** Surface below the screen edge, so a pull upwards or a spring never shows a gap. */
  skirt: 48,
});
