import { createContext, useContext } from "react";
import type { FlowPosition } from "./types";

export interface FlowHandleEntry { id: string | null; type: "source" | "target"; position: FlowPosition }

export interface FlowNodeContextValue {
  id: string;
  selected: boolean;
  sourcePosition: FlowPosition;
  targetPosition: FlowPosition;
  /** Returns the function that removes it again. */
  registerHandle: (entry: FlowHandleEntry) => () => void;
}
export const FlowNodeContext = createContext<FlowNodeContextValue | null>(null);
/** The node a part is rendered in, or null outside a canvas. */
export const useFlowNode = () => useContext(FlowNodeContext);
