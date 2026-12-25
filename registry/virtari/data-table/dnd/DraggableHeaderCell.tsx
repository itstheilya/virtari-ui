import { forwardRef, useContext } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { Column, Header } from "@tanstack/react-table";
import { cn } from "../../../lib/utils/cn";
import { useComposedRefs } from "../../../lib/utils/useComposedRefs";

import { DataTableHeaderCell, type DataTableHeaderCellProps } from "../DataTable";
import { useDataTableContext } from "../DataTableContext";
import { columnLabel } from "../utils/column-label";
import { columnPeers, isReorderable } from "../utils/reorder";
import { MoveContext } from "./move-context";

export interface DataTableDraggableHeaderCellProps<
  TData = unknown,
  TValue = unknown,
> extends DataTableHeaderCellProps<TData, TValue> {
  /** Optional visual drag handle; if omitted the entire cell is draggable. */
  dragHandle?: ReactNode;
}

/** A header cell that can be dragged to another place. `DataTableHeader` uses it
 * by itself inside a `DataTableDndProvider`; write it out only to add a handle
 * or your own content. */
export const DataTableDraggableHeaderCell = forwardRef<
  HTMLTableCellElement,
  DataTableDraggableHeaderCellProps
>(function DataTableDraggableHeaderCell(
  { header, className, dragHandle, children, onKeyDown, ...props },
  ref,
) {
  const { table, labels } = useDataTableContext();
  const moves = useContext(MoveContext);
  const column = (header as Header<unknown, unknown>).column as Column<unknown, unknown>;
  const enabled = isReorderable(column) && header.subHeaders.length === 0;
  const { listeners, setNodeRef } = useDraggable({
    id: column.id,
    disabled: !enabled,
    data: { type: "column", id: column.id },
  });
  /* Only for a DndContext of your own, built with `useColumnDnd`. */
  const { setNodeRef: setDropRef } = useDroppable({ id: column.id, disabled: moves !== null });
  const composedRef = useComposedRefs(ref, setDropRef as (node: HTMLTableCellElement | null) => void, setNodeRef as (node: HTMLTableCellElement | null) => void);

  const handleKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !enabled || !event.altKey || !moves) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = (event.key === "ArrowRight") !== rtl;
    const peers = columnPeers(table, column);
    const target = peers[peers.indexOf(column.id) + (forward ? 1 : -1)];
    if (target) moves.moveColumnTo(column.id, target, forward ? "after" : "before");
  };

  if (!enabled) {
    return (
      <DataTableHeaderCell ref={ref} header={header} className={className} onKeyDown={onKeyDown} {...props}>
        {children}
      </DataTableHeaderCell>
    );
  }
  return (
    <DataTableHeaderCell
      ref={composedRef}
      header={header}
      tabIndex={0}
      aria-description={labels.dragHint}
      aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
      className={cn(!dragHandle && "vds-data-table-header-cell-draggable", className)}
      {...(dragHandle ? {} : listeners)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {dragHandle ? (
        <>
          <span
            {...listeners}
            data-drag-handle=""
            title={labels.moveRow(columnLabel(column))}
            className="vds-data-table-drag-handle"
          >
            {dragHandle}
          </span>
          {children}
        </>
      ) : (
        children
      )}
    </DataTableHeaderCell>
  );
});

export const SortableHeaderCell = DataTableDraggableHeaderCell;
