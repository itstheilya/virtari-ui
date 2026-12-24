import { useCallback, type Dispatch, type SetStateAction } from "react";
import { useReactFlow, type Edge, type Node } from "@xyflow/react";

export interface UseFlowPersistenceOptions<
  NodeType extends Node = Node,
  EdgeType extends Edge = Edge,
> {
  setEdges: Dispatch<SetStateAction<EdgeType[]>>;
  setNodes: Dispatch<SetStateAction<NodeType[]>>;
  storageKey: string;
}

export function useFlowPersistence<
  NodeType extends Node = Node,
  EdgeType extends Edge = Edge,
>({
  setEdges,
  setNodes,
  storageKey,
}: UseFlowPersistenceOptions<NodeType, EdgeType>) {
  const reactFlow = useReactFlow<NodeType, EdgeType>();

  const save = useCallback(() => {
    if (typeof window === "undefined") return false;
    try {
      const snapshot = reactFlow.toObject();
      window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
      return true;
    } catch {
      // Storage can be full or blocked.
      return false;
    }
  }, [reactFlow, storageKey]);

  const restore = useCallback(async () => {
    if (typeof window === "undefined") return false;
    let snapshot: {
      edges?: EdgeType[];
      nodes?: NodeType[];
      viewport?: { x?: number; y?: number; zoom?: number };
    } | null;

    try {
      snapshot = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
    } catch {
      return false;
    }

    if (!snapshot || !Array.isArray(snapshot.nodes)) return false;

    setNodes(snapshot.nodes);
    setEdges(Array.isArray(snapshot.edges) ? snapshot.edges : []);
    await reactFlow.setViewport({
      x: snapshot.viewport?.x ?? 0,
      y: snapshot.viewport?.y ?? 0,
      zoom: snapshot.viewport?.zoom ?? 1,
    });
    return true;
  }, [reactFlow, setEdges, setNodes, storageKey]);

  const clear = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Storage can be blocked.
    }
  }, [storageKey]);

  return { clear, restore, save };
}
