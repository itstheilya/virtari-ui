import type {
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ExpandedState,
  GroupingState,
  PaginationState,
  Row,
  RowPinningState,
  RowSelectionState,
  SortingState,
  Table,
  Updater,
  VisibilityState,
} from "@tanstack/react-table";

export type DataTableSize = "sm" | "md" | "lg";
export type DataTableInteractionMode = "table" | "grid";
export type DataTableBorderMode = "none" | "rows" | "grid";
export type DataTableMode = "client" | "server";
export type DataTableViewMode = "table" | "cards" | "list" | "board";
/** `auto` shows the table while there is room for it and the list when there is not. */
export type DataTableViewModeSetting = DataTableViewMode | "auto";

/** Where a column goes when a row is shown as a card or a list item. */
export type DataTableCardPlacement =
  | "title"
  | "subtitle"
  | "badge"
  | "field"
  | "corner"
  | "hidden";

/** What the table reads from `columnDef.meta`. */
export interface DataTableColumnMeta {
  /** Name of the column in menus, cards and announcements. Needed when `header` is not text. */
  label?: string;
  /** Place in cards, list items and board cards. By default the first data
   * column is the title, columns without data go to the corner and the rest are fields. */
  card?: DataTableCardPlacement;
  /** `false` keeps the column where it is. */
  reorderable?: boolean;
}

export interface DataTableVirtualizationOptions {
  estimateRowSize?: number;
  overscan?: number;
}

export interface ControlledPair<T> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (next: T) => void;
}

export interface DataTableStatePairs {
  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (state: SortingState) => void;

  columnFilters?: ColumnFiltersState;
  defaultColumnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: (state: ColumnFiltersState) => void;

  globalFilter?: string;
  defaultGlobalFilter?: string;
  onGlobalFilterChange?: (state: string) => void;

  rowSelection?: RowSelectionState;
  defaultRowSelection?: RowSelectionState;
  onRowSelectionChange?: (state: RowSelectionState) => void;

  columnSizing?: ColumnSizingState;
  defaultColumnSizing?: ColumnSizingState;
  onColumnSizingChange?: (state: ColumnSizingState) => void;

  columnOrder?: ColumnOrderState;
  defaultColumnOrder?: ColumnOrderState;
  onColumnOrderChange?: (state: ColumnOrderState) => void;

  columnPinning?: ColumnPinningState;
  defaultColumnPinning?: ColumnPinningState;
  onColumnPinningChange?: (state: ColumnPinningState) => void;

  columnVisibility?: VisibilityState;
  defaultColumnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (state: VisibilityState) => void;

  pagination?: PaginationState;
  defaultPagination?: PaginationState;
  onPaginationChange?: (state: PaginationState) => void;

  grouping?: GroupingState;
  defaultGrouping?: GroupingState;
  onGroupingChange?: (state: GroupingState) => void;

  expanded?: ExpandedState;
  defaultExpanded?: ExpandedState;
  onExpandedChange?: (state: ExpandedState) => void;

  rowPinning?: RowPinningState;
  defaultRowPinning?: RowPinningState;
  onRowPinningChange?: (state: RowPinningState) => void;
}

export interface DataTableServerRequestState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
  pagination: PaginationState;
  grouping: GroupingState;
}

export interface DataTableBaseOptions {
  size?: DataTableSize;
  interactionMode?: DataTableInteractionMode;
  bordered?: DataTableBorderMode;
  striped?: boolean;
  stickyHeader?: boolean;
  mode?: DataTableMode;
  virtualization?: false | DataTableVirtualizationOptions;
  columnResizeMode?: "onChange" | "onEnd";
  rowCount?: number;
  onDataRequest?: (state: DataTableServerRequestState) => void;
  onCellEdit?: (
    row: Row<unknown>,
    columnId: string,
    nextValue: unknown,
  ) => void | Promise<void>;
}

export interface DataTableOptions<TData, TValue = unknown>
  extends DataTableBaseOptions,
    DataTableStatePairs {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Stable row id. Without it rows are identified by their index in `data`,
   * so selection and expansion do not survive reordering or server paging. */
  getRowId?: (row: TData, index: number, parent?: Row<TData>) => string;
}

export type DataTableInstance<TData> = Table<TData>;

export type TableUpdater<T> = Updater<T>;
