import type { ButtonColor, ButtonVariant } from "@virtari-packages/native-button";
import type { Theme } from "@virtari-packages/native-core";
import type { ToastActionVariant, ToastType } from "./types";

export const TOAST_WIDTH = 420;
/** Space between the toasts of an open stack. */
export const STACK_GAP = 12;
/** How far each toast of a closed stack shows past the one in front. */
export const PEEK = 10;
export const FIRST_HEIGHT = 64;
export const ICON = 20;
export const CLOSE = 24;
export const ENTER_DISTANCE = 32;
/** Seconds a released toast would glide on. Where that ends decides, so a short flick counts like a long slow swipe. */
export const GLIDE = 0.2;
/** Less than this is a slip of the finger. */
export const MIN_SWIPE = 12;
/** How far a toast that cannot be dismissed gives. */
export const GIVE = 48;
/** An open stack folds up again after this many milliseconds without a touch. */
export const OPEN_TIME = 8000;

export const ACTION_LOOK: Record<ToastActionVariant, { color: ButtonColor; variant: ButtonVariant }> = {
  primary: { color: "primary", variant: "solid" },
  secondary: { color: "contrast", variant: "soft" },
  ghost: { color: "contrast", variant: "ghost" },
  danger: { color: "danger", variant: "solid" },
  success: { color: "success", variant: "solid" },
};

export function toastInk({ color }: Theme, type: ToastType) {
  switch (type) {
    case "success": return color.successText;
    case "error": return color.dangerText;
    case "warning": return color.iconWarning;
    case "info": return color.infoText;
    case "loading": return color.primaryText;
    default: return color.textMuted;
  }
}
