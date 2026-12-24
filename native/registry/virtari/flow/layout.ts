import type { FlowEdge, FlowNode, FlowPosition } from "./types";

export type FlowLayoutDirection = "TB" | "BT" | "LR" | "RL";

export interface LayoutElementsOptions {
  /** Used for a node that has not been measured. */
  defaultHeight?: number;
  defaultWidth?: number;
  direction?: FlowLayoutDirection;
  /** Space between layers. Nodes in one layer sit a little closer. */
  spacing?: number;
}

const SIDES: Record<FlowLayoutDirection, { sourcePosition: FlowPosition; targetPosition: FlowPosition }> = {
  LR: { sourcePosition: "right", targetPosition: "left" },
  RL: { sourcePosition: "left", targetPosition: "right" },
  TB: { sourcePosition: "bottom", targetPosition: "top" },
  BT: { sourcePosition: "top", targetPosition: "bottom" },
};

function layers<N extends FlowNode>(nodes: N[], edges: FlowEdge[]): N[][] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const incoming = new Map(nodes.map((node) => [node.id, 0]));
  const outgoing = new Map(nodes.map((node) => [node.id, [] as string[]]));
  for (const edge of edges) {
    if (!byId.has(edge.source) || !byId.has(edge.target)) continue;
    incoming.set(edge.target, incoming.get(edge.target)! + 1);
    outgoing.get(edge.source)!.push(edge.target);
  }
  const level = new Map<string, number>();
  const queue = nodes.filter((node) => incoming.get(node.id) === 0);
  for (const root of queue) level.set(root.id, 0);
  for (let node = queue.shift(); node; node = queue.shift()) {
    const next = level.get(node.id)! + 1;
    for (const target of outgoing.get(node.id)!) {
      level.set(target, Math.max(level.get(target) ?? 0, next));
      incoming.set(target, incoming.get(target)! - 1);
      if (incoming.get(target) === 0) queue.push(byId.get(target)!);
    }
  }
  // Nodes on a cycle never reach zero incoming edges. Each gets a layer of its own at the end.
  let last = Math.max(0, ...level.values());
  const grouped = new Map<number, N[]>();
  for (const node of nodes) {
    const at = level.get(node.id) ?? ++last;
    grouped.set(at, [...(grouped.get(at) ?? []), node]);
  }
  return [...grouped.entries()].sort((a, b) => a[0] - b[0]).map(([, bucket]) => bucket);
}

/**
 * Places nodes in layers by how far they are from a root. It is a simple
 * placement, not a crossing-minimizing layout. The same call and result as on
 * the web, promise included.
 */
export async function layoutElements<N extends FlowNode = FlowNode, E extends FlowEdge = FlowEdge>(
  nodes: N[], edges: E[],
  { defaultHeight = 144, defaultWidth = 304, direction = "LR", spacing = 48 }: LayoutElementsOptions = {},
): Promise<{ nodes: N[]; edges: E[] }> {
  const positions = new Map<string, { x: number; y: number }>();
  const gap = Math.max(28, Math.round(spacing * 0.6));
  const horizontal = direction === "LR" || direction === "RL";
  const width = (node: N) => node.measured?.width ?? node.width ?? defaultWidth;
  const height = (node: N) => node.measured?.height ?? node.height ?? defaultHeight;
  let lane = 0;
  for (const layer of layers(nodes, edges)) {
    let stack = 0;
    for (const node of layer) {
      positions.set(node.id, horizontal
        ? { x: direction === "RL" ? -lane - width(node) : lane, y: stack }
        : { x: stack, y: direction === "BT" ? -lane - height(node) : lane });
      stack += (horizontal ? height(node) : width(node)) + gap;
    }
    lane += Math.max(...layer.map(horizontal ? width : height)) + spacing;
  }
  return { edges, nodes: nodes.map((node) => ({ ...node, ...SIDES[direction], position: positions.get(node.id) ?? node.position })) };
}
