import { createRef } from "react";
import { act, fireEvent, render, renderHook, screen } from "@virtari-packages/native-test";
import {
  FlowCanvas, FlowHandle, FlowNodeShell, FlowNodeTitle, edgeShape, layoutElements, useFlowPersistence,
  type FlowCanvasHandle, type FlowEdge, type FlowNode, type FlowStorage,
} from "../src";

const nodes: FlowNode[] = [
  { id: "a", position: { x: 0, y: 0 }, data: { label: "Start" } },
  { id: "b", position: { x: 0, y: 120 }, data: { label: "End" }, draggable: false },
];
const edges: FlowEdge[] = [{ id: "ab", source: "a", target: "b", type: "badge", data: { label: "then", tone: "success" } }];

const layout = (width: number, height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height } } });

test("nodes are named, selectable and movable without a gesture", async () => {
  const onNodesChange = jest.fn();
  const onSelectionChange = jest.fn();
  await render(<FlowCanvas nodes={nodes} edges={edges} onNodesChange={onNodesChange} onSelectionChange={onSelectionChange} labels={{ moveRight: "Nach rechts" }} />);
  const start = screen.getByLabelText("Start");
  expect(start.props.accessibilityActions.map((action: { label: string }) => action.label)).toEqual(["Select", "Move left", "Nach rechts", "Move up", "Move down"]);
  expect(screen.getByLabelText("End").props.accessibilityActions).toHaveLength(1);

  await fireEvent(start, "accessibilityAction", { nativeEvent: { actionName: "moveRight" } });
  expect(onNodesChange).toHaveBeenCalledWith([{ ...nodes[0], position: { x: 24, y: 0 } }, nodes[1]]);

  await fireEvent(start, "accessibilityAction", { nativeEvent: { actionName: "activate" } });
  expect(onSelectionChange).toHaveBeenLastCalledWith({ nodes: [nodes[0]], edges: [] });
  expect(screen.getByLabelText("Start").props.accessibilityState).toEqual({ selected: true });
});

test("a badge edge's label is a button that selects the edge", async () => {
  const onEdgePress = jest.fn();
  await render(<FlowCanvas nodes={nodes} edges={edges} onEdgePress={onEdgePress} />);
  await fireEvent.press(screen.getByRole("button", { name: "then" }));
  expect(onEdgePress).toHaveBeenCalledWith(edges[0]);
  expect(screen.getByRole("button", { name: "then", selected: true })).toBeTruthy();
});

test("fits the nodes once measured, and the controls zoom", async () => {
  const flow = createRef<FlowCanvasHandle>();
  const onViewportChange = jest.fn();
  await render(<FlowCanvas ref={flow} nodes={nodes} edges={edges} onViewportChange={onViewportChange} testID="canvas" fitViewOptions={{ padding: 0 }} maxZoom={4} />);
  await fireEvent(screen.getByTestId("canvas"), "layout", layout(400, 400));
  await fireEvent(screen.getByTestId("flow-node-a"), "layout", layout(100, 40));
  await fireEvent(screen.getByTestId("flow-node-b"), "layout", layout(100, 40));
  // 100 by 160 of nodes in 400 by 400: the height decides.
  expect(onViewportChange).toHaveBeenLastCalledWith({ x: 75, y: 0, zoom: 2.5 });

  await fireEvent.press(screen.getByRole("button", { name: "Zoom out" }));
  expect(onViewportChange.mock.lastCall[0].zoom).toBeCloseTo(2.5 / 1.3);
  await fireEvent.press(screen.getByRole("button", { name: "Fit view" }));
  expect(onViewportChange).toHaveBeenLastCalledWith({ x: 75, y: 0, zoom: 2.5 });
  expect(flow.current?.toObject().nodes).toBe(nodes);
});

test("custom nodes render in the shell and hidden nodes take their edges with them", async () => {
  const Card = ({ data }: { data: { title: string } }) => (
    <FlowNodeShell tone="info"><FlowHandle type="target" /><FlowNodeTitle>{data.title}</FlowNodeTitle><FlowHandle type="source" id="out" position="right" /></FlowNodeShell>
  );
  await render(
    <FlowCanvas
      nodeTypes={{ card: Card }}
      defaultNodes={[{ id: "a", type: "card", position: { x: 0, y: 0 }, data: { title: "Billing" } }, { ...nodes[1]!, hidden: true }]}
      edges={[{ ...edges[0]!, sourceHandle: "out" }]}
      showControls={false}
    />,
  );
  expect(screen.getByText("Billing")).toBeTruthy();
  expect(screen.queryByLabelText("End")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});

test("edge paths start and end on the anchors", () => {
  for (const kind of ["bezier", "smoothstep", "step", "straight"] as const) {
    const shape = edgeShape(kind, 10, 20, "bottom", 110, 220, "top", 1, 9);
    expect(shape.d.startsWith("M10 20")).toBe(true);
    expect(shape.d.endsWith("110 220")).toBe(true);
    expect(shape.arrow.startsWith("M110 220")).toBe(true);
    expect(shape.y).toBeCloseTo(120);
  }
  // A target behind the source is routed around, never through the node.
  expect(edgeShape("step", 0, 100, "bottom", 0, 0, "top", 1, 0).d).toBe("M0 100L0 124L0 124L0 -24L0 -24L0 0");
});

test("layoutElements places layers along the direction and sets the handle sides", async () => {
  const graph: FlowNode[] = ["a", "b", "c"].map((id) => ({ id, position: { x: 0, y: 0 }, data: {}, width: 100, height: 40 }));
  const links: FlowEdge[] = [{ id: "1", source: "a", target: "b" }, { id: "2", source: "a", target: "c" }];
  const { nodes: laid } = await layoutElements(graph, links, { direction: "LR", spacing: 50 });
  expect(laid.map((node) => node.position)).toEqual([{ x: 0, y: 0 }, { x: 150, y: 0 }, { x: 150, y: 70 }]);
  expect(laid[0]).toMatchObject({ sourcePosition: "right", targetPosition: "left" });
});

test("persistence saves the web's snapshot shape and survives bad data", async () => {
  const kept = new Map<string, string>();
  const storage: FlowStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => { kept.set(key, value); }, removeItem: (key) => { kept.delete(key); } };
  const flow = createRef<FlowCanvasHandle>();
  await render(<FlowCanvas ref={flow} nodes={nodes} edges={edges} fitView={false} defaultViewport={{ x: 5, y: 6, zoom: 1.25 }} />);
  const setNodes = jest.fn(), setEdges = jest.fn();
  const { result } = await renderHook(() => useFlowPersistence({ flow, setNodes, setEdges, storageKey: "graph", storage }));

  expect(await result.current.save()).toBe(true);
  expect(JSON.parse(kept.get("graph")!)).toEqual({ nodes, edges, viewport: { x: 5, y: 6, zoom: 1.25 } });
  await act(async () => { expect(await result.current.restore()).toBe(true); });
  expect(setNodes).toHaveBeenCalledWith(nodes);

  kept.set("graph", "{not json");
  expect(await result.current.restore()).toBe(false);
  await result.current.clear();
  expect(await result.current.restore()).toBe(false);
});

test("a fitted view is fitted again after a rotation, and a moved view keeps its centre", async () => {
  const flow = createRef<FlowCanvasHandle>();
  const onViewportChange = jest.fn();
  await render(<FlowCanvas ref={flow} nodes={nodes} edges={edges} onViewportChange={onViewportChange} testID="canvas" fitViewOptions={{ padding: 0 }} maxZoom={4} />);
  const size = (width: number, height: number) => fireEvent(screen.getByTestId("canvas"), "layout", layout(width, height));
  await size(400, 400);
  await fireEvent(screen.getByTestId("flow-node-a"), "layout", layout(100, 40));
  await fireEvent(screen.getByTestId("flow-node-b"), "layout", layout(100, 40));
  await size(800, 320);
  expect(onViewportChange).toHaveBeenLastCalledWith({ x: 300, y: 0, zoom: 2 });
  await act(async () => flow.current!.setViewport({ x: 10, y: 20, zoom: 1 }));
  await size(400, 400);
  expect(onViewportChange).toHaveBeenLastCalledWith({ x: -190, y: 60, zoom: 1 });
});
