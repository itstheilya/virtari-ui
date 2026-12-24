import type { ControlSize, Intent, TextSize, Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type TableSize = "sm" | "md" | "lg";
export type TableDensity = "compact" | "normal" | "comfortable";
export type TableColor = Intent | "neutral";

interface SizeTokens { row: ControlSize; text: TextSize; head: number; icon: number; x: keyof Theme["space"]; y: keyof Theme["space"] }
const SIZES: Record<TableSize, SizeTokens> = {
  sm: { row: "xs", text: "xs", head: 11, icon: 14, x: 3, y: 1.5 },
  md: { row: "md", text: "sm", head: 12, icon: 14, x: 4, y: 2.5 },
  lg: { row: "xl", text: "base", head: 14, icon: 16, x: 5, y: 3 },
};
const DENSITIES: Record<Exclude<TableDensity, "normal">, Pick<SizeTokens, "row" | "x" | "y">> = {
  compact: { row: "2xs", x: 2.5, y: 1 },
  comfortable: { row: "2xl", x: 6, y: 4 },
};

export interface TableMetrics { minHeight: number; paddingHorizontal: number; paddingVertical: number; text: TextSize; head: number; icon: number }

export function tableMetrics(theme: Theme, size: TableSize, density: TableDensity): TableMetrics {
  const own = SIZES[size];
  const { row, x, y } = density === "normal" ? own : DENSITIES[density];
  return { minHeight: theme.size[row], paddingHorizontal: theme.space[x], paddingVertical: theme.space[y], text: own.text, head: own.head, icon: own.icon };
}

/** Row tints are see-through, so they sit on a card, the canvas or glass alike. */
export function tableColors({ color, palette }: Theme) {
  const ink = palette.neutral;
  return {
    head: ink.a3,
    stripe: ink.a2,
    pressed: ink.a4,
    divider: withAlpha(color.borderMuted, 0.8),
    edge: color.border,
  };
}

export function tableAccent({ color, palette }: Theme, name: TableColor) {
  return name === "neutral"
    ? { solid: color.text, selected: palette.neutral.a4 }
    : { solid: color[`${name}Solid`], selected: color[`${name}Bg`] };
}

/** Width of the stripe that marks a selected row, so the state is not color alone. */
export const SELECTED_STRIPE = 3;
/** Columns of `layout="fixed"` do not get narrower than this. They scroll sideways instead. */
export const MIN_COLUMN = 72;
/** A measured column stops growing here, and its text is cut or wraps. */
export const MAX_COLUMN = 320;
