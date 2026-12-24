import { createContext } from "react";
import type { ButtonColor, ButtonSize, ButtonVariant } from "./Button.tokens";

export interface ButtonGroupContextValue {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** The group presses as one body, so its buttons do not shrink on their own. */
  attached?: boolean;
}
/** What a `ButtonGroup` gives the buttons inside it. A button's own props win. */
export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
