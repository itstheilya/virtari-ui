import type { Direction, TextSize, Theme } from "@virtari-packages/native-core";

export type TextStep = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type Tone = "default" | "muted" | "subtle" | "primary" | "success" | "warning" | "danger" | "info" | "accent" | "inherit";
export type TextAlign = "start" | "center" | "end" | "justify";
export type Leading = keyof Theme["leading"];

export const TEXT_STEPS: Record<TextStep, { size: TextSize; leading: number }> = {
  "1": { size: "xs", leading: 1.5 },
  "2": { size: "sm", leading: 1.5 },
  "3": { size: "base", leading: 1.5 },
  "4": { size: "lg", leading: 1.5 },
  "5": { size: "xl", leading: 1.375 },
  "6": { size: "2xl", leading: 1.375 },
  "7": { size: "3xl", leading: 1.25 },
  "8": { size: "4xl", leading: 1.25 },
  "9": { size: "5xl", leading: 1.25 },
};

export const HEADING_STEPS: Record<TextStep, { size: TextSize; leading: number; tracking: keyof Theme["tracking"] }> = {
  "1": { size: "sm", leading: 1.375, tracking: "normal" },
  "2": { size: "base", leading: 1.375, tracking: "normal" },
  "3": { size: "lg", leading: 1.375, tracking: "normal" },
  "4": { size: "xl", leading: 1.375, tracking: "tight" },
  "5": { size: "2xl", leading: 1.25, tracking: "tight" },
  "6": { size: "3xl", leading: 1.25, tracking: "tight" },
  "7": { size: "4xl", leading: 1.25, tracking: "tight" },
  "8": { size: "5xl", leading: 1.15, tracking: "tighter" },
  "9": { size: "6xl", leading: 1.1, tracking: "tighter" },
};

/** Status ink is step 11, which reads at 4.5:1. The solid step does not. */
export function toneColor({ color }: Theme, tone: Tone, inherited: string | undefined): string {
  switch (tone) {
    case "muted": return color.textMuted;
    case "subtle": return color.textSubtle;
    case "primary": return color.primaryText;
    case "success": return color.successText;
    case "warning": return color.warningText;
    case "danger": return color.dangerText;
    case "info": return color.infoText;
    case "accent": return color.accentText;
    case "inherit": return inherited ?? color.text;
    default: return color.text;
  }
}

/** React Native has no `start` and `end` for text, and it swaps left and right when the whole app is right-to-left. */
export function textAlign(align: TextAlign = "start", direction: Direction, platform: string, appIsRTL: boolean) {
  if (align === "center" || align === "justify") return align;
  const left = (align === "start") === (direction === "ltr");
  const swapped = platform !== "web" && appIsRTL;
  return left !== swapped ? "left" as const : "right" as const;
}
