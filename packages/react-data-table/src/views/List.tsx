import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import { cn } from "@virtari-packages/utils";

import { RowListItem } from "./RowCard";
import { RowBatch } from "./RowBatch";
import { useViewRows } from "./use-view-rows";

export interface DataTableListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Replace a whole item. Try `meta.card` on the columns first. */
  renderItem?: (row: Row<unknown>, index: number) => ReactNode;
  emptyMessage?: ReactNode;
  /** Column ids to leave out of the list. */
  skipColumns?: string[];
}

/** One line per row. The parts of all rows line up; in a narrow table they
 * stack under the title, so the list never scrolls sideways. */
export const DataTableListView = forwardRef<HTMLDivElement, DataTableListProps>(
  function DataTableListView(
    { className, renderItem, emptyMessage, skipColumns, style, ...props },
    ref,
  ) {
    const { rows, layout, watch } = useViewRows(skipColumns);
    if (rows.length === 0 && emptyMessage) {
      return (
        <div
          ref={ref}
          role="status"
          className={cn("vds-data-table-view-empty", className)}
          style={style}
          {...props}
        >
          {emptyMessage}
        </div>
      );
    }
    return (
      <div
        ref={ref}
        role="list"
        data-drop-axis="block"
        className={cn("vds-data-table-list", className)}
        style={{ "--data-table-list-fields": layout.field.length, ...style } as CSSProperties}
        {...props}
      >
        <RowBatch
          rows={rows}
          render={(row, index) =>
            renderItem ? (
              renderItem(row, index)
            ) : (
              <RowListItem key={row.id} row={row} layout={layout} watch={watch(row)} />
            )
          }
        />
      </div>
    );
  },
);
