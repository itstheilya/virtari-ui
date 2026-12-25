import type { TextSize, Theme } from "@virtari-packages/native-core";

export type BreadcrumbVariant = "default" | "underline" | "ghost" | "soft" | "solid";
export type BreadcrumbSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";

type Step = keyof Theme["space"];
export const BREADCRUMB_SIZES: Record<BreadcrumbSize, { text: TextSize | number; gap: number; inline: Step; block: number }> = {
  "2xs": { text: 11, gap: 4, inline: 1, block: 2 },
  xs: { text: "xs", gap: 4, inline: 1, block: 2 },
  sm: { text: "xs", gap: 5, inline: 1.5, block: 3 },
  md: { text: "sm", gap: 6, inline: 1.5, block: 3 },
  lg: { text: "base", gap: 8, inline: 2, block: 4 },
  xl: { text: "lg", gap: 10, inline: 2.5, block: 6 },
};
/** Longest label, in widths of its own type size. About 18 letters. */
export const LABEL_EMS = 10;
export const MENU_WIDTH = 200;

export function crumbPaint({ color }: Theme, variant: BreadcrumbVariant, kind: "link" | "page" | "text", pressed: boolean) {
  const framed = variant === "ghost" || variant === "soft" || variant === "solid";
  if (kind === "page") {
    return {
      framed,
      background: variant === "solid" ? color.primarySolid : variant === "soft" ? color.bgMuted : "transparent",
      ink: variant === "solid" ? color.onPrimary : color.text,
    };
  }
  return {
    framed,
    background: framed && pressed ? color.active : variant === "soft" && kind === "link" ? color.bgMuted : "transparent",
    ink: kind === "link" && (pressed || variant === "soft") ? (pressed && variant === "soft" ? color.primaryText : color.text) : color.textMuted,
  };
}

/** `maxItems="auto"`: a trail narrower than `three` points keeps three steps, narrower than `five` keeps five. */
export const AUTO_FOLD = { three: 480, five: 840 };
