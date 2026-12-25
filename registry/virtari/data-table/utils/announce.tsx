import { useEffect, useMemo, useRef, useState } from "react";
import type { Table } from "@tanstack/react-table";

import type { DataTableLabels } from "../labels";
import { columnLabel } from "./column-label";

/**
 * Visually-hidden `aria-live="polite"` region that announces sort,
 * filter, and selection state changes to screen readers.
 *
 * Must be rendered as a child of the root to share the same focus region.
 */
export function useSrAnnouncements<TData>(table: Table<TData>, labels: DataTableLabels): string {
  const [message, setMessage] = useState<string>("");
  const lastSorted = useRef<string>("");
  const lastFilterCount = useRef<number>(0);
  const lastSelectedCount = useRef<number>(0);

  const sorting = table.getState().sorting;
  const columnFilters = table.getState().columnFilters;
  const globalFilter = (table.getState().globalFilter as string) ?? "";
  const selectedCount = table.getSelectedRowModel().flatRows.length;

  /* Memo the active filter description string. */
  const filterCount = useMemo(
    () =>
      columnFilters.filter((f) => f.value !== undefined && f.value !== "").length +
      (globalFilter ? 1 : 0),
    [columnFilters, globalFilter],
  );

  useEffect(() => {
    const key = sorting
      .map((s) => `${s.id}:${s.desc ? "desc" : "asc"}`)
      .join(",");
    if (key === lastSorted.current) return;
    lastSorted.current = key;
    const first = sorting[0];
    if (!first) setMessage(labels.sortCleared);
    else {
      const column = table.getColumn(first.id);
      setMessage(
        labels.sortedBy(
          column ? columnLabel(column as Parameters<typeof columnLabel>[0]) : first.id,
          first.desc ? "desc" : "asc",
          sorting.length - 1,
        ),
      );
    }
  }, [sorting, labels, table]);

  useEffect(() => {
    if (filterCount === lastFilterCount.current) return;
    lastFilterCount.current = filterCount;
    const rows = table.getFilteredRowModel().rows.length;
    setMessage(
      filterCount === 0 ? labels.filtersCleared : labels.filtersActive(filterCount, rows),
    );
  }, [filterCount, labels, table]);

  useEffect(() => {
    if (selectedCount === lastSelectedCount.current) return;
    lastSelectedCount.current = selectedCount;
    setMessage(
      selectedCount === 0 ? labels.selectionCleared : labels.rowsSelected(selectedCount),
    );
  }, [labels, selectedCount]);

  return message;
}
