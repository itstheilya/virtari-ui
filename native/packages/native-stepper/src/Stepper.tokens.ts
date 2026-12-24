import type { Intent, TextSize, Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";

export type StepperSize = "sm" | "md" | "lg";
export type StepperOrientation = "horizontal" | "vertical";
export type StepperStepStatus = "complete" | "active" | "pending" | "error";
export type StepperVariant = "default" | "soft" | "outlined" | "minimal" | "cards";
export type StepperTone = "neutral" | Intent;
export type StepperAnimation = "none" | "fade" | "slide" | "scale";
export type StepperLine = "solid" | "dashed";

export const STEPPER_SIZES: Record<StepperSize, { indicator: number; icon: number; number: TextSize; label: TextSize; description: TextSize; connector: number }> = {
  sm: { indicator: 26, icon: 13, number: "xs", label: "xs", description: "xs", connector: 2 },
  md: { indicator: 32, icon: 16, number: "sm", label: "sm", description: "xs", connector: 3 },
  lg: { indicator: 40, icon: 20, number: "base", label: "base", description: "sm", connector: 3 },
};

/** Width of the halo around the current step. */
export const RING = 4;
/** A vertical connector is never shorter than this. */
export const CONNECTOR_MIN = 40;
/** Steps enter this many milliseconds apart, from this far away. */
export const ENTER = { stagger: 42, travel: 8 };
/**
 * Progress crosses the steps between the old and the new one in order: a line
 * fills, the step at its end lights up, the next line starts. Going back takes
 * half as long. However many steps, the last leaves within `total`.
 */
export const LEG = { forward: 140, back: 70, total: 360 };

export function travelDelays(index: number, from: number, to: number): { line: number; step: number } | null {
  const legs = Math.abs(to - from);
  if (!legs || index < Math.min(from, to) || index > Math.max(from, to)) return null;
  const forward = to > from;
  const leg = Math.min(forward ? LEG.forward : LEG.back, LEG.total / legs);
  const line = forward ? index - from : from - 1 - index;
  return { line: Math.max(0, line) * leg, step: Math.abs(index - from) * leg };
}

interface Tone { solid: string; on: string; text: string; bg: string; bgSubtle: string; border: string }

function tone({ color }: Theme, name: StepperTone): Tone {
  if (name === "neutral") {
    return { solid: color.bgInverse, on: color.textInverse, text: color.text, bg: color.bgMuted, bgSubtle: color.bgSubtle, border: color.border };
  }
  const cap = `${name[0]!.toUpperCase()}${name.slice(1)}` as "Primary";
  return {
    solid: color[`${name}Solid`], on: color[`on${cap}`], text: color[`${name}Text`],
    bg: color[`${name}Bg`], bgSubtle: color[`${name}BgSubtle`], border: color[`border${cap}`],
  };
}

export interface IndicatorPaint { fill: string; ink: string; border: string; ring: string | null; shadow: string | null }

export function indicatorPaint(theme: Theme, variant: StepperVariant, name: StepperTone, status: StepperStepStatus): IndicatorPaint {
  const { color } = theme;
  const t = tone(theme, name);
  const quiet = variant === "soft" || variant === "outlined" || variant === "minimal";
  if (status === "error") {
    return { fill: color.dangerSolid, ink: color.onDanger, border: color.dangerSolid, ring: withAlpha(color.dangerSolid, 0.18), shadow: null };
  }
  if (status === "pending") {
    if (variant === "soft") return { fill: color.bgSubtle, ink: color.textSubtle, border: "transparent", ring: null, shadow: null };
    return { fill: quiet ? "transparent" : color.surface, ink: color.textSubtle, border: color.borderMuted, ring: null, shadow: quiet ? null : theme.shadow.xs };
  }
  const ring = status === "active" ? withAlpha(t.solid, 0.18) : null;
  if (variant === "soft") return { fill: t.bg, ink: t.text, border: t.border, ring, shadow: null };
  if (variant === "outlined") return { fill: color.surface, ink: t.text, border: t.solid, ring, shadow: null };
  return { fill: t.solid, ink: t.on, border: t.solid, ring, shadow: quiet || status === "active" ? null : theme.shadow.xs };
}

export function stepperPaint(theme: Theme, variant: StepperVariant, name: StepperTone) {
  const t = tone(theme, name);
  return {
    line: theme.color.borderMuted,
    lineDone: t.solid,
    label: theme.color.text,
    description: theme.color.textMuted,
    gap: variant === "minimal" ? theme.space[3] : variant === "cards" ? theme.space[5] : theme.space[4],
    contentOffset: variant === "minimal" ? theme.space[1.5] : theme.space[2],
    card: variant === "cards"
      ? { fill: theme.surface.surface.solid, fillCurrent: t.bgSubtle, border: theme.color.borderMuted, borderCurrent: t.border, radius: theme.radius.card, padding: theme.space[4] }
      : null,
  };
}
