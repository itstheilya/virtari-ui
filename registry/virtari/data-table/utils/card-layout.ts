import type { Column } from "@tanstack/react-table";

import type { DataTableCardPlacement } from "../types";
import { columnMeta } from "./column-label";

type AnyColumn = Column<unknown, unknown>;

export interface CardLayout {
  leading: AnyColumn[];
  title?: AnyColumn;
  subtitle: AnyColumn[];
  badge: AnyColumn[];
  field: AnyColumn[];
  corner: AnyColumn[];
}

/** Id of the column that holds only a drag handle. */
export const DRAG_COLUMN_ID = "__drag";

const SELECT_COLUMN = /^_*select(ion)?$/i;

/** Sort the visible columns into the places a card or a list item has. */
export function cardLayout(columns: AnyColumn[], skip: readonly string[] = []): CardLayout {
  const layout: CardLayout = { leading: [], subtitle: [], badge: [], field: [], corner: [] };
  const rest: [AnyColumn, DataTableCardPlacement | undefined][] = [];
  for (const column of columns) {
    if (skip.includes(column.id) || column.id === DRAG_COLUMN_ID) continue;
    const placement = columnMeta(column).card;
    if (placement === "hidden") continue;
    if (placement === "title" && !layout.title) layout.title = column;
    else rest.push([column, placement]);
  }
  for (const [column, placement] of rest) {
    if (placement && placement !== "title" && placement !== "hidden") {
      layout[placement].push(column);
    } else if (!column.accessorFn) {
      layout[SELECT_COLUMN.test(column.id) ? "leading" : "corner"].push(column);
    } else if (!layout.title) {
      layout.title = column;
    } else {
      layout.field.push(column);
    }
  }
  return layout;
}
