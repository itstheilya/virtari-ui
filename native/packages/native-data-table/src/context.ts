import { createContext, useContext } from "react";
import type { TableMetrics } from "@virtari-packages/native-table";
import type { IconComponent } from "@virtari-packages/native-icons";
import type { ActionColor } from "./DataTable.tokens";
import type { DropEdge } from "./reorder";
import type { DataTableLabels } from "./labels";
import type {
  DataTableBorderMode, DataTableInstance, DataTableMode, DataTableSize, DataTableViewMode, DataTableVirtualizationOptions, Row,
} from "./types";

export interface RowAction {
  id: string;
  label: string;
  icon?: IconComponent;
  color?: ActionColor;
  onPress: () => void;
}
export interface RowActions { start?: RowAction[]; end?: RowAction[] }

export interface DataTableContextValue<TData> {
  table: DataTableInstance<TData>;
  size: DataTableSize;
  metrics: TableMetrics;
  bordered: DataTableBorderMode;
  striped: boolean;
  mode: DataTableMode;
  virtualization: false | DataTableVirtualizationOptions;
  columnResizeMode: "onChange" | "onEnd";
  columnReorder: boolean;
  labels: DataTableLabels;
  viewMode: DataTableViewMode;
  setViewMode: (mode: DataTableViewMode) => void;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  /** Asks for more rows, once for each last row. */
  loadMore: () => void;
  rowLabel: (row: Row<TData>) => string;
}

/** What rows read. It stays the same while state changes, so selecting one row does not draw the others. */
export interface RowSettings<TData> extends Pick<DataTableContextValue<TData>, "metrics" | "labels" | "bordered" | "striped" | "rowLabel"> {
  getTable: () => DataTableInstance<TData>;
  onRowPress?: (row: Row<TData>) => void;
  swipeActions?: (row: Row<TData>) => RowActions;
  /** Opens a row's actions as a menu at a point of the window. */
  openActions: (row: Row<TData>, point: { x: number; y: number }) => void;
  onCellEdit?: (row: Row<TData>, columnId: string, nextValue: string | number) => void | Promise<void>;
  /** Moves a row next to another one. Undefined when rows cannot be moved. */
  onRowMove?: (row: Row<TData>, target: string, edge: DropEdge) => void;
  /** Sorting decides the order, so rows cannot be moved now. */
  rowsStay: boolean;
}

// Parts are generic only at the edge: a context cannot be.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DataTableContext = createContext<DataTableContextValue<any> | null>(null);

/** The table and its settings, for your own parts inside `DataTable.Root`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useDataTableContext<TData = any>(): DataTableContextValue<TData> {
  const context = useContext(DataTableContext);
  if (!context) throw new Error("Virtari DataTable: this part must be inside DataTable.Root.");
  return context;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const RowSettingsContext = createContext<RowSettings<any> | null>(null);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useRowSettings<TData = any>(): RowSettings<TData> {
  const context = useContext(RowSettingsContext);
  if (!context) throw new Error("Virtari DataTable: this part must be inside DataTable.Root.");
  return context;
}
