import { createContext, useContext } from "react";

export interface StepperContextValue {
  activeStep: number;
  orientation: "horizontal" | "vertical";
  size: "sm" | "md" | "lg";
  totalSteps: number;
  /** The step that was active before this one; the same one until it changes. */
  fromStep: number;
}

export const StepperContext = createContext<StepperContextValue>({
  activeStep: 0,
  orientation: "horizontal",
  size: "md",
  totalSteps: 0,
  fromStep: 0,
});

export function useStepperContext() {
  return useContext(StepperContext);
}
