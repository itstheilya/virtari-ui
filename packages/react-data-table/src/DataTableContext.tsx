import { createContext, useContext, useId, useMemo, useRef } from "react";
import type { MutableRefObject, ReactNode } from "react";
import type { Row, Table } from "@tanstack/react-table";

import type {
  DataTableBorderMode,
  DataTableInteractionMode,
  DataTableMode,
  DataTableServerRequestState,
  DataTableSize,
  DataTableViewMode,
  DataTableVirtualizationOptions,
} from "./types";
import type { DataTableLabels } from "./labels";

export interface DataTableContextValue<TData = unknown> {
  table: Table<TData>;
  size: DataTableSize;
  interactionMode: DataTableInteractionMode;
  bordered: DataTableBorderMode;
  striped: boolean;
  stickyHeader: boolean;
  mode: DataTableMode;
  virtualization: false | DataTableVirtualizationOptions;
  columnResizeMode: "onChange" | "onEnd";
  tableId: string;
  scrollRef: MutableRefObject<HTMLDivElement | null>;
  rootRef: MutableRefObject<HTMLDivElement | null>;
  rowCount: number | undefined;
  /** The view on screen. `auto` is already resolved here. */
  viewMode: DataTableViewMode;
  labels: DataTableLabels;
  columnMenu: boolean;
  setViewMode: (mode: DataTableViewMode) => void;
  onCellEdit?: (
    row: Row<TData>,
    columnId: string,
    nextValue: unknown,
  ) => void | Promise<void>;
  onDataRequest?: (state: DataTableServerRequestState) => void;
}

/** The part that stays the same while rows are selected, sorted or resized.
 * Cells read only this, so a change in one row does not render the others. */
export interface DataTableStaticValue {
  interactionMode: DataTableInteractionMode;
  labels: DataTableLabels;
  /** Row where a Shift selection starts. */
  selectionAnchor: MutableRefObject<string | null>;
  onCellEdit: MutableRefObject<
    | ((row: Row<unknown>, columnId: string, nextValue: unknown) => void | Promise<void>)
    | undefined
  >;
}

const DataTableStaticCtx = createContext<DataTableStaticValue | null>(null);

const DataTableCtx = createContext<DataTableContextValue<unknown> | null>(null);

export interface DataTableProviderProps<TData>
  extends Omit<DataTableContextValue<TData>, "tableId" | "scrollRef" | "rootRef"> {
  id?: string;
  children: ReactNode;
}

export function DataTableProvider<TData>({
  id,
  children,
  ...rest
}: DataTableProviderProps<TData>) {
  const autoId = useId();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selectionAnchor = useRef<string | null>(null);
  const onCellEdit = useRef(rest.onCellEdit as DataTableContextValue["onCellEdit"]);
  onCellEdit.current = rest.onCellEdit as DataTableContextValue["onCellEdit"];
  const { interactionMode, labels } = rest;
  const staticValue = useMemo<DataTableStaticValue>(
    () => ({ interactionMode, labels, selectionAnchor, onCellEdit }),
    [interactionMode, labels],
  );
  const tableState = rest.table.getState();
  const value = useMemo<DataTableContextValue<TData>>(
    () => ({
      ...rest,
      tableId: id ?? `vds-data-table-${autoId}`,
      scrollRef,
      rootRef,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      rest.table,
      rest.size,
      rest.interactionMode,
      rest.bordered,
      rest.striped,
      rest.stickyHeader,
      rest.mode,
      rest.virtualization,
      rest.columnResizeMode,
      rest.rowCount,
      rest.viewMode,
      rest.setViewMode,
      rest.labels,
      rest.columnMenu,
      rest.onCellEdit,
      rest.onDataRequest,
      tableState.sorting,
      tableState.columnFilters,
      tableState.globalFilter,
      tableState.rowSelection,
      tableState.columnSizing,
      tableState.columnSizingInfo,
      tableState.columnOrder,
      tableState.columnPinning,
      tableState.columnVisibility,
      tableState.pagination,
      tableState.grouping,
      tableState.expanded,
      tableState.rowPinning,
      id,
      autoId,
    ],
  );

  return (
    <DataTableStaticCtx.Provider value={staticValue}>
      <DataTableCtx.Provider value={value as DataTableContextValue<unknown>}>
        {children}
      </DataTableCtx.Provider>
    </DataTableStaticCtx.Provider>
  );
}

export function useDataTableContext<TData = unknown>(): DataTableContextValue<
  TData
> {
  const ctx = useContext(DataTableCtx);
  if (!ctx) {
    throw new Error(
      "useDataTableContext must be used inside <DataTable.Root>.",
    );
  }
  return ctx as DataTableContextValue<TData>;
}

export function useDataTableStatic(): DataTableStaticValue {
  const ctx = useContext(DataTableStaticCtx);
  if (!ctx) {
    throw new Error("DataTable parts must be used inside <DataTable.Root>.");
  }
  return ctx;
}
