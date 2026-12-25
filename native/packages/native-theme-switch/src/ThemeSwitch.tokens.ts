import type { Theme } from "@virtari-packages/native-core";

export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin" | "liquid";
/** The words on the track of the `liquid` look. */
export interface ThemeSwitchWords { light: string; dark: string }
export type ThemeSwitchSize = "sm" | "md" | "lg";

/** Tracks are as wide as their drawing. The others are square icon buttons. */
export const TRACKS: Partial<Record<ThemeSwitchLook, number>> = { sky: 2, dial: 60 / 36, pill: 1.65 / 0.9, liquid: 82 / 46 };
/** Gap between the pill's knob and its track. */
export const PILL_GAP = 3;

export function switchBox(theme: Theme, look: ThemeSwitchLook, size: ThemeSwitchSize) {
  const control = theme.size[size];
  const ratio = TRACKS[look];
  if (!ratio) return { width: control, height: control, radius: theme.radius.button };
  const height = Math.round(control * (theme.density === "touch" ? 0.78 : 0.9) * (look === "liquid" ? 1.2 : 1));
  return { width: Math.round(height * ratio), height, radius: height / 2 };
}

/** Greys that carry a white word in both themes. The web draws the same ones. */
export const LIQUID = {
  day: ["#60636a", "#74777f"], night: ["#26262b", "#35353a"], word: "#ffffff", thumb: "#ffffff", ink: "#44464d",
  light: { glare: "#ffffff", glow: 0.95, rim: "#60636a", edge: 0.8 }, dark: { glare: "#ffffff", glow: 0.24, rim: "#ffffff", edge: 0.6 },
} as const;

/** A picture of the sky, so its colors are the same in both themes. The web draws the same ones. */
export const SKY = {
  day: "#51afe7", night: "#1e2441", sun: "#fbc031", moon: "#d6dbe3", crater: "#b0b4bc", cloud: "#f5f7fa", star: "#fbf4e6", glow: "#ffffff",
} as const;

export const pillPaint = ({ color }: Theme) => ({ track: color.surfaceContainerHigh, line: color.borderInteractive, knob: color.text, ink: color.bg });
