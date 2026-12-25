import { createContext, useContext } from "react";
import type { ComponentType, HTMLAttributes, MutableRefObject, ReactElement, Ref } from "react";
import type { Row } from "@tanstack/react-table";

import type { DataTableHeaderCellProps } from "./DataTable";

export interface DataTableRowDragBinding {
  ref: Ref<HTMLElement>;
  props: HTMLAttributes<HTMLElement>;
}

/** What `/dnd` lends to the views, so the core never imports the drag library. */
export interface DataTableDragSlots {
  columns: boolean;
  rows: boolean;
  HeaderCell: ComponentType<DataTableHeaderCellProps>;
  /** Makes a whole card or list item draggable. */
  RowItem: ComponentType<{
    row: Row<unknown>;
    children: (binding: DataTableRowDragBinding) => ReactElement;
  }>;
  RowHandle: ComponentType<{ row: Row<unknown>; inItem?: boolean }>;
  /** Filled by the cards on the board: the lanes a card can be dropped in. */
  board: MutableRefObject<BoardInfo | null>;
}

export const DataTableDragContext = createContext<DataTableDragSlots | null>(null);

export function useDataTableDrag(): DataTableDragSlots | null {
  return useContext(DataTableDragContext);
}

/** The board a card belongs to. Read by the drag code when a card is dropped. */
export interface BoardLaneInfo {
  key: string;
  value: unknown;
  label: string;
}
export interface BoardInfo {
  columnId: string;
  lanes: BoardLaneInfo[];
}
export const DataTableBoardContext = createContext<BoardInfo | null>(null);
