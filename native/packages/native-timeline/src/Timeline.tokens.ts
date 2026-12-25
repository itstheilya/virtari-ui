import type { Intent, Theme } from "@virtari-packages/native-core";
import type { TextStep } from "@virtari-packages/native-text";
import { withAlpha } from "@virtari-packages/native-utils";

export type TimelineSize = "sm" | "md" | "lg";
export type TimelineVariant = "default" | "compact" | "card" | "minimal";
export type TimelineDensity = "compact" | "comfortable" | "spacious";
export type TimelineTone = "neutral" | Intent;
export type TimelineItemStatus = "complete" | "active" | "pending" | "error" | "warning";

type Step = keyof Theme["space"];
const SIZES: Record<TimelineSize, { indicator: number; icon: number; title: TextStep; body: TextStep; end: Step }> = {
  sm: { indicator: 24, icon: 16, title: "1", body: "1", end: 4 },
  md: { indicator: 32, icon: 20, title: "2", body: "2", end: 6 },
  lg: { indicator: 40, icon: 22, title: "3", body: "2", end: 8 },
};
const DENSITY: Record<TimelineDensity, { gap: Step; side: Step; end: Step | null; card: Step }> = {
  compact: { gap: 2, side: 2, end: 4, card: 3 },
  comfortable: { gap: 4, side: 3, end: null, card: 4 },
  spacious: { gap: 6, side: 4, end: 8, card: 5 },
};

/** Narrowest step of a horizontal timeline. */
export const HORIZONTAL_STEP = 160;
/** Shortest line that still reads as one. */
export const CONNECTOR_MIN = 16;
export const LINE = 2;
export const EFFECT_REACH = 12;
/** An effect plays three times, under five seconds in all, and then rests as a still ring. */
export const EFFECT_BEAT = 1600;
export const EFFECT_BEATS = 3;

export function timelineMetrics(theme: Theme, size: TimelineSize, density: TimelineDensity, variant: TimelineVariant) {
  const base = SIZES[size], room = DENSITY[density];
  const tight = variant === "compact";
  const titleLine = Math.round(theme.fontSize[({ "1": "xs", "2": "sm", "3": "base" } as const)[base.title as "1"]] * 1.375);
  return {
    ...base,
    titleLine,
    gap: theme.space[tight ? 2 : room.gap],
    side: theme.space[tight ? 2.5 : room.side],
    end: theme.space[tight ? 4 : room.end ?? base.end],
    card: theme.space[room.card],
    inner: theme.space[variant === "card" ? 2 : variant === "default" ? 1.5 : 1],
    lineGap: theme.space[1.5],
    border: variant === "minimal" ? 1 : 2,
    ring: variant === "minimal" ? 3 : 4,
  };
}
export type TimelineMetrics = ReturnType<typeof timelineMetrics>;

export const toneForStatus: Record<TimelineItemStatus, TimelineTone> = { complete: "success", active: "primary", pending: "neutral", error: "danger", warning: "warning" };

export function timelinePaint(theme: Theme, tone: TimelineTone, status: TimelineItemStatus) {
  const { color } = theme;
  const own = tone === "neutral"
    ? { solid: color.bgInverse, on: color.textInverse, soft: color.bgMuted, text: color.text, line: color.borderMuted, edge: color.border }
    : {
        solid: color[`${tone}Solid`], on: color[`on${tone[0]!.toUpperCase()}${tone.slice(1)}` as "onPrimary"], soft: color[`${tone}Bg`], text: color[`${tone}Text`],
        line: color[`border${tone[0]!.toUpperCase()}${tone.slice(1)}` as "borderPrimary"], edge: tone === "warning" ? color.borderWarningStrong : color[`${tone}Solid`],
      };
  const ring = withAlpha(own.solid, 0.18);
  switch (status) {
    case "complete":
    case "error": return { ...own, fill: own.solid, border: own.solid, ink: own.on, connector: own.solid, ring: status === "error" ? ring : null };
    case "active":
    case "warning": return { ...own, fill: own.soft, border: own.edge, ink: own.text, connector: color.border, ring };
    default: return { ...own, fill: color.bg, border: own.line, ink: color.textMuted, connector: color.border, ring: null };
  }
}
