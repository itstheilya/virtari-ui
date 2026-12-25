import { createContext, useContext } from "react";

import type { DropEdge } from "../utils/reorder";
import type { DataTableRowMove, RowMoveTarget } from "../utils/reorder";

export type DragData =
  | { type: "column"; id: string }
  | { type: "row"; id: string };

export interface MoveContextValue {
  /** Move a column one place, or next to another one. */
  moveColumnTo: (id: string, target: string, edge: DropEdge) => void;
  moveRow: (id: string, target: RowMoveTarget) => DataTableRowMove | undefined;
  onRowReorder: boolean;
}

export const MoveContext = createContext<MoveContextValue | null>(null);

export function useMoves(): MoveContextValue {
  const moves = useContext(MoveContext);
  if (!moves) {
    throw new Error("DataTable drag parts must be used inside <DataTableDndProvider>.");
  }
  return moves;
}
