import type { SpringName, Theme } from "@virtari-packages/native-core";
import type { HeadingSize } from "@virtari-packages/native-text";

export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";
export type DialogAnimation = "scale" | "fade" | "slide-up" | "slide-down" | "zoom" | "bounce" | "none";
export type DialogIntent = "default" | "destructive" | "warning" | "success" | "info";
export type DialogBackdrop = "default" | "light" | "none";
export type DialogHeaderVariant = "plain" | "bordered";

export interface DialogMetrics { width: number; padding: number; gap: number; title: HeadingSize }

export function dialogMetrics({ layout, space, spacing }: Theme, size: DialogSize): DialogMetrics {
  const base = { padding: spacing.surfacePaddingInline, gap: spacing.slotGap };
  switch (size) {
    case "sm": return { width: layout.surfaceWidthSm, padding: space[5], gap: space[3], title: "2" };
    case "md": return { ...base, width: layout.surfaceWidthMd, title: "3" };
    case "lg": return { ...base, width: layout.surfaceWidthLg, title: "4" };
    case "xl": return { ...base, width: layout.surfaceWidthXl, title: "4" };
    case "full": return { ...base, width: Infinity, title: "4" };
  }
}

export interface DialogMotion { spring: SpringName; enter: number; exit: number; shift: number; time: number }

/** Where it comes from, and on which spring. Every preset leaves quickly and without a bounce. */
export const DIALOG_MOTION: Record<DialogAnimation | "full", DialogMotion> = {
  scale: { spring: "press", enter: 0.92, exit: 0.97, shift: 0, time: 150 },
  fade: { spring: "press", enter: 1, exit: 1, shift: 0, time: 150 },
  "slide-up": { spring: "slide", enter: 1, exit: 1, shift: 40, time: 150 },
  "slide-down": { spring: "slide", enter: 1, exit: 1, shift: -40, time: 150 },
  zoom: { spring: "slide", enter: 0.75, exit: 0.9, shift: 0, time: 150 },
  bounce: { spring: "press", enter: 0.5, exit: 0.85, shift: 0, time: 150 },
  none: { spring: "quick", enter: 1, exit: 1, shift: 0, time: 0 },
  // A dialog that fills the screen has no edge to grow from, so it only rises.
  full: { spring: "settle", enter: 1, exit: 1, shift: 24, time: 150 },
};

/** Strength of the backdrop, as a share of the theme's scrim. */
export const DIALOG_BACKDROP: Record<DialogBackdrop, number> = { default: 1, light: 0.4, none: 0 };

export const DIALOG_CLOSE = { box: 32, icon: 16, inset: 12 };
export const DIALOG_STRIP = 3;

export function intentColor({ color }: Theme, intent: DialogIntent): string | null {
  switch (intent) {
    case "destructive": return color.dangerSolid;
    case "warning": return color.warningSolid;
    case "success": return color.successSolid;
    case "info": return color.infoSolid;
    default: return null;
  }
}
