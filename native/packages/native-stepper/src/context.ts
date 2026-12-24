import { createContext, useContext } from "react";
import type { StepperAnimation, StepperLine, StepperOrientation, StepperSize, StepperStepStatus, StepperTone, StepperVariant } from "./Stepper.tokens";

export interface StepperContextValue {
  activeStep: number;
  /** The step that was active before this one; the same one until it changes. */
  fromStep: number;
  totalSteps: number;
  orientation: StepperOrientation;
  size: StepperSize;
  variant: StepperVariant;
  tone: StepperTone;
  animation: StepperAnimation;
  line: StepperLine;
  statusLabels: Record<StepperStepStatus, string>;
}

export const STATUS_LABELS: Record<StepperStepStatus, string> = { complete: "Completed", active: "Current", pending: "Not started", error: "Error" };

export const StepperContext = createContext<StepperContextValue>({
  activeStep: 0, fromStep: 0, totalSteps: 0, orientation: "horizontal", size: "md", variant: "default", tone: "primary",
  animation: "slide", line: "solid", statusLabels: STATUS_LABELS,
});

export const useStepperContext = () => useContext(StepperContext);
