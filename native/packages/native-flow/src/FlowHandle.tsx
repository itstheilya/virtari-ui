import { useEffect } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { FLOW, toneSolid, type FlowHandleSize } from "./Flow.tokens";
import { useFlowNode } from "./context";
import type { FlowPosition, FlowTone } from "./types";

export interface FlowHandleProps {
  type: "source" | "target";
  /** Side of the node it sits on. Defaults to the node's `sourcePosition` or `targetPosition`. */
  position?: FlowPosition;
  /** What `sourceHandle` and `targetHandle` of an edge refer to. */
  id?: string;
  size?: FlowHandleSize;
  tone?: FlowTone;
  style?: StyleProp<ViewStyle>;
}

/**
 * The dot where edges meet a node. Put it directly inside the node's outermost
 * view. Edges attach to the middle of its side, and a finger can drag a new
 * connection out of a source handle when the canvas has `onConnect`.
 */
export function FlowHandle({ type, position: ownPosition, id, size = "md", tone = "primary", style }: FlowHandleProps) {
  const theme = useTheme();
  const node = useFlowNode();
  const position = ownPosition ?? (type === "source" ? node?.sourcePosition : node?.targetPosition) ?? (type === "source" ? "bottom" : "top");
  const register = node?.registerHandle;
  useEffect(() => register?.({ id: id ?? null, type, position }), [register, id, type, position]);

  const side = FLOW.handle[size];
  const vertical = position === "top" || position === "bottom";
  return (
    <View
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no"
      style={[
        {
          position: "absolute", width: side, height: side, borderRadius: side / 2,
          backgroundColor: toneSolid(theme, tone), borderWidth: 2, borderColor: theme.color.surface,
          [position]: -side / 2,
        },
        vertical ? { left: "50%", marginLeft: -side / 2 } : { top: "50%", marginTop: -side / 2 },
        style,
      ]}
    />
  );
}
