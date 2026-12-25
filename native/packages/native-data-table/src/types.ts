import type { ReactNode } from "react";
import type { TableAlign } from "@virtari-packages/native-table";

export type Updater<T> = T | ((current: T) => T);

export type SortingState = { id: string; desc: boolean }[];
export type ColumnFiltersState = { id: string; value: unknown }[];
export type RowSelectionState = Record<string, boolean>;
export type VisibilityState = Record<string, boolean>;
export type ColumnSizingState = Record<string, number>;
export type ColumnOrderState = string[];
/** The web table pins `left` and `right`. Here the names follow the reading direction. */
export interface ColumnPinningState { start?: string[]; end?: string[] }
export interface PaginationState { pageIndex: number; pageSize: number }

export type DataTableSize = "sm" | "md" | "lg";
export type DataTableBorderMode = "none" | "rows" | "grid";
export type DataTableMode = "client" | "server";
/** `cards` draws a card per row, `list` a compact item per row. `auto` draws cards while the space is narrower than `narrowWidth`, and the table above it. */
export type DataTableViewMode = "table" | "cards" | "list" | "auto";
/** Place of a column on a card and in the list. */
export type DataTableCardPlacement = "title" | "subtitle" | "badge" | "field" | "corner" | "hidden";
export interface DataTableVirtualizationOptions {
  /** Expected row height, to decide how many rows to draw first. Default 48. */
  estimateRowSize?: number;
  /** Rows kept ready above and below the visible ones. Default 12. */
  overscan?: number;
}

/* Rows of different shapes share one context, so a column's own value type is not tracked. */
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface CellContext<TData, TValue = any> {
  table: DataTableInstance<TData>;
  row: Row<TData>;
  column: Column<TData>;
  cell: Cell<TData, TValue>;
  getValue: () => TValue;
}
export interface HeaderContext<TData> {
  table: DataTableInstance<TData>;
  column: Column<TData>;
}

export type SortingFn<TData> = (a: Row<TData>, b: Row<TData>, columnId: string) => number;
export type FilterFn<TData> = (row: Row<TData>, columnId: string, value: any) => boolean;
export type BuiltInFilterFn = "includesString" | "equals" | "arrIncludesSome" | "inNumberRange";

export interface ColumnDef<TData, TValue = any> {
  /** Needed when there is no `accessorKey`. */
  id?: string;
  /** Property to read. Dots reach into nested objects. */
  accessorKey?: (keyof TData & string) | (string & {});
  accessorFn?: (original: TData, index: number) => TValue;
  header?: ReactNode | ((context: HeaderContext<TData>) => ReactNode);
  cell?: ReactNode | ((context: CellContext<TData, TValue>) => ReactNode);
  footer?: ReactNode | ((context: HeaderContext<TData>) => ReactNode);
  /** The column's name in plain words, for menus, cards and screen readers. Default is a string `header`, then the id. */
  label?: string;
  size?: number;
  minSize?: number;
  maxSize?: number;
  align?: TableAlign;
  /** Figures of equal width, aligned to the end. */
  numeric?: boolean;
  /** Lets text take more than one line. */
  wrap?: boolean;
  enableSorting?: boolean;
  sortingFn?: SortingFn<TData>;
  /** First tap sorts descending. Default: text starts ascending, everything else descending. */
  sortDescFirst?: boolean;
  enableColumnFilter?: boolean;
  enableGlobalFilter?: boolean;
  filterFn?: BuiltInFilterFn | FilterFn<TData>;
  enableHiding?: boolean;
  enableResizing?: boolean;
  /** With `columnReorder` on the root: whether the column can be moved. Default: every column with data. */
  enableReordering?: boolean;
  /** The cell holds its own controls. Screen readers then reach them, instead of one name for the row. */
  interactive?: boolean;
  /** Place on a card and in the list. The first data column is the title, a column without data goes to the corner, others are label and value. */
  card?: DataTableCardPlacement;
}

export interface Column<TData> {
  id: string;
  columnDef: ColumnDef<TData>;
  /** Plain words. */
  label: string;
  hasValue: boolean;
  getSize: () => number;
  getCanSort: () => boolean;
  getIsSorted: () => false | "asc" | "desc";
  /** Goes through the first direction, the other one, then none. `multi` keeps the other sorted columns. */
  toggleSorting: (desc?: boolean, multi?: boolean) => void;
  clearSorting: () => void;
  getFilterValue: () => unknown;
  setFilterValue: (value: unknown) => void;
  getIsFiltered: () => boolean;
  /** Distinct values with their counts, before filtering. */
  getFacetedUniqueValues: () => Map<unknown, number>;
  getCanHide: () => boolean;
  getIsVisible: () => boolean;
  toggleVisibility: (visible?: boolean) => void;
  getIsPinned: () => false | "start" | "end";
  pin: (edge: false | "start" | "end") => void;
  getCanResize: () => boolean;
  getCanReorder: () => boolean;
  resetSize: () => void;
}

export interface Row<TData> {
  id: string;
  /** Place in `data`, not on screen. */
  index: number;
  original: TData;
  getValue: <T = any>(columnId: string) => T;
  getIsSelected: () => boolean;
  toggleSelected: (selected?: boolean) => void;
}
export interface Cell<TData, TValue = any> {
  id: string;
  row: Row<TData>;
  column: Column<TData>;
  getValue: () => TValue;
}
export interface RowModel<TData> { rows: Row<TData>[] }

export interface DataTableState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
  rowSelection: RowSelectionState;
  columnSizing: ColumnSizingState;
  columnOrder: ColumnOrderState;
  columnPinning: ColumnPinningState;
  columnVisibility: VisibilityState;
  pagination: PaginationState;
}

export type DataTableStatePairs =
  & { [K in keyof DataTableState]?: DataTableState[K] }
  & { [K in keyof DataTableState as `default${Capitalize<K>}`]?: DataTableState[K] }
  & { [K in keyof DataTableState as `on${Capitalize<K>}Change`]?: (state: DataTableState[K]) => void };

export interface DataTableOptions<TData> extends DataTableStatePairs {
  columns: ColumnDef<TData>[];
  data: TData[];
  /** Identity of a row across sorting, pages and reloads. Without it the place in `data` is used. */
  getRowId?: (original: TData, index: number) => string;
  /** `server` leaves sorting, filtering and paging to you. */
  mode?: DataTableMode;
  /** All rows on the server, for `mode="server"`. */
  rowCount?: number;
  /** A virtualized table shows every row unless `pagination` or `defaultPagination` is given. */
  virtualization?: false | DataTableVirtualizationOptions;
}

export interface DataTableInstance<TData> {
  getState: () => DataTableState;
  getAllLeafColumns: () => Column<TData>[];
  /** Pinned to the start first, pinned to the end last. */
  getVisibleLeafColumns: () => Column<TData>[];
  getColumn: (id: string) => Column<TData> | undefined;
  getCoreRowModel: () => RowModel<TData>;
  getFilteredRowModel: () => RowModel<TData>;
  /** Filtered and sorted, before paging. */
  getPrePaginationRowModel: () => RowModel<TData>;
  /** What is on screen. */
  getRowModel: () => RowModel<TData>;
  /** Selected rows that are loaded. `getSelectedCount` also counts those on other server pages. */
  getSelectedRowModel: () => RowModel<TData>;
  getSelectedCount: () => number;
  getRowCount: () => number;
  getPageCount: () => number;
  getIsPaginated: () => boolean;
  setSorting: (next: Updater<SortingState>) => void;
  setColumnFilters: (next: Updater<ColumnFiltersState>) => void;
  setGlobalFilter: (next: Updater<string>) => void;
  setRowSelection: (next: Updater<RowSelectionState>) => void;
  setColumnSizing: (next: Updater<ColumnSizingState>) => void;
  setColumnOrder: (next: Updater<ColumnOrderState>) => void;
  setColumnPinning: (next: Updater<ColumnPinningState>) => void;
  setColumnVisibility: (next: Updater<VisibilityState>) => void;
  setPagination: (next: Updater<PaginationState>) => void;
  setPageIndex: (index: number) => void;
  setPageSize: (size: number) => void;
  getCanPreviousPage: () => boolean;
  getCanNextPage: () => boolean;
  previousPage: () => void;
  nextPage: () => void;
  /** Clears the search and the column filters. */
  resetFilters: () => void;
  resetRowSelection: () => void;
  getIsAllPageRowsSelected: () => boolean;
  getIsSomePageRowsSelected: () => boolean;
  toggleAllPageRowsSelected: (selected?: boolean) => void;
  getIsAllRowsSelected: () => boolean;
  toggleAllRowsSelected: (selected?: boolean) => void;
}

export interface DataTableServerRequestState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
  pagination: PaginationState;
}
