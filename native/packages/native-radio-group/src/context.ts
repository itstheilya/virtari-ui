import { createContext, useContext } from "react";
import type { ChoiceSize } from "@virtari-packages/native-checkbox";
import type { Travel } from "@virtari-packages/native-primitives";

export type RadioSize = ChoiceSize;

export interface RadioGroupContextValue {
  value: string | null;
  select: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  size?: RadioSize;
}
export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export function useRadioGroupContext(part: string): RadioGroupContextValue {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error(`Virtari ${part} must be inside its radio group.`);
  return group;
}

export interface SegmentedContextValue {
  travel: Travel;
  /** The segment under the finger while dragging, otherwise the selected one. */
  over: string | null;
  vertical: boolean;
  /** The track is drawn as glass. */
  glass: boolean;
}
export const SegmentedContext = createContext<SegmentedContextValue | null>(null);
