import type { TextSize, Theme } from "@virtari-packages/native-core";

export type CopyButtonVariant = "ghost" | "outline" | "soft";
export type CopyButtonSize = "2xs" | "xs" | "sm" | "md" | "lg";
export type CopyStatus = "idle" | "copied" | "error";

/* Smaller than other controls, because it rides on a code block or a table cell. The hit area is still finger sized. */
export const COPY_SIZES: Record<CopyButtonSize, { padding: keyof Theme["space"]; icon: number; text: TextSize }> = {
  "2xs": { padding: 1, icon: 14, text: "xs" },
  xs: { padding: 1.5, icon: 16, text: "xs" },
  sm: { padding: 2, icon: 18, text: "sm" },
  md: { padding: 2.5, icon: 20, text: "base" },
  lg: { padding: 3, icon: 22, text: "lg" },
};

export function copyPaint({ color }: Theme, variant: CopyButtonVariant, status: CopyStatus, pressed: boolean) {
  return {
    background: pressed ? color.surfaceActive : variant === "soft" ? color.bgMuted : "transparent",
    border: variant === "outline" ? color.border : "transparent",
    ink: status === "copied" ? color.successText : status === "error" ? color.dangerText : variant === "soft" || pressed ? color.text : color.textMuted,
  };
}
