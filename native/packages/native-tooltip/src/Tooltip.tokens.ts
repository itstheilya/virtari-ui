import type { TextSize, Theme } from "@virtari-packages/native-core";

export type TooltipSize = "sm" | "md" | "lg";
export type TooltipVariant = "default" | "inverted" | "info" | "success" | "warning" | "danger";

export const TOOLTIP_MAX = 288;
export const TOOLTIP_MOTION = { spring: "slide", enter: 0.6, exit: 0.9, shift: 4, time: 100 } as const;

export const TOOLTIP_SIZES: Record<TooltipSize, { inline: keyof Theme["space"]; block: keyof Theme["space"]; text: TextSize; arrow: number }> = {
  sm: { inline: 2, block: 1, text: "xs", arrow: 6 },
  md: { inline: 3, block: 1.5, text: "xs", arrow: 8 },
  lg: { inline: 4, block: 2, text: "sm", arrow: 10 },
};

export interface TooltipPaint { fill: string; ink: string; border: string; shadow: string }

export function tooltipPaint({ color, shadow, surface }: Theme, variant: TooltipVariant): TooltipPaint {
  const solid = (fill: string, ink: string): TooltipPaint => ({ fill, ink, border: "transparent", shadow: shadow.md });
  switch (variant) {
    case "inverted": return { fill: surface.overlay.solid, ink: color.text, border: color.borderMuted, shadow: shadow.lg };
    case "info": return solid(color.infoSolid, color.onInfo);
    case "success": return solid(color.successSolid, color.onSuccess);
    case "warning": return solid(color.warningSolid, color.onWarning);
    case "danger": return solid(color.dangerSolid, color.onDanger);
    default: return solid(color.surfaceInverse, color.textInverse);
  }
}
