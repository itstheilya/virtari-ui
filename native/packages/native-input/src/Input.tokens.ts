import type { TextInputProps } from "react-native";
import { CONTROL_ICON } from "@virtari-packages/native-core";
import type { ControlSize, Direction, TextSize, Theme } from "@virtari-packages/native-core";
import type { PasswordStrengthColor } from "./passwordStrength";

export type InputSize = Exclude<ControlSize, "3xl">;

/** `inset` is the space between the frame and its text, `action` the side of a button inside the frame. */
export const INPUT_SIZES: Record<InputSize, { inset: keyof Theme["space"]; text: TextSize; icon: number; iconGap: number; action: number }> = {
  "2xs": { inset: 1.5, text: "xs", icon: 16, iconGap: 4, action: 20 },
  xs: { inset: 2, text: "xs", icon: 16, iconGap: 6, action: 24 },
  sm: { inset: 2.5, text: "sm", icon: 20, iconGap: 8, action: 28 },
  md: { inset: 3, text: "sm", icon: 20, iconGap: 8, action: 32 },
  lg: { inset: 4, text: "base", icon: 22, iconGap: 8, action: 36 },
  xl: { inset: 5, text: "lg", icon: 24, iconGap: 8, action: 40 },
  "2xl": { inset: 6, text: "xl", icon: 28, iconGap: 8, action: 48 },
};

/** Text someone edits with a finger is never under 16 points: it stays legible, and iOS Safari does not zoom in on focus. */
const TOUCH_TEXT_FLOOR = 16;
export function inputFontSize(theme: Theme, size: InputSize): number {
  const named = theme.fontSize[INPUT_SIZES[size].text];
  return theme.density === "touch" ? Math.max(TOUCH_TEXT_FLOOR, named) : named;
}

/** The icon that fits the text of the field, which is larger under a finger than its size says. */
export const inputIconSize = (theme: Theme, size: InputSize): number =>
  Math.max(INPUT_SIZES[size].icon, theme.density === "touch" ? CONTROL_ICON.base : 0);

/** The side text starts on. React Native has no `start` for text, and swaps the sides when the whole app is right-to-left. */
export const textStart = (direction: Direction, appIsRTL: boolean, platform: string) =>
  ((direction === "ltr") !== (platform !== "web" && appIsRTL) ? "left" : "right");

export type InputType = "text" | "email" | "password" | "new-password" | "tel" | "url" | "number" | "decimal" | "search" | "one-time-code" | "name" | "username";

/** One word for the keyboard, capitalisation, correction and autofill a kind of value needs. Any prop given by hand wins. */
export const INPUT_TYPES: Record<InputType, Partial<TextInputProps>> = {
  text: {},
  name: { autoCapitalize: "words", autoComplete: "name", textContentType: "name" },
  username: { autoCapitalize: "none", autoCorrect: false, spellCheck: false, autoComplete: "username", textContentType: "username" },
  email: { inputMode: "email", autoCapitalize: "none", autoCorrect: false, spellCheck: false, autoComplete: "email", textContentType: "emailAddress" },
  password: { secureTextEntry: true, autoCapitalize: "none", autoCorrect: false, spellCheck: false, autoComplete: "current-password", textContentType: "password" },
  "new-password": { secureTextEntry: true, autoCapitalize: "none", autoCorrect: false, spellCheck: false, autoComplete: "new-password", textContentType: "newPassword" },
  tel: { inputMode: "tel", autoCorrect: false, autoComplete: "tel", textContentType: "telephoneNumber" },
  url: { inputMode: "url", autoCapitalize: "none", autoCorrect: false, spellCheck: false, autoComplete: "url", textContentType: "URL" },
  number: { inputMode: "numeric" },
  decimal: { inputMode: "decimal" },
  search: { inputMode: "search", autoCapitalize: "none", autoCorrect: false, enterKeyHint: "search" },
  "one-time-code": { inputMode: "numeric", autoCorrect: false, autoComplete: "one-time-code", textContentType: "oneTimeCode" },
};

/** The clear button and the eye: how far they shrink away, and how fast they leave. */
export const ACTION_MOTION = { from: 0.4, exit: 150, swapFrom: 0.5 } as const;

export const STRENGTH = { segments: 5, track: 4, check: 16, checkIcon: 10 } as const;

export function strengthPaint({ color }: Theme, name: PasswordStrengthColor): { fill: string; text: string } {
  switch (name) {
    case "danger": return { fill: color.dangerSolid, text: color.dangerText };
    case "warning": return { fill: color.borderWarningStrong, text: color.warningText };
    case "primary": return { fill: color.primarySolid, text: color.primaryText };
    case "success": return { fill: color.successSolid, text: color.successText };
    default: return { fill: color.borderStrong, text: color.textMuted };
  }
}

/** A wash over whatever the field is filled with, so an addon reads on tonal, bordered and glass alike. */
export const ADDON_WASH = 0.06;
