import { createContext, useContext } from "react";

export interface StepperContextValue {
  activeStep: number;
  orientation: "horizontal" | "vertical";
  size: "sm" | "md" | "lg";
  totalSteps: number;
  /** The step that was active before this one; the same one until it changes. */
  fromStep: number;
  /** Spoken after the label of a complete and of a failed step. */
  completeLabel: string;
  errorLabel: string;
}

export const StepperContext = createContext<StepperContextValue>({
  activeStep: 0,
  orientation: "horizontal",
  size: "md",
  totalSteps: 0,
  fromStep: 0,
  completeLabel: "Completed",
  errorLabel: "Error",
});

export function useStepperContext() {
  return useContext(StepperContext);
}
