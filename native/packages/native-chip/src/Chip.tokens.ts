import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";

export type ChipVariant = "default" | "primary" | "success" | "warning" | "danger" | "info";
export type ChipSize = "sm" | "md" | "lg";
export type ChipAppearance = "soft" | "solid" | "outline";

/* Smaller than the buttons of the same name: a chip sits inside fields and rows, and its hit area reaches 44 by itself. */
export const CHIP_SIZES: Record<ChipSize, { height: ControlSize; padding: keyof Theme["space"]; gap: keyof Theme["space"]; text: TextSize; icon: number; remove: number; cross: number }> = {
  sm: { height: "2xs", padding: 2.5, gap: 1, text: "xs", icon: 16, remove: 18, cross: 12 },
  md: { height: "xs", padding: 3, gap: 1.5, text: "sm", icon: 18, remove: 20, cross: 14 },
  lg: { height: "md", padding: 4, gap: 2, text: "base", icon: 22, remove: 24, cross: 16 },
};

export interface ChipPaint { background: string; border: string; ink: string; icon: string }

export function chipPaint({ color, palette, isDark }: Theme, variant: ChipVariant, appearance: ChipAppearance, pressed: boolean, disabled: boolean): ChipPaint {
  if (disabled) return { background: appearance === "outline" ? "transparent" : color.bgDisabled, border: color.borderDisabled, ink: color.textDisabled, icon: color.iconDisabled };
  if (variant === "default") {
    if (appearance === "solid") return { background: pressed ? palette.neutral[11] : color.bgInverse, border: "transparent", ink: color.textInverse, icon: color.textInverse };
    return {
      background: appearance === "outline" ? (pressed ? color.pressed : "transparent") : pressed ? palette.neutral[5] : color.neutralBg,
      border: appearance === "outline" ? color.border : "transparent",
      ink: color.text,
      icon: color.iconMuted,
    };
  }
  const name = `${variant[0]!.toUpperCase()}${variant.slice(1)}` as "Primary" | "Success" | "Warning" | "Danger" | "Info";
  if (appearance === "solid") {
    const ink = color[`on${name}`];
    return { background: pressed ? color[`${variant}SolidActive`] : color[`${variant}Solid`], border: "transparent", ink, icon: ink };
  }
  const outline = appearance === "outline";
  return {
    background: pressed ? color[`${variant}BgActive`] : outline ? "transparent" : color[`${variant}Bg`],
    border: outline ? color[`border${name}Strong`] : "transparent",
    ink: color[`${variant}Text`],
    // The icon step is dim on dark tints.
    icon: isDark ? color[`${variant}Text`] : color[`icon${name}`],
  };
}
