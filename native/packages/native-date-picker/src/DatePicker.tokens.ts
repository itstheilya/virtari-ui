import type { ViewStyle } from "react-native";
import type { TextSize, Theme } from "@virtari-packages/native-core";
import { fieldFrameStyle, type FieldFrameState } from "@virtari-packages/native-primitives";

export type DatePickerSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type DatePickerAppearance = "soft" | "outline" | "ghost" | "filled";

/** Day cells are drawn this big. The pressable area is the whole column, which is wider on a phone. */
export const CALENDAR_SIZES: Record<DatePickerSize, { cell: number; text: TextSize; heading: TextSize; nav: number }> = {
  "2xs": { cell: 28, text: "xs", heading: "sm", nav: 16 },
  xs: { cell: 32, text: "xs", heading: "sm", nav: 16 },
  sm: { cell: 36, text: "sm", heading: "base", nav: 18 },
  md: { cell: 40, text: "base", heading: "base", nav: 20 },
  lg: { cell: 44, text: "base", heading: "lg", nav: 20 },
  xl: { cell: 48, text: "lg", heading: "lg", nav: 22 },
  "2xl": { cell: 52, text: "lg", heading: "xl", nav: 24 },
};

export const FIELD_SIZES: Record<DatePickerSize, { text: TextSize; icon: number }> = {
  "2xs": { text: "xs", icon: 14 },
  xs: { text: "xs", icon: 14 },
  sm: { text: "sm", icon: 16 },
  md: { text: "base", icon: 20 },
  lg: { text: "base", icon: 20 },
  xl: { text: "lg", icon: 22 },
  "2xl": { text: "lg", icon: 22 },
};

export const CALENDAR = {
  rows: 6,
  rowGap: 2,
  todayRing: 1.5,
  /** Columns stop growing here, so a calendar on a tablet does not turn into a table. */
  maxColumn: 56,
  /** How long a finger rests on a day before a drag paints a range. */
  holdToDrag: 220,
  /** Share of the width a month must travel to turn the page without a flick. */
  turnAt: 0.3,
  flick: 450,
} as const;

export const WHEEL = {
  item: 40,
  rows: 5,
  /** Seconds of travel a flick is worth. */
  glide: 0.22,
  flick: 400,
  maxScale: 1.6,
} as const;

export interface CalendarPaint { solid: string; onSolid: string; band: string; today: string; ring: string }
export function calendarPaint({ color }: Theme, invalid: boolean): CalendarPaint {
  return invalid
    ? { solid: color.dangerSolid, onSolid: color.onDanger, band: color.dangerBg, today: color.dangerSolid, ring: color.ringError }
    : { solid: color.primarySolid, onSolid: color.onPrimary, band: color.primaryBg, today: color.primarySolid, ring: color.ring };
}

/** A ghost field has no body, so it is not glass either. */
export const dateFieldGlass = (glass: boolean, appearance: DatePickerAppearance) => glass && appearance !== "ghost";

/** The four field looks of the web, on top of the frame every control shares. */
export function dateFieldFrame(theme: Theme, appearance: DatePickerAppearance, state: FieldFrameState): ViewStyle {
  const base = fieldFrameStyle(theme, state);
  if (appearance === "soft" || (state.glass && !state.disabled)) return base;
  const edge = base.borderBottomColor;
  const marked = state.focused || !!state.status;
  switch (appearance) {
    case "outline": return { ...base, backgroundColor: state.disabled ? base.backgroundColor : "transparent", borderColor: edge };
    case "ghost": return { ...base, backgroundColor: "transparent", borderColor: marked ? edge : "transparent", borderBottomColor: marked ? edge : "transparent", boxShadow: undefined };
    case "filled": return { ...base, backgroundColor: state.disabled ? base.backgroundColor : theme.color.bgMuted, borderColor: marked ? edge : "transparent", borderBottomColor: marked ? edge : "transparent" };
  }
}

export const PRESET_RADIO = { size: 20, dot: 8, line: 1.5 } as const;
