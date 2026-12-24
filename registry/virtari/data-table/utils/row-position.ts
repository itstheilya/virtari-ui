import type { Row, Table } from "@tanstack/react-table";

const positions = new WeakMap<object, Map<string, number>>();

/** Zero-based position of a row in the rendered (sorted, filtered, paged) rows. */
export function rowPosition(table: Table<unknown>, row: Row<unknown>): number {
  const { rows } = table.getRowModel();
  let map = positions.get(rows);
  if (!map) {
    map = new Map(rows.map((item, index) => [item.id, index]));
    positions.set(rows, map);
  }
  return map.get(row.id) ?? -1;
}

/** Rows before the current page, so aria-rowindex covers the full table. */
export function pageOffset(table: Table<unknown>): number {
  const { manualPagination, getPaginationRowModel } = table.options;
  if (!manualPagination && !getPaginationRowModel) return 0;
  const { pageIndex, pageSize } = table.getState().pagination;
  return pageIndex * pageSize;
}

/** Rows across all pages. Grouped and expanded rows page as they render. */
export function totalRowCount(
  table: Table<unknown>,
  mode: "client" | "server",
  rowCount: number | undefined,
): number {
  if (mode === "server") return rowCount ?? table.options.rowCount ?? 0;
  if (table.options.manualPagination) return table.getRowCount();
  return table.getPrePaginationRowModel().rows.length;
}
