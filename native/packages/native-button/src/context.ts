import { createContext } from "react";
import type { ButtonColor, ButtonSize, ButtonVariant } from "./Button.tokens";

export interface ButtonGroupContextValue {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
}
/** What a `ButtonGroup` gives the buttons inside it. A button's own props win. */
export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
