import type { TextSize, Theme } from "@virtari-packages/native-core";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarColor = "neutral" | "auto" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";

/* An avatar is a picture, not a control, so it has its own steps instead of the touch ramp. */
export const AVATAR_SIZES: Record<AvatarSize, { side: keyof Theme["space"]; text: TextSize | number }> = {
  xs: { side: 6, text: 10 },
  sm: { side: 8, text: "xs" },
  md: { side: 10, text: "sm" },
  lg: { side: 12, text: "base" },
  xl: { side: 16, text: "xl" },
};

/** How far the circle and its initials follow the text size setting. */
export const AVATAR_GROWTH = 2;

const FAMILIES = { "1": "primary", "2": "success", "3": "warning", "4": "danger", "5": "info", "6": "accent" } as const;
/* Pink and violet complete the eight identity colors. They mean nothing, so the semantic palettes do not have them. */
const PINK = { light: { background: "#fbe6ef", ink: "#941862" }, dark: { background: "#3c1329", ink: "#ffa3d3" } };
const VIOLET = { light: { background: "#f0e9ff", ink: "#6a34ab" }, dark: { background: "#291841", ink: "#d7b3ff" } };

export function avatarPaint({ color, isDark }: Theme, slot: Exclude<AvatarColor, "auto">): { background: string; ink: string } {
  if (slot === "7") return PINK[isDark ? "dark" : "light"];
  if (slot === "8") return VIOLET[isDark ? "dark" : "light"];
  const family = slot === "neutral" ? "primary" : FAMILIES[slot];
  return { background: color[`${family}Bg`], ink: color[`${family}Text`] };
}

/** The same key always gets the same color, on the web too. */
export function avatarSlot(key: string): Exclude<AvatarColor, "auto" | "neutral"> {
  let hash = 5381;
  for (let i = 0; i < key.length; i++) hash = ((hash << 5) + hash + key.charCodeAt(i)) | 0;
  return String((Math.abs(hash) % 8) + 1) as Exclude<AvatarColor, "auto" | "neutral">;
}
