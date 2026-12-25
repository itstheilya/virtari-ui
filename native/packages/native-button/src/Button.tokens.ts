import type { ControlSize, Intent, TextSize, Theme } from "@virtari-packages/native-core";
import { glassInk, withAlpha } from "@virtari-packages/native-utils";

export type ButtonColor = Intent | "contrast";
export type ButtonVariant = "solid" | "outline" | "ghost" | "soft" | "link";
export type ButtonSize = ControlSize;

export const BUTTON_SIZES: Record<ButtonSize, { padding: keyof Theme["space"]; text: TextSize; gap: number; icon: number }> = {
  "2xs": { padding: 2, text: "xs", gap: 4, icon: 14 },
  xs: { padding: 2.5, text: "xs", gap: 4, icon: 14 },
  sm: { padding: 3, text: "sm", gap: 8, icon: 16 },
  md: { padding: 4, text: "sm", gap: 8, icon: 20 },
  lg: { padding: 5, text: "base", gap: 8, icon: 20 },
  xl: { padding: 6, text: "base", gap: 8, icon: 20 },
  "2xl": { padding: 7, text: "lg", gap: 12, icon: 22 },
  "3xl": { padding: 8, text: "xl", gap: 12, icon: 24 },
};

interface Palette { solid: string; solidActive: string; onSolid: string; tint: string; tintActive: string; text: string; border: string }

function palette({ color, palette: steps }: Theme, name: ButtonColor): Palette {
  if (name === "contrast") {
    return { solid: color.bgInverse, solidActive: steps.neutral[11], onSolid: color.textInverse, tint: color.neutralBg, tintActive: steps.neutral[5], text: color.text, border: color.bgInverse };
  }
  return {
    solid: color[`${name}Solid`],
    solidActive: color[`${name}SolidActive`],
    onSolid: color[`on${name[0]!.toUpperCase()}${name.slice(1)}` as "onPrimary"],
    tint: color[`${name}Bg`],
    tintActive: color[`${name}BgActive`],
    text: color[`${name}Text`],
    border: name === "warning" ? color.borderWarningStrong : color[`${name}Solid`],
  };
}

export interface ButtonPaint { background: string; border: string; ink: string }

/** Colors for a resting or pressed button. */
export function buttonPaint(theme: Theme, name: ButtonColor, variant: ButtonVariant, pressed: boolean): ButtonPaint {
  const p = palette(theme, name);
  switch (variant) {
    case "solid": return { background: pressed ? p.solidActive : p.solid, border: "transparent", ink: p.onSolid };
    case "soft": return { background: pressed ? p.tintActive : p.tint, border: "transparent", ink: p.text };
    case "outline": return { background: pressed ? p.tintActive : "transparent", border: p.border, ink: p.text };
    case "ghost": return { background: pressed ? p.tintActive : "transparent", border: "transparent", ink: p.text };
    case "link": return { background: "transparent", border: "transparent", ink: pressed ? withAlpha(p.text, 0.7) : p.text };
  }
}

/** How strongly a soft button's color is laid into its glass, as on the web. The color is its pressed tint: light on light glass, deep on dark. */
export const SOFT_DYE = 0.38;

/**
 * What a button is in liquid glass. Outline and soft are clear glass whose label keeps the hue of its color at the lightness of text,
 * and soft lays its color in. Null for solid, which keeps its color whole, and for ghost and link, which have no body.
 */
export function buttonGlass(theme: Theme, name: ButtonColor, variant: ButtonVariant): { ink: string; dye?: string } | null {
  if (variant !== "outline" && variant !== "soft") return null;
  const p = palette(theme, name);
  return { ink: glassInk(p.text, theme.isDark), dye: variant === "soft" ? withAlpha(p.tintActive, SOFT_DYE) : undefined };
}
