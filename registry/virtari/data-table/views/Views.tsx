import type { ReactNode } from "react";

import { useDataTableContext } from "../DataTableContext";
import type { DataTableViewMode } from "../types";
import { DataTableBoard } from "./Board";
import type { DataTableBoardProps } from "./Board";
import { DataTableCards } from "./Cards";
import { DataTableListView } from "./List";

export interface DataTableViewsProps
  extends Pick<DataTableBoardProps, "groupBy" | "lanes" | "renderLaneFooter"> {
  /** Draw every view yourself. */
  children?: (viewMode: DataTableViewMode) => ReactNode;
  /** The table: `ScrollArea` with `Table`, `Header` and `Body`. It has no default. */
  table?: ReactNode;
  /** Replace a built-in view. */
  cards?: ReactNode;
  list?: ReactNode;
  board?: ReactNode;
  /** Column ids to leave out of cards, list and board. */
  skipColumns?: string[];
  emptyMessage?: ReactNode;
}

/** Shows the view that `viewMode` asks for: the slot you gave it, or the built-in one. */
export function DataTableViews({
  children,
  table,
  cards,
  list,
  board,
  groupBy,
  lanes,
  renderLaneFooter,
  skipColumns,
  emptyMessage,
}: DataTableViewsProps) {
  const { viewMode } = useDataTableContext();
  if (children) return <>{children(viewMode)}</>;
  const shared = { skipColumns, emptyMessage };
  switch (viewMode) {
    case "table":
      return <>{table}</>;
    case "cards":
      return <>{cards ?? <DataTableCards {...shared} />}</>;
    case "list":
      return <>{list ?? <DataTableListView {...shared} />}</>;
    case "board":
      return (
        <>
          {board ?? (
            <DataTableBoard
              groupBy={groupBy}
              lanes={lanes}
              renderLaneFooter={renderLaneFooter}
              {...shared}
            />
          )}
        </>
      );
  }
}
