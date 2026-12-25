import type { Column } from "@tanstack/react-table";

import type { DataTableColumnMeta } from "../types";

export function columnMeta(column: Column<unknown, unknown>): DataTableColumnMeta {
  return (column.columnDef.meta ?? {}) as DataTableColumnMeta;
}

/** Readable column name. Render-function headers have no text, so use the id. */
export function columnLabel(column: Column<unknown, unknown>): string {
  const { label } = columnMeta(column);
  if (label) return label;
  const { header } = column.columnDef;
  return typeof header === "string" && header ? header : column.id;
}
