import type { Theme } from "@virtari-packages/native-core";
import type { HeadingSize, TextSize } from "@virtari-packages/native-text";
import { withAlpha } from "@virtari-packages/native-utils";

export type CardVariant = "surface" | "outline" | "soft" | "ghost";
export type CardSize = "sm" | "md" | "lg";

type Step = keyof Theme["space"];
export const CARD_SIZES: Record<CardSize, { inline: Step; block: Step; section: Step; header: Step; footer: Step; title: HeadingSize; description: TextSize }> = {
  sm: { inline: 3, block: 3, section: 2.5, header: 1, footer: 2, title: "2", description: "1" },
  md: { inline: 4, block: 4, section: 3, header: 1.5, footer: 3, title: "3", description: "2" },
  lg: { inline: 5, block: 5, section: 4, header: 2, footer: 4, title: "4", description: "3" },
};

/** Fill and border of a card that is not a plain `Surface`. A nested card steps one tone away from its parent. */
export function cardPaint(theme: Theme, variant: CardVariant, depth: number): { backgroundColor: string; borderColor: string } {
  const { color, palette, surface } = theme;
  switch (variant) {
    case "outline": return { backgroundColor: surface.canvas, borderColor: color.border };
    case "soft": return { backgroundColor: color.surfaceRaised, borderColor: withAlpha(color.borderMuted, 0.55) };
    case "ghost": return { backgroundColor: "transparent", borderColor: "transparent" };
    case "surface": {
      // A translucent step works on every surface style, glass included.
      const backgroundColor = surface.surface.kind === "glass" ? palette.neutral.a3 : depth > 1 ? color.surfaceContainerHigh : color.surfaceContainer;
      return { backgroundColor, borderColor: surface.surface.kind === "solid" && surface.surface.border ? surface.surface.border : "transparent" };
    }
  }
}

/** Concentric corners: the inner curve follows the outer one at the distance between them. */
export const nestedRadius = (theme: Theme, outer: number, inset: number) => Math.min(outer, Math.max(theme.radius.xs, outer - inset));

/** About 70 characters of body text, the longest line that still reads well. */
export const readingWidth = (theme: Theme) => Math.round(70 * theme.fontSize.base * 0.5625);
