import { useCallback, type RefObject } from "react";
import type { FlowCanvasHandle } from "./FlowCanvas";
import type { FlowEdge, FlowNode } from "./types";

/** Anything with these three methods: AsyncStorage, MMKV behind a wrapper, or `localStorage` on web. */
export interface FlowStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

export interface UseFlowPersistenceOptions {
  /** The ref given to `FlowCanvas`. */
  flow: RefObject<FlowCanvasHandle | null>;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: FlowEdge[]) => void;
  storageKey: string;
  storage: FlowStorage;
}

/** Saves and restores nodes, edges and viewport as the JSON the web package writes. Each call resolves to false when it could not do its work. */
export function useFlowPersistence({ flow, setNodes, setEdges, storageKey, storage }: UseFlowPersistenceOptions) {
  const save = useCallback(async () => {
    const snapshot = flow.current?.toObject();
    if (!snapshot) return false;
    try { await storage.setItem(storageKey, JSON.stringify(snapshot)); return true; } catch { return false; }
  }, [flow, storage, storageKey]);

  const restore = useCallback(async () => {
    try {
      const raw = await storage.getItem(storageKey);
      if (!raw) return false;
      const snapshot = JSON.parse(raw) as { nodes?: FlowNode[]; edges?: FlowEdge[]; viewport?: { x?: number; y?: number; zoom?: number } };
      if (!Array.isArray(snapshot.nodes)) return false;
      setNodes(snapshot.nodes);
      setEdges(Array.isArray(snapshot.edges) ? snapshot.edges : []);
      flow.current?.setViewport({ x: snapshot.viewport?.x ?? 0, y: snapshot.viewport?.y ?? 0, zoom: snapshot.viewport?.zoom ?? 1 });
      return true;
    } catch {
      return false;
    }
  }, [flow, storage, storageKey, setNodes, setEdges]);

  const clear = useCallback(async () => {
    try { await storage.removeItem(storageKey); return true; } catch { return false; }
  }, [storage, storageKey]);

  return { save, restore, clear };
}
