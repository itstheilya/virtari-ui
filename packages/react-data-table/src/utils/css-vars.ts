import type { Table } from "@tanstack/react-table";
import type { CSSProperties } from "react";

/**
 * Build the per-column CSS custom properties to put on the <table> element.
 * Only these change on resize; cells reference them via `var(--col-<id>)`
 * through an indirection set once per column on the <th>/<td>.
 *
 * Ids are escaped because a custom property name cannot hold spaces.
 *
 * Returns { --col-<id>: "<px>px", ... } as a CSSProperties-compatible object.
 */
export function buildColumnSizeVars<TData>(
  table: Table<TData>,
): CSSProperties {
  const headers = table.getFlatHeaders();
  const out: Record<string, string> = {};
  out["--data-table-total-width"] = `${table.getTotalSize()}px`;
  for (const header of headers) {
    out[columnVarName(header.column.id)] = `${header.getSize()}px`;
  }
  return out as CSSProperties;
}

export function columnVarName(columnId: string): string {
  return `--col-${columnId.replace(
    /[^a-zA-Z0-9_-]/g,
    (char) => `_${char.charCodeAt(0).toString(16)}`,
  )}`;
}

export function columnVar(columnId: string): string {
  return `var(${columnVarName(columnId)})`;
}
