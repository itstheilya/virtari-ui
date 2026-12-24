# @virtari-packages/native-flow API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `FlowCanvas` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowBackgroundVariant` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowCanvasHandle` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowCanvasProps` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeActions` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeBody` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeDescription` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeEyebrow` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeFooter` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeHeader` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeMeta` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeShell` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeStat` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeStatLabel` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeStatValue` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeStats` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeTitle` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeShellProps` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowHandle` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowHandleProps` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `useFlowNode` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `layoutElements` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowLayoutDirection` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `LayoutElementsOptions` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `useFlowPersistence` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowStorage` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `UseFlowPersistenceOptions` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `edgeShape` (export) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `EdgeKind` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowHandleSize` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowBadgeEdgeData` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowConnection` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowEdge` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowEdgeType` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowLabels` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNode` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeProps` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowNodeTypes` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowPosition` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowTone` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowViewport` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.
- `FlowXY` (type) from `@virtari-packages/native-flow`; source: `native/packages/native-flow/src/index.ts`.

## Source type declarations

Source: `native/packages/native-flow/src/context.ts`

```tsx
export interface FlowHandleEntry { id: string | null; type: "source" | "target"; position: FlowPosition }
```

Source: `native/packages/native-flow/src/context.ts`

```tsx
export interface FlowNodeContextValue {
  id: string;
  selected: boolean;
  sourcePosition: FlowPosition;
  targetPosition: FlowPosition;
  /** Returns the function that removes it again. */
  registerHandle: (entry: FlowHandleEntry) => () => void;
}
```

Source: `native/packages/native-flow/src/Flow.tokens.ts`

```tsx
export type FlowHandleSize = "sm" | "md";
```

Source: `native/packages/native-flow/src/Flow.tokens.ts`

```tsx
export function toneSolid({ color }: Theme, tone: FlowTone): string;
```

Source: `native/packages/native-flow/src/Flow.tokens.ts`

```tsx
export function toneText({ color }: Theme, tone: FlowTone): string;
```

Source: `native/packages/native-flow/src/Flow.tokens.ts`

```tsx
export function toneTint({ color }: Theme, tone: FlowTone): string;
```

Source: `native/packages/native-flow/src/FlowCanvas.tsx`

```tsx
export type FlowBackgroundVariant = "dots" | "lines" | "cross";
```

Source: `native/packages/native-flow/src/FlowCanvas.tsx`

```tsx
export interface FlowCanvasHandle {
  /** Shows every node. */
  fitView: (options?: { padding?: number; animate?: boolean }) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setViewport: (viewport: FlowViewport, options?: { animate?: boolean }) => void;
  getViewport: () => FlowViewport;
  /** Nodes, edges and viewport, in the shape the web's `toObject()` gives. */
  toObject: () => { nodes: FlowNode[]; edges: FlowEdge[]; viewport: FlowViewport };
}
```

Source: `native/packages/native-flow/src/FlowCanvas.tsx`

```tsx
export interface FlowCanvasProps {
  nodes?: FlowNode[];
  defaultNodes?: FlowNode[];
  /** Receives the whole next list when a node is dropped or moved by a screen reader action. */
  onNodesChange?: (nodes: FlowNode[]) => void;
  edges?: FlowEdge[];
  /** Components by `node.type`. Keep the object stable between renders. */
  nodeTypes?: FlowNodeTypes;
  /** Applied to every edge that does not set the field itself. Default `{ type: "smoothstep" }`. */
  defaultEdgeOptions?: Partial<Pick<FlowEdge, "type" | "animated" | "markerEnd" | "selectable">>;
  /** Fits all nodes once they are measured. Default true. */
  fitView?: boolean;
  fitViewOptions?: { padding?: number };
  defaultViewport?: FlowViewport;
  minZoom?: number;
  maxZoom?: number;
  snapToGrid?: boolean;
  snapGrid?: [number, number];
  nodesDraggable?: boolean;
  /** Lets a finger drag a connection out of a source handle. Default true when `onConnect` is given. */
  nodesConnectable?: boolean;
  elementsSelectable?: boolean;
  panOnDrag?: boolean;
  zoomOnPinch?: boolean;
  showBackground?: boolean;
  backgroundGap?: number;
  backgroundSize?: number;
  backgroundVariant?: FlowBackgroundVariant;
  showControls?: boolean;
  showMiniMap?: boolean;
  onNodePress?: (node: FlowNode) => void;
  onEdgePress?: (edge: FlowEdge) => void;
  onPanePress?: () => void;
  onNodeDragStart?: (node: FlowNode) => void;
  onNodeDragStop?: (node: FlowNode) => void;
  onSelectionChange?: (selection: { nodes: FlowNode[]; edges: FlowEdge[] }) => void;
  /** A connection was dropped on a node. Add the edge yourself. */
  onConnect?: (connection: FlowConnection) => void;
  /** After a pan, pinch, fit or zoom has been asked for. */
  onViewportChange?: (viewport: FlowViewport) => void;
  /** Built-in spoken names, for translation. */
  labels?: Partial<FlowLabels>;
  /** Give the canvas a height, or `flex: 1` in a parent that has one. */
  style?: StyleProp<ViewStyle>;
  /** Drawn above the canvas and not moved with it, for your own panels. */
  children?: ReactNode;
  ref?: Ref<FlowCanvasHandle>;
  testID?: string;
}
```

Source: `native/packages/native-flow/src/FlowCanvas.tsx`

```tsx
export function FlowCanvas({
  nodes: givenNodes, defaultNodes, onNodesChange, edges = EMPTY, nodeTypes, defaultEdgeOptions,
  fitView = true, fitViewOptions, defaultViewport, minZoom = FLOW.minZoom, maxZoom = FLOW.maxZoom,
  snapToGrid = true, snapGrid = GRID, nodesDraggable = true, nodesConnectable, elementsSelectable = true, panOnDrag = true, zoomOnPinch = true,
  showBackground = true, backgroundGap = FLOW.grid, backgroundSize = 1, backgroundVariant = "dots", showControls = true, showMiniMap = false,
  onNodePress, onEdgePress, onPanePress, onNodeDragStart, onNodeDragStop, onSelectionChange, onConnect, onViewportChange,
  labels: ownLabels, style, children, ref, testID,
}: FlowCanvasProps);
```

Source: `native/packages/native-flow/src/FlowHandle.tsx`

```tsx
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
```

Source: `native/packages/native-flow/src/FlowHandle.tsx`

```tsx
export function FlowHandle({ type, position: ownPosition, id, size = "md", tone = "primary", style }: FlowHandleProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export interface FlowNodeShellProps extends Omit<SurfaceProps, "role" | "radius"> {
  /** Defaults to the selection of the node it is rendered in. */
  selected?: boolean;
  tone?: FlowTone;
}
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeShell({ selected: ownSelected, tone = "primary", style, children, ...props }: FlowNodeShellProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeHeader({ style, ...props }: ViewProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeFooter({ style, ...props }: ViewProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeBody({ style, children, ...props }: ViewProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeStats({ style, ...props }: ViewProps);
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeStat({ tone = "neutral", style, ...props }: ViewProps & { tone?: FlowTone });
```

Source: `native/packages/native-flow/src/FlowNode.tsx`

```tsx
export function FlowNodeActions({ style, ...props }: ViewProps);
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export interface FlowBox { x: number; y: number; w: number; h: number }
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export type EdgeKind = "bezier" | "smoothstep" | "step" | "straight";
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function sideVector(side: FlowPosition): { x: number; y: number };
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function anchorOf(box: FlowBox, side: FlowPosition): { x: number; y: number };
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function stepPoints(sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition, gap: number): number[];
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export interface EdgeShape {
  d: string;
  /** Closed arrowhead at the target, or an empty string. */
  arrow: string;
  /** Middle of the edge, where a label sits. */
  x: number;
  y: number;
}
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function edgeShape(kind: EdgeKind, sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition, scale: number, arrow: number): EdgeShape;
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function distanceToPolyline(px: number, py: number, points: number[]): number;
```

Source: `native/packages/native-flow/src/geometry.ts`

```tsx
export function edgePoints(kind: EdgeKind, sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition): number[];
```

Source: `native/packages/native-flow/src/layout.ts`

```tsx
export type FlowLayoutDirection = "TB" | "BT" | "LR" | "RL";
```

Source: `native/packages/native-flow/src/layout.ts`

```tsx
export interface LayoutElementsOptions {
  /** Used for a node that has not been measured. */
  defaultHeight?: number;
  defaultWidth?: number;
  direction?: FlowLayoutDirection;
  /** Space between layers. Nodes in one layer sit a little closer. */
  spacing?: number;
}
```

Source: `native/packages/native-flow/src/layout.ts`

```tsx
export async function layoutElements<N extends FlowNode = FlowNode, E extends FlowEdge = FlowEdge>(
  nodes: N[], edges: E[],
  { defaultHeight = 144, defaultWidth = 304, direction = "LR", spacing = 48 }: LayoutElementsOptions = {},
): Promise<{ nodes: N[]; edges: E[] }>;
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export type FlowTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "accent";
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export type FlowPosition = "top" | "right" | "bottom" | "left";
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export interface FlowViewport { x: number; y: number; zoom: number }
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export interface FlowXY { x: number; y: number }
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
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
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export interface FlowBadgeEdgeData extends Record<string, unknown> {
  label?: string;
  tone?: FlowTone;
}
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export type FlowEdgeType = "default" | "bezier" | "smoothstep" | "step" | "straight" | "badge";
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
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
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export interface FlowConnection {
  source: string;
  target: string;
  sourceHandle: string | null;
  targetHandle: string | null;
}
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export interface FlowNodeProps<Data extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  data: Data;
  type?: string;
  selected: boolean;
  sourcePosition: FlowPosition;
  targetPosition: FlowPosition;
}
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
export type FlowNodeTypes = Record<string, ComponentType<FlowNodeProps<never>>>;
```

Source: `native/packages/native-flow/src/types.ts`

```tsx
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
```

Source: `native/packages/native-flow/src/useFlowPersistence.ts`

```tsx
export interface FlowStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}
```

Source: `native/packages/native-flow/src/useFlowPersistence.ts`

```tsx
export interface UseFlowPersistenceOptions {
  /** The ref given to `FlowCanvas`. */
  flow: RefObject<FlowCanvasHandle | null>;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: FlowEdge[]) => void;
  storageKey: string;
  storage: FlowStorage;
}
```

Source: `native/packages/native-flow/src/useFlowPersistence.ts`

```tsx
export function useFlowPersistence({ flow, setNodes, setEdges, storageKey, storage }: UseFlowPersistenceOptions);
```

## Source files

- `native/packages/native-flow/src/context.ts`
- `native/packages/native-flow/src/Flow.tokens.ts`
- `native/packages/native-flow/src/FlowCanvas.tsx`
- `native/packages/native-flow/src/FlowHandle.tsx`
- `native/packages/native-flow/src/FlowNode.tsx`
- `native/packages/native-flow/src/geometry.ts`
- `native/packages/native-flow/src/index.ts`
- `native/packages/native-flow/src/layout.ts`
- `native/packages/native-flow/src/types.ts`
- `native/packages/native-flow/src/useFlowPersistence.ts`
- `native/packages/native-flow/package.json`
