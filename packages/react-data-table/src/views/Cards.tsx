import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import { cn } from "@virtari-packages/utils";

import { RowCard } from "./RowCard";
import { RowBatch } from "./RowBatch";
import { useViewRows } from "./use-view-rows";

export interface DataTableCardsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Replace a whole card, frame included. Try `meta.card` on the columns first. */
  renderCard?: (row: Row<unknown>, index: number) => ReactNode;
  emptyMessage?: ReactNode;
  /** Column ids to leave out of the cards. */
  skipColumns?: string[];
}

/** One card per row, as many beside each other as fit. */
export const DataTableCards = forwardRef<HTMLDivElement, DataTableCardsProps>(
  function DataTableCards(
    { className, renderCard, emptyMessage, skipColumns, ...props },
    ref,
  ) {
    const { rows, layout, watch } = useViewRows(skipColumns);
    if (rows.length === 0 && emptyMessage) {
      return (
        <div ref={ref} role="status" className={cn("vds-data-table-view-empty", className)} {...props}>
          {emptyMessage}
        </div>
      );
    }
    return (
      <div
        ref={ref}
        role="list"
        data-drop-axis="inline"
        /* The table is the glass; its many cards are no lenses of their own. */
        data-vds-liquid="off"
        className={cn("vds-data-table-cards", className)}
        {...props}
      >
        <RowBatch
          rows={rows}
          render={(row, index) =>
            renderCard ? (
              renderCard(row, index)
            ) : (
              <RowCard key={row.id} row={row} layout={layout} watch={watch(row)} />
            )
          }
        />
      </div>
    );
  },
);
