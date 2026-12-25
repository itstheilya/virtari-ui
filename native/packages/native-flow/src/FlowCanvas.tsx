import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import Animated, {
  Easing, cancelAnimation, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withDecay, withRepeat, withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, Pattern, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import IconMaximize from "@tabler/icons-react-native/IconMaximize";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { BaseText, ContentStyleContext, CornerInside, Surface, directionProps, useCorner, useDirection, useReducedMotion, useTheme, innerRadius } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { springTo, useControllableState, useEvent, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { FLOW, toneSolid, toneText } from "./Flow.tokens";
import { FlowHandle } from "./FlowHandle";
import { FlowNodeContext, type FlowHandleEntry, type FlowNodeContextValue } from "./context";
import { anchorOf, distanceToPolyline, edgePoints, edgeShape, type EdgeKind, type FlowBox } from "./geometry";
import {
  FLOW_LABELS, type FlowConnection, type FlowEdge, type FlowLabels, type FlowNode, type FlowNodeProps, type FlowNodeTypes, type FlowPosition,
  type FlowTone, type FlowViewport,
} from "./types";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedPattern = Animated.createAnimatedComponent(Pattern);

interface Entry extends FlowBox {
  /** Side a new connection is dragged out of. */
  side: FlowPosition;
  drag: boolean;
  link: boolean;
}
type Boxes = Record<string, Entry>;

export type FlowBackgroundVariant = "dots" | "lines" | "cross";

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

const clamp = (value: number, low: number, high: number) => {
  "worklet";
  return Math.min(high, Math.max(low, value));
};

/* A new map each time: shared values only tell their readers about a change of identity. */
function moveBox(boxes: Boxes, id: string, x: number, y: number): Boxes {
  "worklet";
  const box = boxes[id];
  return box ? { ...boxes, [id]: { ...box, x, y } } : boxes;
}

const KINDS: Record<string, EdgeKind> = { default: "bezier", bezier: "bezier", smoothstep: "smoothstep", badge: "smoothstep", step: "step", straight: "straight" };

interface Shared {
  boxes: SharedValue<Boxes>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  scale: SharedValue<number>;
}

interface ResolvedEdge {
  edge: FlowEdge;
  kind: EdgeKind;
  badge: boolean;
  from: FlowPosition;
  to: FlowPosition;
  arrow: boolean;
  animated: boolean;
  selected: boolean;
  tone: FlowTone;
}

function useEdgeShape({ edge, kind, badge, from, to, arrow }: ResolvedEdge, { boxes, tx, ty, scale }: Shared) {
  return useDerivedValue(() => {
    const a = boxes.value[edge.source], b = boxes.value[edge.target];
    if (!a || !b || !a.w || !b.w) return null;
    const s = scale.value, p = anchorOf(a, from), q = anchorOf(b, to);
    return edgeShape(kind, p.x * s + tx.value, p.y * s + ty.value, from, q.x * s + tx.value, q.y * s + ty.value, to, s, arrow ? FLOW.arrow + (badge ? 4 : 0) : 0);
  });
}

function edgeStroke(theme: ReturnType<typeof useTheme>, { selected, badge, tone }: ResolvedEdge) {
  return selected ? theme.color.primarySolid : badge ? toneSolid(theme, tone) : theme.color.borderStrong;
}

function EdgePath({ item, shared, dash }: { item: ResolvedEdge; shared: Shared; dash: SharedValue<number> }) {
  const theme = useTheme();
  const { badge, arrow, animated } = item;
  const { scale } = shared;
  const shape = useEdgeShape(item, shared);
  const width = badge ? FLOW.badgeEdge : FLOW.edge;
  const line = useAnimatedProps(() => ({
    d: shape.value?.d ?? "",
    strokeWidth: width * scale.value,
    strokeDasharray: animated ? [FLOW.dash[0] * scale.value, FLOW.dash[1] * scale.value] : undefined,
    strokeDashoffset: animated ? dash.value * scale.value : 0,
  }));
  const halo = useAnimatedProps(() => ({ d: shape.value?.d ?? "", strokeWidth: FLOW.halo * scale.value }));
  const head = useAnimatedProps(() => ({ d: shape.value?.arrow ?? "" }));
  const stroke = edgeStroke(theme, item);
  return (
    <>
      {badge ? <AnimatedPath animatedProps={halo} stroke={stroke} strokeOpacity={0.18} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      <AnimatedPath animatedProps={line} stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {arrow ? <AnimatedPath animatedProps={head} fill={stroke} /> : null}
    </>
  );
}

function EdgeLabel({ item, shared, onPress }: { item: ResolvedEdge; shared: Shared; onPress: (id: string) => void }) {
  const theme = useTheme();
  const { edge, selected, tone } = item;
  const { scale } = shared;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const shape = useEdgeShape(item, shared);
  const placed = useAnimatedStyle(() => {
    const at = shape.value;
    if (!at || !size.width) return { opacity: 0 };
    const s = scale.value;
    return { opacity: 1, transform: [{ translateX: at.x - size.width / 2 }, { translateY: at.y - FLOW.labelLift * s - size.height / 2 }, { scale: s }] };
  });
  const words = edge.data?.label;
  return (
    <Animated.View onLayout={(event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })} style={[styles.origin, placed]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={edge.ariaLabel ?? words}
        accessibilityState={{ selected }}
        onPress={() => onPress(edge.id)}
        radius={theme.radius.full}
        style={{
          flexDirection: "row", alignItems: "center", gap: theme.space[1.5], paddingVertical: theme.space[1], paddingHorizontal: theme.space[2],
          borderWidth: 1, borderColor: selected ? theme.color.primarySolid : theme.color.borderSubtle, backgroundColor: theme.color.surfaceRaised, boxShadow: theme.shadow.sm,
        }}
      >
        <View style={{ width: FLOW.dot, height: FLOW.dot, borderRadius: FLOW.dot / 2, backgroundColor: toneSolid(theme, tone) }} />
        <BaseText style={[theme.type("xs", "semibold"), { color: toneText(theme, tone) }]}>{words}</BaseText>
      </Pressable>
    </Animated.View>
  );
}

function DefaultNode({ data, sourcePosition, targetPosition, selected }: FlowNodeProps) {
  const theme = useTheme();
  return (
    <Surface
      role="surface"
      radius={theme.radius.control}
      style={[
        { width: FLOW.simpleWidth, minHeight: theme.size.md, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], alignItems: "center", justifyContent: "center" },
        selected ? { outlineStyle: "solid", outlineWidth: 2, outlineColor: theme.color.primarySolid, outlineOffset: 0 } : null,
      ]}
    >
      <BaseText style={[theme.type("sm", "medium"), { textAlign: "center" }]}>{typeof data.label === "string" || typeof data.label === "number" ? data.label : ""}</BaseText>
      <FlowHandle type="target" position={targetPosition} size="sm" tone="neutral" />
      <FlowHandle type="source" position={sourcePosition} size="sm" tone="neutral" />
    </Surface>
  );
}

interface NodeViewProps {
  node: FlowNode;
  selected: boolean;
  types?: FlowNodeTypes;
  shared: Shared;
  active: SharedValue<string | null>;
  over: SharedValue<string | null>;
  mode: SharedValue<number>;
  labels: FlowLabels;
  onSize: (id: string, width: number, height: number) => void;
  onHandle: (id: string, entry: FlowHandleEntry) => () => void;
  onAction: (id: string, action: string) => void;
}

function NodeView({ node, selected, types, shared, active, over, mode, labels, onSize, onHandle, onAction }: NodeViewProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const direction = useDirection();
  const { id } = node;
  const { x, y } = node.position;
  const lifted = useDerivedValue(() => springTo(active.value === id && mode.value === 1 ? 1 : 0, "press", reduced));
  const placed = useAnimatedStyle(() => {
    const box = shared.boxes.value[id];
    return {
      zIndex: active.value === id ? 1 : 0,
      transform: [{ translateX: (box ? box.x : x) + FLOW.reach }, { translateY: (box ? box.y : y) + FLOW.reach }, { scale: 1 + lifted.value * (FLOW.lift - 1) }],
    };
  });
  const target = useAnimatedStyle(() => ({ opacity: over.value === id ? 1 : 0 }));
  const sourcePosition = node.sourcePosition ?? "bottom", targetPosition = node.targetPosition ?? "top";
  const context = useMemo<FlowNodeContextValue>(() => ({
    id, selected, sourcePosition, targetPosition, registerHandle: (entry) => onHandle(id, entry),
  }), [id, selected, sourcePosition, targetPosition, onHandle]);
  const Body = (node.type ? types?.[node.type] : undefined) as React.ComponentType<FlowNodeProps> | undefined ?? DefaultNode;
  const name = node.ariaLabel ?? (typeof node.data.label === "string" ? node.data.label : id);
  const movable = node.draggable !== false;

  return (
    <Animated.View
      testID={`flow-node-${id}`}
      onLayout={(event: LayoutChangeEvent) => onSize(id, event.nativeEvent.layout.width, event.nativeEvent.layout.height)}
      accessible={node.focusable !== false}
      accessibilityLabel={name}
      accessibilityState={{ selected }}
      accessibilityActions={[
        { name: "activate", label: labels.select },
        ...(movable ? [
          { name: "moveLeft", label: labels.moveLeft }, { name: "moveRight", label: labels.moveRight },
          { name: "moveUp", label: labels.moveUp }, { name: "moveDown", label: labels.moveDown },
        ] : []),
      ]}
      onAccessibilityAction={(event) => onAction(id, event.nativeEvent.actionName)}
      style={[styles.origin, node.width ? { width: node.width } : null, node.height ? { height: node.height } : null, placed]}
    >
      <View {...directionProps(direction)} style={{ direction }}>
        <FlowNodeContext.Provider value={context}>
          <Body id={id} data={node.data} type={node.type} selected={selected} sourcePosition={sourcePosition} targetPosition={targetPosition} />
        </FlowNodeContext.Provider>
      </View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: theme.radius.card, borderWidth: 2, borderColor: theme.color.ring, margin: -theme.space[1] }, target]} />
    </Animated.View>
  );
}

function Background({ shared, gap, size, variant }: { shared: Shared; gap: number; size: number; variant: FlowBackgroundVariant }) {
  const theme = useTheme();
  const { tx, ty, scale } = shared;
  const tile = useAnimatedProps(() => {
    let side = gap * scale.value;
    // Zoomed far out, every second line is dropped so the grid never turns to noise.
    while (side < gap / 2) side *= 2;
    return { x: tx.value % side, y: ty.value % side, width: side, height: side };
  });
  const ink = withAlpha(theme.color.textMuted, variant === "dots" ? 0.45 : 0.22);
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <AnimatedPattern id="virtari-flow-grid" patternUnits="userSpaceOnUse" viewBox={`0 0 ${gap} ${gap}`} animatedProps={tile}>
          {variant === "dots" ? <Circle cx={size + 0.5} cy={size + 0.5} r={size + 0.5} fill={ink} /> : null}
          {variant === "lines" ? <Path d={`M${gap} 0.5H0.5V${gap}`} stroke={ink} strokeWidth={size} fill="none" /> : null}
          {variant === "cross" ? <Path d={`M0 4H8M4 0V8`} stroke={ink} strokeWidth={size} fill="none" /> : null}
        </AnimatedPattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#virtari-flow-grid)" />
    </Svg>
  );
}

function MiniMap({ shared, rest, view, label, onMove }: { shared: Shared; rest: Array<FlowBox & { id: string; selected: boolean }>; view: { width: number; height: number }; label: string; onMove: () => void }) {
  const theme = useTheme();
  const radius = useCorner(theme.radius.control);
  const { tx, ty, scale } = shared;
  const { width, height, padding } = FLOW.miniMap;
  const bounds = useMemo(() => {
    if (!rest.length) return { x: 0, y: 0, k: 1 };
    const left = Math.min(...rest.map((box) => box.x)), top = Math.min(...rest.map((box) => box.y));
    const right = Math.max(...rest.map((box) => box.x + box.w)), bottom = Math.max(...rest.map((box) => box.y + box.h));
    const k = Math.min((width - 2 * padding) / Math.max(right - left, 1), (height - 2 * padding) / Math.max(bottom - top, 1));
    return { x: left - ((width - (right - left) * k) / 2) / k, y: top - ((height - (bottom - top) * k) / 2) / k, k };
  }, [rest, width, height, padding]);
  const { x, y, k } = bounds;
  const lens = useAnimatedStyle(() => {
    const s = scale.value;
    return { width: (view.width / s) * k, height: (view.height / s) * k, transform: [{ translateX: (-tx.value / s - x) * k }, { translateY: (-ty.value / s - y) * k }] };
  });
  const drag = usePanGesture({
    minDistance: 0,
    onBegin: () => { "worklet"; cancelAnimation(tx); cancelAnimation(ty); },
    onUpdate: (event) => {
      "worklet";
      tx.value -= (event.changeX / k) * scale.value;
      ty.value -= (event.changeY / k) * scale.value;
    },
    onDeactivate: () => { "worklet"; scheduleOnRN(onMove); },
  });
  return (
    <GestureDetector gesture={drag} touchAction="none">
      <Surface role="overlay" radius={radius} accessibilityRole="image" accessibilityLabel={label} style={[styles.map, { width, height, margin: theme.space[3] }]}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden", direction: "ltr" }]}>
          {rest.map((box) => (
            <View
              key={box.id}
              style={{
                position: "absolute", left: (box.x - x) * k, top: (box.y - y) * k, width: Math.max(box.w * k, 2), height: Math.max(box.h * k, 2),
                borderRadius: 2, backgroundColor: box.selected ? theme.color.primarySolid : theme.color.borderStrong,
              }}
            />
          ))}
          <Animated.View style={[styles.origin, { borderWidth: 1.5, borderColor: theme.color.primarySolid, backgroundColor: withAlpha(theme.color.primarySolid, 0.12), borderRadius: 3 }, lens]} />
        </View>
      </Surface>
    </GestureDetector>
  );
}

/** A canvas that pans and pinches, with nodes a finger can drag. Nodes and edges have the shape `@xyflow/react` uses. */
export function FlowCanvas({
  nodes: givenNodes, defaultNodes, onNodesChange, edges = EMPTY, nodeTypes, defaultEdgeOptions,
  fitView = true, fitViewOptions, defaultViewport, minZoom = FLOW.minZoom, maxZoom = FLOW.maxZoom,
  snapToGrid = true, snapGrid = GRID, nodesDraggable = true, nodesConnectable, elementsSelectable = true, panOnDrag = true, zoomOnPinch = true,
  showBackground = true, backgroundGap = FLOW.grid, backgroundSize = 1, backgroundVariant = "dots", showControls = true, showMiniMap = false,
  onNodePress, onEdgePress, onPanePress, onNodeDragStart, onNodeDragStop, onSelectionChange, onConnect, onViewportChange,
  labels: ownLabels, style, children, ref, testID,
}: FlowCanvasProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const labels = useMemo(() => ({ ...FLOW_LABELS, ...ownLabels }), [ownLabels]);
  const [allNodes, setNodes] = useControllableState<FlowNode[]>({ value: givenNodes, defaultValue: defaultNodes ?? EMPTY_NODES, onChange: onNodesChange });
  const nodes = useMemo(() => allNodes.filter((node) => !node.hidden), [allNodes]);
  const connectable = nodesConnectable ?? Boolean(onConnect);

  const [view, setView] = useState({ width: 0, height: 0 });
  const [sizes, setSizes] = useState<Record<string, { w: number; h: number }>>({});
  const [handles, setHandles] = useState<Record<string, FlowHandleEntry[]>>({});
  const [picked, setPicked] = useState<{ node: string | null; edge: string | null }>({ node: null, edge: null });
  const [resync, setResync] = useState(0);

  const boxes = useSharedValue<Boxes>({});
  const order = useSharedValue<string[]>([]);
  const tx = useSharedValue(defaultViewport?.x ?? 0), ty = useSharedValue(defaultViewport?.y ?? 0), scale = useSharedValue(defaultViewport?.zoom ?? 1);
  const shared = useMemo<Shared>(() => ({ boxes, tx, ty, scale }), [boxes, tx, ty, scale]);
  /** 0 pans the canvas, 1 drags a node, 2 pulls a connection. */
  const mode = useSharedValue(0);
  const active = useSharedValue<string | null>(null);
  const over = useSharedValue<string | null>(null);
  const moved = useSharedValue(false);
  const wire = useSharedValue({ x: 0, y: 0, on: false });
  const drop = useSharedValue(1);
  const dropFrom = useSharedValue({ x: 0, y: 0 }), dropTo = useSharedValue({ x: 0, y: 0 });
  const dash = useSharedValue(0);

  const sideOf = useCallback((node: FlowNode | undefined, type: "source" | "target", handle?: string | null): FlowPosition => {
    const list = node ? handles[node.id] ?? [] : [];
    const named = handle ? list.find((entry) => entry.type === type && entry.id === handle) : undefined;
    return named?.position ?? (type === "source" ? node?.sourcePosition : node?.targetPosition) ?? list.find((entry) => entry.type === type)?.position ?? (type === "source" ? "bottom" : "top");
  }, [handles]);

  const rest = useMemo(() => nodes.map((node) => ({
    id: node.id, x: node.position.x, y: node.position.y,
    w: node.width ?? sizes[node.id]?.w ?? 0, h: node.height ?? sizes[node.id]?.h ?? 0,
    selected: Boolean(node.selected) || picked.node === node.id,
  })), [nodes, sizes, picked.node]);
  const measured = rest.length > 0 && rest.every((box) => box.w > 0 && box.h > 0);

  useEffect(() => {
    const list = nodes.map((node, index) => ({
      id: node.id, x: rest[index]!.x, y: rest[index]!.y, w: rest[index]!.w, h: rest[index]!.h,
      side: sideOf(node, "source"), drag: nodesDraggable && node.draggable !== false, link: connectable && node.connectable !== false,
    }));
    const held = active.value, now = held === null ? undefined : boxes.value[held];
    const next: Boxes = {};
    for (const { id, ...box } of list) next[id] = id === held && now ? { ...box, x: now.x, y: now.y } : box;
    boxes.value = next;
    order.value = list.map((item) => item.id);
  }, [nodes, rest, sideOf, nodesDraggable, connectable, resync, boxes, order, active]);

  /** The view is still the one a fit left. After a change of size it is fitted again; a view someone moved keeps its centre. */
  const pristine = useRef(false);
  const report = useEvent(() => { pristine.current = false; onViewportChange?.({ x: tx.value, y: ty.value, zoom: scale.value }); });
  const moveTo = useCallback((next: FlowViewport, animate: boolean) => {
    const zoom = clamp(next.zoom, minZoom, maxZoom);
    const still = !animate || reduced;
    tx.value = still ? next.x : springTo(next.x, "settle");
    ty.value = still ? next.y : springTo(next.y, "settle");
    scale.value = still ? zoom : springTo(zoom, "settle");
    onViewportChange?.({ x: next.x, y: next.y, zoom });
  }, [minZoom, maxZoom, reduced, tx, ty, scale, onViewportChange]);

  const fit = useEvent((options?: { padding?: number; animate?: boolean }) => {
    const shown = rest.filter((box) => box.w > 0 && box.h > 0);
    if (!shown.length || !view.width || !view.height) return;
    const padding = options?.padding ?? fitViewOptions?.padding ?? FLOW.fitPadding;
    const left = Math.min(...shown.map((box) => box.x)), top = Math.min(...shown.map((box) => box.y));
    const wide = Math.max(...shown.map((box) => box.x + box.w)) - left, tall = Math.max(...shown.map((box) => box.y + box.h)) - top;
    const zoom = clamp(Math.min((view.width * (1 - 2 * padding)) / wide, (view.height * (1 - 2 * padding)) / tall), minZoom, maxZoom);
    moveTo({ x: (view.width - wide * zoom) / 2 - left * zoom, y: (view.height - tall * zoom) / 2 - top * zoom, zoom }, options?.animate ?? true);
    pristine.current = true;
  });
  const zoomBy = useEvent((factor: number) => {
    const from = scale.value, zoom = clamp(from * factor, minZoom, maxZoom), cx = view.width / 2, cy = view.height / 2;
    moveTo({ x: cx - ((cx - tx.value) * zoom) / from, y: cy - ((cy - ty.value) * zoom) / from, zoom }, true);
    pristine.current = false;
  });

  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current || !fitView || !measured || !view.width) return;
    fitted.current = true;
    fit({ animate: false });
  }, [fitView, measured, view.width, fit]);

  /* Rotation, split view, a keyboard: the canvas has a new size. */
  const sized = useRef(view);
  useEffect(() => {
    const before = sized.current;
    sized.current = view;
    if (!fitted.current || !before.width || !view.width || (before.width === view.width && before.height === view.height)) return;
    if (pristine.current) fit({ animate: false });
    else moveTo({ x: tx.value + (view.width - before.width) / 2, y: ty.value + (view.height - before.height) / 2, zoom: scale.value }, false);
  }, [view, fit, moveTo, tx, ty, scale]);

  const moving = edges.some((edge) => edge.animated ?? defaultEdgeOptions?.animated);
  useEffect(() => {
    if (!moving || reduced) { dash.value = 0; return; }
    dash.value = withRepeat(withTiming(-(FLOW.dash[0] + FLOW.dash[1]), { duration: FLOW.dashTime, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(dash);
  }, [moving, reduced, dash]);

  useImperativeHandle(ref, () => ({
    fitView: (options) => fit(options),
    zoomIn: () => zoomBy(FLOW.zoomStep),
    zoomOut: () => zoomBy(1 / FLOW.zoomStep),
    setViewport: (next, options) => { moveTo(next, options?.animate ?? false); pristine.current = false; },
    getViewport: () => ({ x: tx.value, y: ty.value, zoom: scale.value }),
    toObject: () => ({ nodes: allNodes, edges, viewport: { x: tx.value, y: ty.value, zoom: scale.value } }),
  }), [fit, zoomBy, moveTo, tx, ty, scale, allNodes, edges]);

  const select = useEvent((next: { node: string | null; edge: string | null }) => {
    if (next.node === picked.node && next.edge === picked.edge) return;
    setPicked(next);
    onSelectionChange?.({ nodes: allNodes.filter((node) => node.id === next.node), edges: edges.filter((edge) => edge.id === next.edge) });
  });

  const place = useEvent((id: string, x: number, y: number, dragged: boolean) => {
    const next = allNodes.map((node) => (node.id === id ? { ...node, position: { x, y } } : node));
    setNodes(next);
    // A controlled parent may keep the old list, so the node is put back where the list says it is.
    setResync((count) => count + 1);
    const node = next.find((item) => item.id === id);
    if (dragged && node) onNodeDragStop?.(node);
  });
  const dragStarted = useEvent((id: string) => {
    const node = allNodes.find((item) => item.id === id);
    if (node) onNodeDragStart?.(node);
  });
  const connected = useEvent((source: string, target: string) => onConnect?.({ source, target, sourceHandle: null, targetHandle: null }));

  const kindOf = useCallback((edge: FlowEdge) => KINDS[edge.type ?? defaultEdgeOptions?.type ?? "smoothstep"] ?? "smoothstep", [defaultEdgeOptions?.type]);
  const resolved = useMemo<ResolvedEdge[]>(() => {
    const byId = new Map(nodes.map((node) => [node.id, node]));
    return edges.filter((edge) => !edge.hidden && byId.has(edge.source) && byId.has(edge.target)).map((edge) => {
      const marker = edge.markerEnd === undefined ? defaultEdgeOptions?.markerEnd : edge.markerEnd;
      return {
        edge, kind: kindOf(edge), badge: (edge.type ?? defaultEdgeOptions?.type) === "badge",
        from: sideOf(byId.get(edge.source), "source", edge.sourceHandle), to: sideOf(byId.get(edge.target), "target", edge.targetHandle),
        arrow: marker !== null, animated: Boolean(edge.animated ?? defaultEdgeOptions?.animated),
        selected: Boolean(edge.selected) || picked.edge === edge.id, tone: edge.data?.tone ?? "primary",
      };
    });
  }, [nodes, edges, defaultEdgeOptions, kindOf, sideOf, picked.edge]);

  const tapped = useEvent((x: number, y: number, zoom: number) => {
    const node = [...rest].reverse().find((box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h);
    const found = node ? allNodes.find((item) => item.id === node.id) : undefined;
    if (found) {
      if (elementsSelectable && found.selectable !== false) select({ node: found.id, edge: null });
      onNodePress?.(found);
      return;
    }
    const byId = new Map(rest.map((box) => [box.id, box]));
    const hit = resolved.find(({ edge, kind, from, to }) => {
      const p = anchorOf(byId.get(edge.source)!, from), q = anchorOf(byId.get(edge.target)!, to);
      return distanceToPolyline(x, y, edgePoints(kind, p.x, p.y, from, q.x, q.y, to)) <= FLOW.edgeReach / zoom;
    });
    if (hit) {
      if (elementsSelectable && (hit.edge.selectable ?? defaultEdgeOptions?.selectable) !== false) select({ node: null, edge: hit.edge.id });
      onEdgePress?.(hit.edge);
      return;
    }
    select({ node: null, edge: null });
    onPanePress?.();
  });
  const labelPressed = useCallback((id: string) => {
    const edge = edges.find((item) => item.id === id);
    if (!edge) return;
    if (elementsSelectable) select({ node: null, edge: id });
    onEdgePress?.(edge);
  }, [edges, elementsSelectable, select, onEdgePress]);

  const nodeAction = useCallback((id: string, action: string) => {
    const node = allNodes.find((item) => item.id === id);
    if (!node) return;
    if (action === "activate") {
      if (elementsSelectable && node.selectable !== false) select({ node: id, edge: null });
      onNodePress?.(node);
      return;
    }
    const step = { moveLeft: [-snapGrid[0], 0], moveRight: [snapGrid[0], 0], moveUp: [0, -snapGrid[1]], moveDown: [0, snapGrid[1]] }[action];
    if (step) place(id, node.position.x + step[0]!, node.position.y + step[1]!, false);
  }, [allNodes, elementsSelectable, select, onNodePress, snapGrid, place]);

  const onSize = useCallback((id: string, w: number, h: number) => {
    setSizes((now) => (now[id] && Math.abs(now[id].w - w) < 0.5 && Math.abs(now[id].h - h) < 0.5 ? now : { ...now, [id]: { w, h } }));
  }, []);
  const onHandle = useCallback((id: string, entry: FlowHandleEntry) => {
    setHandles((now) => ({ ...now, [id]: [...(now[id] ?? []), entry] }));
    return () => setHandles((now) => ({ ...now, [id]: (now[id] ?? []).filter((item) => item !== entry) }));
  }, []);

  useAnimatedReaction(() => drop.value, (t) => {
    const id = active.value;
    if (mode.value !== 3 || id === null) return;
    const from = dropFrom.value, to = dropTo.value;
    boxes.value = moveBox(boxes.value, id, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
  });

  const [gridX, gridY] = snapGrid;
  const pan = usePanGesture({
    maxPointers: 2,
    // Under Android's touch slop of 8, so inside a scrolling page the canvas takes the drag before the page starts to move.
    minDistance: 6,
    onBegin: (event) => {
      "worklet";
      cancelAnimation(tx);
      cancelAnimation(ty);
      if (mode.value === 3 && active.value !== null) {
        // A new touch while the last node is still settling: land it at once.
        const id = active.value, to = dropTo.value;
        cancelAnimation(drop);
        boxes.value = moveBox(boxes.value, id, to.x, to.y);
        scheduleOnRN(place, id, to.x, to.y, true);
      }
      mode.value = 0;
      active.value = null;
      moved.value = false;
      const s = scale.value, x = (event.x - tx.value) / s, y = (event.y - ty.value) / s;
      const ids = order.value, all = boxes.value;
      for (let i = ids.length - 1; i >= 0; i--) {
        const id = ids[i]!, box = all[id];
        if (!box || !box.w) continue;
        const inside = x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
        if (box.link) {
          // Inside a small node the handle keeps only a part of it, so the rest still drags the node.
          const at = anchorOf(box, box.side), near = inside ? Math.min(FLOW.handleReach, 0.3 * Math.min(box.w, box.h) * s) : FLOW.handleReach;
          if (Math.hypot(at.x - x, at.y - y) * s <= near) { mode.value = 2; active.value = id; return; }
        }
        if (box.drag && inside) { mode.value = 1; active.value = id; return; }
      }
    },
    onActivate: (event) => {
      "worklet";
      moved.value = true;
      if (mode.value === 1 && active.value !== null) scheduleOnRN(dragStarted, active.value);
      if (mode.value === 2) wire.value = { x: event.x, y: event.y, on: true };
    },
    onUpdate: (event) => {
      "worklet";
      const s = scale.value, id = active.value;
      if (mode.value === 1 && id !== null) {
        const box = boxes.value[id];
        if (box) boxes.value = moveBox(boxes.value, id, box.x + event.changeX / s, box.y + event.changeY / s);
      } else if (mode.value === 2 && id !== null) {
        wire.value = { x: event.x, y: event.y, on: true };
        const x = (event.x - tx.value) / s, y = (event.y - ty.value) / s, ids = order.value, all = boxes.value;
        let found: string | null = null;
        for (let i = ids.length - 1; i >= 0 && found === null; i--) {
          const box = all[ids[i]!];
          if (box && box.link && ids[i] !== id && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) found = ids[i]!;
        }
        over.value = found;
      } else if (panOnDrag) {
        tx.value += event.changeX;
        ty.value += event.changeY;
      }
    },
    onDeactivate: (event) => {
      "worklet";
      const id = active.value;
      if (mode.value === 1 && id !== null) {
        const box = boxes.value[id];
        if (!box) { mode.value = 0; active.value = null; return; }
        const to = snapToGrid ? { x: Math.round(box.x / gridX) * gridX, y: Math.round(box.y / gridY) * gridY } : { x: box.x, y: box.y };
        dropFrom.value = { x: box.x, y: box.y };
        dropTo.value = to;
        mode.value = 3;
        drop.value = 0;
        drop.value = springTo(1, "settle", reduced, 0, (finished) => {
          "worklet";
          if (!finished || mode.value !== 3) return;
          boxes.value = moveBox(boxes.value, id, to.x, to.y);
          mode.value = 0;
          active.value = null;
          scheduleOnRN(place, id, to.x, to.y, true);
        });
        return;
      }
      if (mode.value === 2 && id !== null) {
        if (over.value !== null && !event.canceled) scheduleOnRN(connected, id, over.value);
      } else if (panOnDrag && !reduced && !event.canceled) {
        tx.value = withDecay({ velocity: event.velocityX, deceleration: 0.994 });
        ty.value = withDecay({ velocity: event.velocityY, deceleration: 0.994 });
      }
      scheduleOnRN(report);
    },
    onFinalize: () => {
      "worklet";
      wire.value = { x: 0, y: 0, on: false };
      over.value = null;
      if (mode.value !== 3) { mode.value = 0; active.value = null; }
    },
  });
  const pinch = usePinchGesture({
    enabled: zoomOnPinch,
    onUpdate: (event) => {
      "worklet";
      const next = clamp(scale.value * event.scaleChange, minZoom, maxZoom), ratio = next / scale.value;
      tx.value = event.focalX - (event.focalX - tx.value) * ratio;
      ty.value = event.focalY - (event.focalY - ty.value) * ratio;
      scale.value = next;
    },
    onDeactivate: () => { "worklet"; scheduleOnRN(report); },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      const s = scale.value;
      scheduleOnRN(tapped, (event.x - tx.value) / s, (event.y - ty.value) / s, s);
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch, tap);

  const layer = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value - FLOW.reach * scale.value }, { translateY: ty.value - FLOW.reach * scale.value }, { scale: scale.value }],
  }));
  const wireProps = useAnimatedProps(() => {
    const id = active.value, box = id === null ? undefined : boxes.value[id];
    if (!wire.value.on || !box) return { d: "" };
    const s = scale.value, at = anchorOf(box, box.side);
    return { d: edgeShape("bezier", at.x * s + tx.value, at.y * s + ty.value, box.side, wire.value.x, wire.value.y, box.side === "left" ? "right" : box.side === "right" ? "left" : box.side === "top" ? "bottom" : "top", s, 0).d };
  });

  const corner = useCorner(theme.radius.card);
  const panel = Math.min(theme.radius.segmented, innerRadius(corner, theme.space[3] + 1, theme.radius.xs));
  const quiet = useMemo(() => ({ color: theme.color.text, iconSize: 18 }), [theme]);
  return (
    <View
      testID={testID}
      accessibilityLabel={labels.canvas}
      onLayout={(event) => setView({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
      style={[{ minHeight: 240, overflow: "hidden", borderRadius: corner, backgroundColor: theme.color.surfaceSunken, borderWidth: 1, borderColor: theme.color.borderSubtle }, style]}
    >
      <GestureDetector gesture={gesture} touchAction="none" userSelect="none">
        <View collapsable={false} {...directionProps("ltr")} style={[StyleSheet.absoluteFill, LTR]}>
          {showBackground ? <Background shared={shared} gap={backgroundGap} size={backgroundSize} variant={backgroundVariant} /> : null}
          <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
            {resolved.map((item) => <EdgePath key={item.edge.id} item={item} shared={shared} dash={dash} />)}
            <AnimatedPath animatedProps={wireProps} stroke={theme.color.primarySolid} strokeWidth={FLOW.edge} strokeDasharray={[6, 6]} strokeLinecap="round" fill="none" />
          </Svg>
          <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            {resolved.map((item) => (item.badge && item.edge.data?.label ? <EdgeLabel key={item.edge.id} item={item} shared={shared} onPress={labelPressed} /> : null))}
          </View>
          <Animated.View pointerEvents="box-none" style={[styles.layer, layer]}>
            {nodes.map((node) => (
              <NodeView
                key={node.id} node={node} selected={Boolean(node.selected) || picked.node === node.id} types={nodeTypes}
                shared={shared} active={active} over={over} mode={mode} labels={labels} onSize={onSize} onHandle={onHandle} onAction={nodeAction}
              />
            ))}
          </Animated.View>
        </View>
      </GestureDetector>
      {showControls ? (
        <Surface role="overlay" radius={panel} style={[styles.controls, { margin: theme.space[3] }]}>
          <ContentStyleContext.Provider value={quiet}>
            {([[labels.zoomIn, IconPlus, () => zoomBy(FLOW.zoomStep)], [labels.zoomOut, IconMinus, () => zoomBy(1 / FLOW.zoomStep)], [labels.fitView, IconMaximize, () => fit()]] as const).map(([name, icon, run]) => (
              <Pressable
                key={name} accessibilityRole="button" accessibilityLabel={name} onPress={run} scale="icon" light radius={panel} ringInset
                style={({ pressed, hovered }) => ({ width: FLOW.control, height: FLOW.control, alignItems: "center", justifyContent: "center", backgroundColor: pressed || hovered ? theme.color.surfaceHover : "transparent" })}
              >
                <Icon icon={icon} />
              </Pressable>
            ))}
          </ContentStyleContext.Provider>
        </Surface>
      ) : null}
      {showMiniMap ? <CornerInside outer={corner} gap={theme.space[3] + 1}><MiniMap shared={shared} rest={rest} view={view} label={labels.miniMap} onMove={report} /></CornerInside> : null}
      {children}
    </View>
  );
}

const LTR = { direction: "ltr" } as const;
const EMPTY: FlowEdge[] = [];
const EMPTY_NODES: FlowNode[] = [];
const GRID: [number, number] = [FLOW.grid, FLOW.grid];

const styles = StyleSheet.create({
  origin: { position: "absolute", left: 0, top: 0 },
  layer: { position: "absolute", left: 0, top: 0, width: 2 * FLOW.reach, height: 2 * FLOW.reach, transformOrigin: "left top" },
  controls: { position: "absolute", bottom: 0, start: 0 },
  map: { position: "absolute", bottom: 0, end: 0 },
});
