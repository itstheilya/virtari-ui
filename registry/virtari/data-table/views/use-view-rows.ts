import { useMemo } from "react";
import type { Row } from "@tanstack/react-table";

import { useDataTableContext } from "../DataTableContext";
import { cardLayout } from "../utils/card-layout";
import type { CardLayout } from "../utils/card-layout";

const NONE: string[] = [];

/** The rows of the current page and the place of each column in an item. */
export function useViewRows(skipColumns: string[] = NONE): {
  rows: Row<unknown>[];
  layout: CardLayout;
  watch: (row: Row<unknown>) => unknown[];
} {
  const { table } = useDataTableContext();
  const state = table.getState();
  const skip = skipColumns.join("\n");
  const layout = useMemo(
    () => cardLayout(table.getVisibleLeafColumns(), skip ? skip.split("\n") : NONE),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, table.options.columns, state.columnOrder, state.columnPinning, state.columnVisibility, skip],
  );
  return {
    /* Group rows only make sense in the table; here their rows stand on their own. */
    rows: table.getRowModel().rows.filter((row) => !row.getIsGrouped()),
    layout,
    watch: (row) => [
      row.getIsSelected(),
      row.getIsExpanded(),
      row.getCanSelect(),
      table.options.meta,
      state.sorting,
      state.columnFilters,
      state.globalFilter,
      row.subRows.length > 0 ? state.rowSelection : null,
    ],
  };
}
