import { createContext } from "react";
import type { ButtonColor, ButtonVariant, ButtonSize } from "./Button";

export interface ButtonGroupContextValue {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** Members share one body, so the group moves instead of each button. */
  attached?: boolean;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
