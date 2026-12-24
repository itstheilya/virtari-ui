import type { Intent, TextSize, Theme } from "@virtari-packages/native-core";

export type ProgressColor = Intent | "contrast";
export type ProgressVariant = "solid" | "striped" | "gradient";
export type ProgressSize = "xs" | "sm" | "md" | "lg" | "xl";
export type ProgressShape = "linear" | "circular";
export type ProgressAnimation = "pulse" | "glow";

export const BAR_HEIGHTS: Record<ProgressSize, number> = { xs: 4, sm: 6, md: 8, lg: 12, xl: 16 };
/** `text` is null where a percentage does not fit inside the ring. */
export const RINGS: Record<ProgressSize, { side: number; stroke: number; text: TextSize | null }> = {
  xs: { side: 24, stroke: 3, text: null },
  sm: { side: 32, stroke: 4, text: null },
  md: { side: 56, stroke: 5, text: "xs" },
  lg: { side: 80, stroke: 7, text: "base" },
  xl: { side: 120, stroke: 10, text: "2xl" },
};

export const STRIPE = 20;
export const TIMES = { value: 460, stripes: 1600, travel: 1760, pulse: 2000, turn: 1100, breath: 2400 };
/** Length of the travelling bar, as a part of the track. */
export const TRAVELLER = 0.4;
/** Length of the turning arc, as a part of the ring. */
export const ARC = 0.25;

const PRESETS = ["primary", "success", "warning", "danger", "info", "accent", "contrast"];

export function progressPaint({ color }: Theme, name: ProgressColor | (string & {})): { fill: string; end: string; track: string } {
  const track = color.surfaceContainerHigh;
  if (!PRESETS.includes(name)) return { fill: name, end: name, track };
  if (name === "contrast") return { fill: color.text, end: color.textMuted, track };
  const intent = name as Intent;
  return { fill: color[`${intent}Solid`], end: color[`${intent}SolidHover`], track };
}
