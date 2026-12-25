import { createContext, useCallback, useContext, useRef, useSyncExternalStore } from "react";
import type { ViewRef } from "@virtari-packages/native-utils";
import type { DropEdge } from "./reorder";

type Kind = "row" | "column";
interface Box { id: string; x: number; y: number; width: number; height: number }
interface Drop { id: string; edge: DropEdge }

/** The part of the table a finger asks for, among the boxes measured when the drag began. */
export function locate(boxes: Box[], x: number, y: number, kind: Kind, rtl: boolean): (Drop & { beside: boolean }) | undefined {
  // Cards that stand side by side are read along the line, like columns.
  const beside = kind === "column" || boxes.some((box, i) => i > 0 && Math.abs(box.y - boxes[i - 1]!.y) < 1);
  let best: Box | undefined, distance = Infinity;
  for (const box of boxes) {
    const dy = kind === "column" ? 0 : Math.max(box.y - y, y - box.y - box.height, 0);
    const dx = beside ? Math.max(box.x - x, x - box.x - box.width, 0) : 0;
    const away = dy * 10 + dx;
    if (away < distance) { distance = away; best = box; }
  }
  if (!best) return undefined;
  const first = beside ? (x < best.x + best.width / 2) !== rtl : y < best.y + best.height / 2;
  return { id: best.id, edge: first ? "before" : "after", beside };
}

export type DragMark = "" | "lifted" | "before" | "after" | "before-beside" | "after-beside";

/**
 * What is being dragged and where it would land. Rows and headings listen for their own mark only,
 * so a drag draws two rows again for each step, however many the table has.
 */
export function createDragStore() {
  const parts = new Map<string, ViewRef>();
  const listeners = new Set<() => void>();
  let kind: Kind | null = null, active = "", drop: (Drop & { beside: boolean }) | undefined, boxes: Box[] = [], turn = 0;
  const tell = () => listeners.forEach((listener) => listener());
  const key = (of: Kind, id: string) => `${of}:${id}`;
  return {
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    attach: (of: Kind, id: string, view: ViewRef | null) => { if (view) parts.set(key(of, id), view); else parts.delete(key(of, id)); },
    mark: (of: Kind, id: string): DragMark => {
      if (kind !== of) return "";
      if (id === active) return "lifted";
      if (drop?.id !== id) return "";
      return drop.beside ? `${drop.edge}-beside` : drop.edge;
    },
    begin: (of: Kind, id: string, peers: string[]) => {
      kind = of; active = id; drop = undefined; boxes = [];
      const mine = ++turn;
      const measured: (Box | undefined)[] = [];
      peers.forEach((peer, index) => parts.get(key(of, peer))?.measureInWindow((x, y, width, height) => {
        if (mine !== turn || !width || !height) return;
        measured[index] = { id: peer, x, y, width, height };
        boxes = measured.filter((box) => box !== undefined);
      }));
      tell();
    },
    follow: (x: number, y: number, rtl: boolean) => {
      if (!kind) return;
      const next = locate(boxes, x, y, kind, rtl);
      if (next?.id === drop?.id && next?.edge === drop?.edge) return;
      drop = next;
      tell();
    },
    /** Ends the drag and says where the part was let go. */
    end: (): Drop | undefined => {
      const landed = drop && drop.id !== active ? drop : undefined;
      kind = null; drop = undefined; turn++;
      tell();
      return landed;
    },
  };
}
export type DragStore = ReturnType<typeof createDragStore>;

export const DragContext = createContext<{
  store: DragStore;
  /** Shows the name under the finger, at a point of the window. */
  lift: (label: string, x: number, y: number) => void;
  carry: (x: number, y: number) => void;
  drop: () => void;
} | null>(null);
export const useDrag = () => useContext(DragContext)!;

const quiet = () => () => {};
/** Makes a view a place to land, and tells it how it is marked. */
export function useDragPart(kind: Kind, id: string, enabled: boolean) {
  const { store } = useDrag();
  const read = () => (enabled ? store.mark(kind, id) : "");
  const mark = useSyncExternalStore(enabled ? store.subscribe : quiet, read, read);
  const ref = useCallback((view: ViewRef | null) => { if (enabled) store.attach(kind, id, view); }, [store, kind, id, enabled]);
  return { mark, ref };
}

/** Browsers report a press when a drag that began on the part ends. */
export function useJustDragged() {
  const at = useRef(0);
  return { note: () => { at.current = Date.now(); }, recent: () => Date.now() - at.current < 120 };
}
