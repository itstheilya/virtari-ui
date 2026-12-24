import type { ComponentType } from "react";

export type FlowTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "accent";
export type FlowPosition = "top" | "right" | "bottom" | "left";
export interface FlowViewport { x: number; y: number; zoom: number }
export interface FlowXY { x: number; y: number }

/** Same shape as a node of `@xyflow/react`, so a graph saved on the web opens here. Fields that only mean something to a pointer are ignored. */
export interface FlowNode<Data extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  position: FlowXY;
  data: Data;
  /** Key in `nodeTypes`. Without it the node shows `data.label`. */
  type?: string;
  /** Fixed size in points. Without it the node takes the size of its content. */
  width?: number;
  height?: number;
  /** Written back after layout, as on the web. */
  measured?: { width?: number; height?: number };
  /** Side edges leave from. Default `bottom`. */
  sourcePosition?: FlowPosition;
  /** Side edges arrive at. Default `top`. */
  targetPosition?: FlowPosition;
  selected?: boolean;
  draggable?: boolean;
  selectable?: boolean;
  connectable?: boolean;
  hidden?: boolean;
  /** Spoken name. Defaults to `data.label`. */
  ariaLabel?: string;
  /** Set false for a node with its own buttons, so a screen reader reaches them and not the node as one element. */
  focusable?: boolean;
}

export interface FlowBadgeEdgeData extends Record<string, unknown> {
  label?: string;
  tone?: FlowTone;
}

export type FlowEdgeType = "default" | "bezier" | "smoothstep" | "step" | "straight" | "badge";

export interface FlowEdge<Data extends Record<string, unknown> = FlowBadgeEdgeData> {
  id: string;
  source: string;
  target: string;
  /** Id of a `FlowHandle` in the source node. It decides the side the edge leaves from. */
  sourceHandle?: string | null;
  targetHandle?: string | null;
  /** `bezier` and `default` curve, `smoothstep` turns rounded corners, `badge` adds a halo and a label from `data`. Default `smoothstep`. */
  type?: FlowEdgeType | (string & {});
  data?: Data;
  /** Dashes that run along the edge, for work in progress. They stand still when motion is reduced. */
  animated?: boolean;
  selected?: boolean;
  selectable?: boolean;
  hidden?: boolean;
  /** `null` removes the arrowhead. */
  markerEnd?: { type: "arrow" | "arrowclosed" } | string | null;
  ariaLabel?: string;
}

export interface FlowConnection {
  source: string;
  target: string;
  sourceHandle: string | null;
  targetHandle: string | null;
}

/** What a component in `nodeTypes` receives. */
export interface FlowNodeProps<Data extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  data: Data;
  type?: string;
  selected: boolean;
  sourcePosition: FlowPosition;
  targetPosition: FlowPosition;
}
export type FlowNodeTypes = Record<string, ComponentType<FlowNodeProps<never>>>;

export interface FlowLabels {
  canvas: string;
  zoomIn: string;
  zoomOut: string;
  fitView: string;
  miniMap: string;
  select: string;
  moveLeft: string;
  moveRight: string;
  moveUp: string;
  moveDown: string;
}
export const FLOW_LABELS: FlowLabels = {
  canvas: "Flow canvas", zoomIn: "Zoom in", zoomOut: "Zoom out", fitView: "Fit view", miniMap: "Mini map",
  select: "Select", moveLeft: "Move left", moveRight: "Move right", moveUp: "Move up", moveDown: "Move down",
};
