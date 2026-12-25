import type { Theme } from "@virtari-packages/native-core";
import type { TextSize } from "@virtari-packages/native-text";
import { withAlpha } from "@virtari-packages/native-utils";

export type AlertVariant = "info" | "success" | "warning" | "danger";
export type AlertSize = "sm" | "md" | "lg";
export type AlertAppearance = "soft" | "solid" | "outline";

type Step = keyof Theme["space"];
export const ALERT_SIZES: Record<AlertSize, { gap: Step; inline: Step; block: Step; words: Step; title: TextSize; description: TextSize; titleLine: number; icon: number; close: number; cross: number }> = {
  sm: { gap: 2, inline: 3, block: 2.5, words: 0.5, title: "1", description: "1", titleLine: 17, icon: 16, close: 24, cross: 14 },
  md: { gap: 3, inline: 4, block: 3, words: 1, title: "2", description: "2", titleLine: 19, icon: 20, close: 28, cross: 16 },
  lg: { gap: 3, inline: 5, block: 4, words: 1.5, title: "3", description: "2", titleLine: 22, icon: 24, close: 32, cross: 18 },
};

export interface AlertPaint { background: string; border: string; ink: string; icon: string }

export function alertPaint({ color, isDark }: Theme, variant: AlertVariant, appearance: AlertAppearance): AlertPaint {
  const name = `${variant[0]!.toUpperCase()}${variant.slice(1)}` as "Info" | "Success" | "Warning" | "Danger";
  const solid = color[`${variant}Solid`];
  if (appearance === "solid") return { background: solid, border: "transparent", ink: color[`on${name}`], icon: color[`on${name}`] };
  const outline = appearance === "outline";
  return {
    background: outline ? "transparent" : color[`${variant}Bg`],
    border: outline ? color[`border${name}Strong`] : withAlpha(solid, 0.3),
    ink: color[`${variant}Text`],
    // The icon step is dim on dark tints.
    icon: isDark ? color[`${variant}Text`] : color[`icon${name}`],
  };
}

/** An alert this wide, in points, has room for its actions beside the words. */
export const ALERT_ACTIONS_BESIDE = 480;
