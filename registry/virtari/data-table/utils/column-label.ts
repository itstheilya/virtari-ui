import type { Column } from "@tanstack/react-table";

/** Readable column name. Render-function headers have no text, so use the id. */
export function columnLabel(column: Column<unknown, unknown>): string {
  const { header } = column.columnDef;
  return typeof header === "string" && header ? header : column.id;
}
