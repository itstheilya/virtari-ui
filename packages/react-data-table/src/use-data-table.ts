import { createElement, useEffect, useRef } from "react";
import {
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getGroupedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type {
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ExpandedState,
  GroupingState,
  PaginationState,
  RowPinningState,
  RowSelectionState,
  SortingState,
  Table,
  VisibilityState,
} from "@tanstack/react-table";

import { useControllableState } from "./use-controllable-state";
import type { DataTableOptions } from "./types";

function isSameState(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => isSameState(item, b[i]));
  }
  if (
    Object.getPrototypeOf(a) !== Object.prototype ||
    Object.getPrototypeOf(b) !== Object.prototype
  ) {
    return false;
  }
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every((key) => key in right && isSameState(left[key], right[key]))
  );
}

export function useDataTable<TData, TValue = unknown>(
  options: DataTableOptions<TData, TValue>,
): Table<TData> {
  const {
    columns,
    data,
    mode = "client",
    columnResizeMode = "onChange",
    rowCount,
    getRowId,
    sorting,
    defaultSorting,
    onSortingChange,
    columnFilters,
    defaultColumnFilters,
    onColumnFiltersChange,
    globalFilter,
    defaultGlobalFilter,
    onGlobalFilterChange,
    rowSelection,
    defaultRowSelection,
    onRowSelectionChange,
    columnSizing,
    defaultColumnSizing,
    onColumnSizingChange,
    columnOrder,
    defaultColumnOrder,
    onColumnOrderChange,
    columnPinning,
    defaultColumnPinning,
    onColumnPinningChange,
    columnVisibility,
    defaultColumnVisibility,
    onColumnVisibilityChange,
    pagination,
    defaultPagination,
    onPaginationChange,
    grouping,
    defaultGrouping,
    onGroupingChange,
    expanded,
    defaultExpanded,
    onExpandedChange,
    rowPinning,
    defaultRowPinning,
    onRowPinningChange,
  } = options;

  const [sortingState, setSorting] = useControllableState<SortingState>({
    value: sorting,
    defaultValue: defaultSorting ?? [],
    onChange: onSortingChange,
  });
  const [columnFiltersState, setColumnFilters] =
    useControllableState<ColumnFiltersState>({
      value: columnFilters,
      defaultValue: defaultColumnFilters ?? [],
      onChange: onColumnFiltersChange,
    });
  const [globalFilterState, setGlobalFilter] = useControllableState<string>({
    value: globalFilter,
    defaultValue: defaultGlobalFilter ?? "",
    onChange: onGlobalFilterChange,
  });
  const [rowSelectionState, setRowSelection] =
    useControllableState<RowSelectionState>({
      value: rowSelection,
      defaultValue: defaultRowSelection ?? {},
      onChange: onRowSelectionChange,
    });
  const [columnSizingState, setColumnSizing] =
    useControllableState<ColumnSizingState>({
      value: columnSizing,
      defaultValue: defaultColumnSizing ?? {},
      onChange: onColumnSizingChange,
    });
  const [columnOrderState, setColumnOrder] =
    useControllableState<ColumnOrderState>({
      value: columnOrder,
      defaultValue: defaultColumnOrder ?? [],
      onChange: onColumnOrderChange,
    });
  const [columnPinningState, setColumnPinning] =
    useControllableState<ColumnPinningState>({
      value: columnPinning,
      defaultValue: defaultColumnPinning ?? { left: [], right: [] },
      onChange: onColumnPinningChange,
    });
  const [columnVisibilityState, setColumnVisibility] =
    useControllableState<VisibilityState>({
      value: columnVisibility,
      defaultValue: defaultColumnVisibility ?? {},
      onChange: onColumnVisibilityChange,
    });
  const [paginationState, setPagination] = useControllableState<PaginationState>({
    value: pagination,
    defaultValue: defaultPagination ?? { pageIndex: 0, pageSize: 10 },
    onChange: onPaginationChange,
  });
  const [groupingState, setGrouping] = useControllableState<GroupingState>({
    value: grouping,
    defaultValue: defaultGrouping ?? [],
    onChange: onGroupingChange,
  });
  const [expandedState, setExpanded] = useControllableState<ExpandedState>({
    value: expanded,
    defaultValue: defaultExpanded ?? {},
    onChange: onExpandedChange,
  });
  const [rowPinningState, setRowPinning] =
    useControllableState<RowPinningState>({
      value: rowPinning,
      defaultValue: defaultRowPinning ?? { top: [], bottom: [] },
      onChange: onRowPinningChange,
    });

  const isServer = mode === "server";

  const table = useReactTable<TData>({
    data,
    columns,
    ...(getRowId ? { getRowId } : null),
    state: {
      sorting: sortingState,
      columnFilters: columnFiltersState,
      globalFilter: globalFilterState,
      rowSelection: rowSelectionState,
      columnSizing: columnSizingState,
      columnOrder: columnOrderState,
      columnPinning: columnPinningState,
      columnVisibility: columnVisibilityState,
      pagination: paginationState,
      grouping: groupingState,
      expanded: expandedState,
      rowPinning: rowPinningState,
    },
    defaultColumn: { cell: ({ renderValue }) => createElement("span", { dir: "auto", className: "vds-bidi" }, renderValue()?.toString() ?? null) },
    columnResizeMode,
    enableColumnResizing: true,
    enableRowSelection: true,
    enableSorting: true,
    enableMultiSort: true,
    enableGrouping: true,
    enableExpanding: true,
    enableRowPinning: true,
    enableColumnPinning: true,
    rowCount,
    manualSorting: isServer,
    manualFiltering: isServer,
    manualPagination: isServer,
    manualGrouping: isServer,
    /* Page resets are handled below so row edits keep the current page. */
    autoResetPageIndex: false,

    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onColumnSizingChange: setColumnSizing,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onRowPinningChange: setRowPinning,

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: isServer ? undefined : getSortedRowModel(),
    getFilteredRowModel: isServer ? undefined : getFilteredRowModel(),
    getPaginationRowModel: isServer ? undefined : getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getGroupedRowModel: isServer ? undefined : getGroupedRowModel(),
    getFacetedRowModel: isServer ? undefined : getFacetedRowModel(),
    getFacetedUniqueValues: isServer ? undefined : getFacetedUniqueValues(),
  });

  /* A new query starts at the first page. Server-side sorting keeps the page
   * because the requested window is still valid. */
  const query = [
    columnFiltersState,
    globalFilterState,
    groupingState,
    isServer ? null : sortingState,
  ];
  const lastRef = useRef({ query, pageIndex: paginationState.pageIndex });
  /* Fewer rows must not leave the table on a page that no longer exists. */
  const totalRows = isServer ? rowCount : table.getRowCount();
  const lastPage = totalRows
    ? Math.max(0, Math.ceil(totalRows / Math.max(1, paginationState.pageSize)) - 1)
    : undefined;
  useEffect(() => {
    const { pageIndex } = paginationState;
    const last = lastRef.current;
    lastRef.current = { query, pageIndex };
    /* Restored state may set the query and its page together. */
    const reset = pageIndex === last.pageIndex && !isSameState(query, last.query);
    const target = reset
      ? 0
      : lastPage === undefined
        ? pageIndex
        : Math.min(pageIndex, lastPage);
    if (target !== pageIndex) {
      setPagination((prev) => ({ ...prev, pageIndex: target }));
    }
  });

  return table;
}
