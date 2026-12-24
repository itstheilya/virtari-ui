import { createContext, useContext } from "react";

export interface CheckboxGroupContextValue {
  disabled?: boolean;
  error?: boolean;
  /** Pill size, from `PillCheckbox`. */
  size?: "sm" | "md" | "lg";
}
export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);
export const useCheckboxGroupContext = () => useContext(CheckboxGroupContext);
