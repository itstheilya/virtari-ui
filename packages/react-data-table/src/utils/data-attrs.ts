import type { CSSProperties } from "react";
import type { Column, Header, Row } from "@tanstack/react-table";

import { pinVarName } from "./css-vars";

export function sortedAttr(
  header: Header<unknown, unknown>,
): "asc" | "desc" | undefined {
  const s = header.column.getIsSorted();
  return s === false ? undefined : s;
}

export function pinnedAttr(
  column: Column<unknown, unknown>,
): "left" | "right" | undefined {
  const p = column.getIsPinned();
  return p === false ? undefined : (p as "left" | "right");
}

export function rowPinnedAttr(row: Row<unknown>): "top" | "bottom" | undefined {
  const p = row.getIsPinned();
  return p === false ? undefined : (p as "top" | "bottom");
}

/**
 * Turn a boolean flag into a data-attribute value:
 * - true  → "" (present)
 * - false → undefined (omitted)
 *
 * Using this keeps TSX compact: `data-selected={boolAttr(isSelected)}`.
 */
export function boolAttr(value: boolean): "" | undefined {
  return value ? "" : undefined;
}

/**
 * Sticky offset for a pinned column cell. TanStack's "left" group is laid out
 * at the inline start and "right" at the inline end, so the offsets are logical.
 * The table holds them as variables, so a resize moves pinned cells without
 * rendering any row.
 */
export function pinOffsetStyle(column: Column<unknown, unknown>): CSSProperties {
  const pinned = column.getIsPinned();
  if (pinned === "left") {
    return { insetInlineStart: `var(${pinVarName(column.id)}, ${column.getStart("left")}px)` };
  }
  if (pinned === "right") {
    return { insetInlineEnd: `var(${pinVarName(column.id)}, ${column.getAfter("right")}px)` };
  }
  return {};
}
