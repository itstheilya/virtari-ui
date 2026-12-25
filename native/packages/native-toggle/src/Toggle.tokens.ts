import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = Exclude<ControlSize, "3xl">;

export const TOGGLE_SIZES: Record<ToggleSize, { padding: keyof Theme["space"]; text: TextSize; gap: number; icon: number }> = {
  "2xs": { padding: 2, text: "xs", gap: 4, icon: 14 },
  xs: { padding: 2, text: "xs", gap: 4, icon: 14 },
  sm: { padding: 2.5, text: "sm", gap: 8, icon: 16 },
  md: { padding: 3, text: "sm", gap: 8, icon: 20 },
  lg: { padding: 4, text: "base", gap: 8, icon: 20 },
  xl: { padding: 5, text: "lg", gap: 8, icon: 20 },
  "2xl": { padding: 6, text: "xl", gap: 12, icon: 24 },
};

/** On is a tint and an edge at 3:1, because the tint alone is too faint to tell the state. */
export function togglePaint({ color }: Theme, variant: ToggleVariant, on: boolean, pressed: boolean) {
  if (on) return { background: pressed ? color.primaryBgActive : color.primaryBg, border: color.borderPrimaryStrong, ink: color.primaryText };
  return { background: pressed ? color.bgMuted : "transparent", border: variant === "outline" ? color.borderInteractive : "transparent", ink: pressed ? color.text : color.textMuted };
}

/** In a mode with glass controls: clear glass with the text color for a label while off, filled with the primary color while on. */
export function toggleGlass({ color }: Theme, on: boolean, pressed: boolean) {
  if (on) return { background: pressed ? color.primarySolidActive : color.primarySolid, border: "transparent", ink: color.onPrimary };
  return { background: "transparent", border: "transparent", ink: color.text };
}
