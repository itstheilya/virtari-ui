import { useContext, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactElement } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { ColumnDef, Row } from "@tanstack/react-table";
import { Button } from "@virtari-packages/react-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@virtari-packages/react-dropdown-menu";
import { useComposedRefs } from "@virtari-packages/utils";
import {
  IconArrowBarToDown,
  IconArrowBarToUp,
  IconArrowDown,
  IconArrowUp,
  IconGripVertical,
} from "@virtari-packages/react-icons";

import { useDataTableContext } from "../DataTableContext";
import { DataTableBoardContext, useDataTableDrag } from "../drag-context";
import type { DataTableRowDragBinding } from "../drag-context";
import { DRAG_COLUMN_ID, cardLayout } from "../utils/card-layout";
import { canReorderRows } from "../utils/reorder";
import { useMoves } from "./move-context";

const ICON = { size: 16, stroke: 1.75, "aria-hidden": true, focusable: false } as const;

function useRowDrag(row: Row<unknown>, disabled: boolean) {
  const { table } = useDataTableContext();
  const board = useContext(DataTableBoardContext);
  const drag = useDataTableDrag();
  /* The provider sits above the board, so the board tells it which lanes there are. */
  if (drag) drag.board.current = board;
  /* A sorted board still lets a card change lanes. */
  const enabled = row.depth === 0 && (board !== null || canReorderRows(table));
  const draggable = useDraggable({
    /* Two draggables with one id would replace each other. */
    id: `${disabled ? "handle" : "row"}:${row.id}`,
    disabled: disabled || !enabled,
    data: { type: "row", id: row.id },
  });
  return { ...draggable, enabled, board };
}

/** Makes a card or a list item draggable by its whole surface. */
export function DraggableRowItem({
  row,
  children,
}: {
  row: Row<unknown>;
  children: (binding: DataTableRowDragBinding) => ReactElement;
}) {
  const { listeners, setNodeRef, enabled } = useRowDrag(row, false);
  return children({
    ref: setNodeRef as DataTableRowDragBinding["ref"],
    props: {
      ...(listeners as HTMLAttributes<HTMLElement>),
      className: enabled ? "vds-data-table-item-draggable" : undefined,
    },
  });
}

export interface DataTableRowDragHandleProps {
  row: Row<unknown>;
}

/** The grip of a row. Drag it, or press it for the same moves as a menu. */
export function DataTableRowDragHandle<TData>({ row }: { row: Row<TData> }) {
  return <RowHandle row={row as Row<unknown>} />;
}

export function RowHandle({ row, inItem = false }: { row: Row<unknown>; inItem?: boolean }) {
  const { table, labels, rootRef } = useDataTableContext();
  const { moveRow } = useMoves();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement | null>(null);
  /* In a card the card itself carries the drag. */
  const { listeners, setNodeRef, enabled, board } = useRowDrag(row, inItem);
  const buttonRef = useComposedRefs<HTMLButtonElement>(button, setNodeRef);
  const { title } = cardLayout(row.getVisibleCells().map((cell) => cell.column));
  const name = title ? String(row.getValue(title.id) ?? row.id) : row.id;

  const peers = () => {
    const rows = table.getRowModel().rows.filter((item) => item.depth === 0 && !item.getIsGrouped());
    return board
      ? rows.filter((item) =>
          Object.is(item.getValue(board.columnId), row.getValue(board.columnId)),
        )
      : rows;
  };
  const step = (by: -1 | 1) => {
    const list = peers();
    const target = list[list.findIndex((item) => item.id === row.id) + by];
    if (target) moveRow(row.id, { overId: target.id, edge: by < 0 ? "before" : "after" });
    /* The row may be drawn again in its new place. */
    requestAnimationFrame(() => button.current?.focus({ preventScroll: false }));
  };
  const edge = (to: "before" | "after") => {
    const list = peers();
    const target = to === "before" ? list[0] : list[list.length - 1];
    if (target) moveRow(row.id, { overId: target.id, edge: to });
  };
  const changeLane = (value: unknown) => {
    if (!board) return;
    moveRow(row.id, { edge: "after", lane: { columnId: board.columnId, value } });
    /* The card is drawn anew in its other lane. */
    requestAnimationFrame(() =>
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(row.id)}"] [data-drag-handle]`)
        ?.focus(),
    );
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!event.altKey) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      step(event.key === "ArrowUp" ? -1 : 1);
    } else if (board && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const by = (event.key === "ArrowRight") === rtl ? -1 : 1;
      const at = board.lanes.findIndex((lane) =>
        Object.is(lane.value, row.getValue(board.columnId)),
      );
      const lane = board.lanes[at + by];
      if (lane) changeLane(lane.value);
    }
  };

  const ordered = canReorderRows(table);
  const list = open ? peers() : [];
  const isFirst = list[0]?.id === row.id;
  const isLast = list[list.length - 1]?.id === row.id;
  const lanes = board?.lanes.filter(
    (lane) => !Object.is(lane.value, row.getValue(board.columnId)),
  );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {/* The trigger opens on press, which would end every drag before it starts.
        * It is switched off here and the button opens the menu on click. */}
      <DropdownMenuTrigger asChild disabled>
        <Button
          ref={buttonRef}
          type="button"
          size="2xs"
          variant="ghost"
          color="contrast"
          iconOnly
          disabled={!enabled}
          data-disabled={undefined}
          data-drag-handle=""
          title={enabled ? undefined : labels.sortedRowsStay}
          aria-label={labels.moveRow(name)}
          aria-description={enabled ? labels.dragHint : labels.sortedRowsStay}
          aria-keyshortcuts={
            board
              ? "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight"
              : "Alt+ArrowUp Alt+ArrowDown"
          }
          className="vds-data-table-drag-handle"
          {...(inItem ? {} : listeners)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
        >
          <IconGripVertical {...ICON} size={14} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {ordered && (
          <>
            <DropdownMenuItem disabled={isFirst} onSelect={() => step(-1)}>
              <IconArrowUp {...ICON} />
              {labels.moveUp}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={isLast} onSelect={() => step(1)}>
              <IconArrowDown {...ICON} />
              {labels.moveDown}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={isFirst} onSelect={() => edge("before")}>
              <IconArrowBarToUp {...ICON} />
              {labels.moveToTop}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={isLast} onSelect={() => edge("after")}>
              <IconArrowBarToDown {...ICON} />
              {labels.moveToBottom}
            </DropdownMenuItem>
          </>
        )}
        {board && lanes && lanes.length > 0 && (
          <>
            {ordered && <DropdownMenuSeparator />}
            <DropdownMenuLabel>{labels.moveToLane}</DropdownMenuLabel>
            {lanes.map((lane) => (
              <DropdownMenuItem
                key={lane.key}
                onSelect={() => changeLane(lane.value)}
              >
                {lane.label}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A narrow first column with the grip of each row, for the table view. */
export function rowDragColumn<TData>(): ColumnDef<TData, unknown> {
  return {
    id: DRAG_COLUMN_ID,
    header: () => null,
    cell: ({ row }) => <DataTableRowDragHandle row={row} />,
    size: 40,
    minSize: 40,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    enablePinning: false,
  };
}
