import type { Intent, TextSize, Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type BadgeColor = Intent | "neutral";
export type BadgeVariant = "soft" | "solid" | "outline" | "subtle" | "soft-outline";
export type BadgeSize = "xs" | "sm" | "md" | "lg";
export type BadgeShape = "pill" | "square";

export const BADGE_SIZES: Record<BadgeSize, { height: number; padding: keyof Theme["space"]; text: TextSize; gap: keyof Theme["space"]; icon: number; dot: number }> = {
  xs: { height: 20, padding: 1, text: "xs", gap: 0.5, icon: 10, dot: 5 },
  sm: { height: 20, padding: 1.5, text: "xs", gap: 1, icon: 12, dot: 6 },
  md: { height: 24, padding: 2, text: "xs", gap: 1, icon: 12, dot: 6 },
  lg: { height: 28, padding: 2.5, text: "sm", gap: 2, icon: 14, dot: 8 },
};

/** Room around the cross for a visible pressed circle. The hit area is larger still. */
export const REMOVE_PADDING = 2;
/** How far a changing number travels, in lines. */
export const COUNT_TRAVEL = 0.6;

export interface BadgePaint { background: string; border: string; ink: string; dot: string }

export function badgePaint({ color, palette }: Theme, name: BadgeColor, variant: BadgeVariant, pressed: boolean): BadgePaint {
  const neutral = name === "neutral";
  const solid = neutral ? color.bgInverse : color[`${name}Solid`];
  const tint = color[`${name}Bg`];
  const ink = neutral ? color.text : color[`${name}Text`];
  switch (variant) {
    case "solid": {
      const onSolid = neutral ? color.textInverse : color[`on${name[0]!.toUpperCase()}${name.slice(1)}` as "onPrimary"];
      return { background: !pressed ? solid : neutral ? palette.neutral[11] : color[`${name}SolidActive`], border: "transparent", ink: onSolid, dot: onSolid };
    }
    case "outline": {
      const border = neutral ? color.borderStrong : name === "warning" ? color.borderWarningStrong : solid;
      return { background: pressed ? tint : "transparent", border, ink, dot: solid };
    }
    case "subtle":
      return { background: pressed ? tint : "transparent", border: "transparent", ink, dot: solid };
    case "soft-outline":
    case "soft": {
      const active = neutral ? palette.neutral[5] : color[`${name}BgActive`];
      const border = variant === "soft" ? "transparent" : neutral ? color.border : withAlpha(solid, 0.3);
      return { background: pressed ? active : tint, border, ink, dot: solid };
    }
  }
}
