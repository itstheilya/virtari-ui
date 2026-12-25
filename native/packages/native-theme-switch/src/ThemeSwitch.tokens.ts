import type { Theme } from "@virtari-packages/native-core";

export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin";
export type ThemeSwitchSize = "sm" | "md" | "lg";

/** Tracks are as wide as their drawing. The others are square icon buttons. */
export const TRACKS: Partial<Record<ThemeSwitchLook, number>> = { sky: 2, dial: 60 / 36, pill: 1.65 / 0.9 };
/** Gap between the pill's knob and its track. */
export const PILL_GAP = 3;

export function switchBox(theme: Theme, look: ThemeSwitchLook, size: ThemeSwitchSize) {
  const control = theme.size[size];
  const ratio = TRACKS[look];
  if (!ratio) return { width: control, height: control, radius: theme.radius.button };
  const height = Math.round(control * (theme.density === "touch" ? 0.78 : 0.9));
  return { width: Math.round(height * ratio), height, radius: height / 2 };
}

/** A picture of the sky, so its colors are the same in both themes. The web draws the same ones. */
export const SKY = {
  day: "#51afe7", night: "#1e2441", sun: "#fbc031", moon: "#d6dbe3", crater: "#b0b4bc", cloud: "#f5f7fa", star: "#fbf4e6", glow: "#ffffff",
} as const;

export const pillPaint = ({ color }: Theme) => ({ track: color.surfaceContainerHigh, line: color.borderInteractive, knob: color.text, ink: color.bg });
