import { DataTableBulkActions, DataTableBulkClear, DataTableBulkCount, DataTableSelectAllAcrossPages } from "./Bulk";
import { DataTableRowSelectCheckbox, DataTableSelectAllCheckbox } from "./Checkbox";
import { EditableCell } from "./Editing";
import { DataTableRowDragHandle } from "./Drag";
import { DataTableCards, DataTableListView } from "./ListView";
import { DataTablePagination } from "./Pagination";
import { DataTableRoot, DataTableViews } from "./Root";
import { DataTableEmpty, DataTableLoadingOverlay } from "./Status";
import { DataTableTable } from "./TableView";
import {
  DataTableColumnVisibility, DataTableGlobalFilter, DataTableSearchField, DataTableSortMenu, DataTableToolbar, DataTableViewModeToggle,
  NumberFilter, SelectFilter, TextFilter,
} from "./Toolbar";
import { ActionsCell, AvatarCell, DateCell, LinkCell, NumberCell, StatusBadgeCell, TextCell } from "./cells";

export const DataTable = {
  Root: DataTableRoot,
  Toolbar: DataTableToolbar,
  SearchField: DataTableSearchField,
  GlobalFilter: DataTableGlobalFilter,
  ColumnVisibility: DataTableColumnVisibility,
  SortMenu: DataTableSortMenu,
  ViewModeToggle: DataTableViewModeToggle,
  Views: DataTableViews,
  Table: DataTableTable,
  Cards: DataTableCards,
  List: DataTableListView,
  RowDragHandle: DataTableRowDragHandle,
  SelectAllCheckbox: DataTableSelectAllCheckbox,
  RowSelectCheckbox: DataTableRowSelectCheckbox,
  EditableCell,
  Empty: DataTableEmpty,
  LoadingOverlay: DataTableLoadingOverlay,
  Pagination: DataTablePagination,
  BulkActions: DataTableBulkActions,
  BulkCount: DataTableBulkCount,
  BulkClear: DataTableBulkClear,
  SelectAllAcrossPages: DataTableSelectAllAcrossPages,
  Filters: { Text: TextFilter, Number: NumberFilter, Select: SelectFilter },
  Cells: { Actions: ActionsCell, Avatar: AvatarCell, Date: DateCell, Link: LinkCell, Number: NumberCell, StatusBadge: StatusBadgeCell, Text: TextCell },
} as const;

export * from "./Bulk";
export * from "./cells";
export { createColumnHelper, flexRender } from "./columns";
export { DataTableRowSelectCheckbox, DataTableSelectAllCheckbox, selectColumn, type DataTableRowSelectCheckboxProps, type DataTableSelectAllCheckboxProps } from "./Checkbox";
export { useDataTableContext, type DataTableContextValue, type RowAction, type RowActions } from "./context";
export type { StatusTone } from "./DataTable.tokens";
export { EditableCell, useCellEdit, type CellEditorMode, type EditableCellProps, type UseCellEditResult } from "./Editing";
export type { DataTableLabels } from "./labels";
export { DataTableRowDragHandle, rowDragColumn, type DataTableRowDragHandleProps } from "./Drag";
export { DataTableCards, DataTableListView, type DataTableListProps } from "./ListView";
export type { DataTableRowMove, DropEdge } from "./reorder";
export { DataTablePagination, type DataTablePaginationProps } from "./Pagination";
export { DataTableRoot, DataTableViews, type DataTableRootProps, type DataTableViewsProps } from "./Root";
export { DataTableEmpty, DataTableLoadingOverlay, type DataTableEmptyProps, type DataTableLoadingOverlayProps } from "./Status";
export { DataTableTable, type DataTableTableProps } from "./TableView";
export * from "./Toolbar";
export type * from "./types";
export { useDataTable } from "./useDataTable";
