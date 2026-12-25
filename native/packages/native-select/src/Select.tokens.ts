import type { ViewStyle } from "react-native";
import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";
import { fieldFrameStyle, type FieldFrameState } from "@virtari-packages/native-primitives";

export { sheetMetrics } from "@virtari-packages/native-sheet";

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
  // On glass every appearance but ghost is the same clear glass with its edge.
  if (state.disabled || appearance === "soft" || state.glass) return base;
  const { neutral } = theme.palette;
  // Status and focus keep their colored edge in every appearance.
  const edge = state.status || state.focused ? null : appearance === "outline"
    ? { borderColor: state.pressed ? theme.surface.field.lineHover : theme.surface.field.line, borderBottomColor: state.pressed ? theme.surface.field.lineHover : theme.surface.field.line }
    : { borderColor: "transparent", borderBottomColor: "transparent" };
  const fill = appearance === "filled" ? (state.pressed ? neutral.a5 : neutral.a4) : state.pressed ? neutral.a3 : "transparent";
  return { ...base, backgroundColor: fill, boxShadow: undefined, ...edge };
}
