import { DndContext, DragOverlay, useSensor, useSensors } from "@dnd-kit/core";
import type {
  DndContextProps,
  DragCancelEvent,
  DragEndEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import type { ColumnOrderState, Row } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { Badge } from "@virtari-packages/react-badge";
import { Card } from "@virtari-packages/react-card";

import { useDataTableContext } from "../DataTableContext";
import { DataTableDragContext } from "../drag-context";
import type { BoardInfo, DataTableDragSlots } from "../drag-context";
import { cardLayout } from "../utils/card-layout";
import { columnLabel } from "../utils/column-label";
import { columnPeers, moveColumn, planRowMove } from "../utils/reorder";
import type { DataTableRowMove, DropEdge, RowMoveTarget } from "../utils/reorder";
import { SortableHeaderCell } from "./DraggableHeaderCell";
import { captureMotion, columnCells, locateColumn, locateRow, rowElement } from "./drag-dom";
import type { DropTarget } from "./drag-dom";
import { MoveContext } from "./move-context";
import type { DragData, MoveContextValue } from "./move-context";
import { DraggableRowItem, RowHandle } from "./RowDrag";
import {
  DataTableHandleTouchSensor,
  DataTableMouseSensor,
  DataTableTouchSensor,
} from "./sensors";

export interface DataTableDndProviderProps<TData = unknown> {
  children: ReactNode;
  /** Let people drag column headers. Default `true`. */
  columns?: boolean;
  onColumnOrderChange?: (order: ColumnOrderState) => void;
  /** Turns row dragging on, in the table and in cards, list and board. The
   * table does not own your data: store `move.data`, or send the move to your
   * server, and the rows stay where they were dropped. */
  onRowReorder?: (move: DataTableRowMove<TData>) => void;
  /** Override dnd-kit sensors if needed. */
  sensors?: DndContextProps["sensors"];
  /** Passed through to DndContext. */
  dndContextProps?: Omit<DndContextProps, "sensors" | "onDragEnd" | "children">;
}

/* A row travels up and down. Only a board also runs sideways. */
const SCROLL_DOWN_ONLY = { threshold: { x: 0, y: 0.2 } };

const SILENT = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

const LANDED_MS = 700;

export function DataTableDndProvider<TData = unknown>({
  children,
  columns = true,
  onColumnOrderChange,
  onRowReorder,
  sensors: overrideSensors,
  dndContextProps,
}: DataTableDndProviderProps<TData>) {
  const { table, rootRef, labels, viewMode } = useDataTableContext();
  const id = useId();
  const mouse = useSensor(DataTableMouseSensor, { activationConstraint: { distance: 4 } });
  const handleTouch = useSensor(DataTableHandleTouchSensor, {
    activationConstraint: { distance: 4 },
  });
  const touch = useSensor(DataTableTouchSensor, {
    activationConstraint: { delay: 220, tolerance: 6 },
  });
  const sensors = useSensors(mouse, handleTouch, touch);

  const [active, setActive] = useState<DragData | null>(null);
  const [message, setMessage] = useState("");
  const drop = useRef<DropTarget | undefined>(undefined);
  const board = useRef<BoardInfo | null>(null);

  const latest = useRef({ onColumnOrderChange, onRowReorder, labels });
  latest.current = { onColumnOrderChange, onRowReorder, labels };

  const nameOf = useCallback(
    (data: DragData) => {
      if (data.type === "column") {
        const column = table.getColumn(data.id);
        return column ? columnLabel(column) : data.id;
      }
      const row = table.getCoreRowModel().rows.find((item) => item.id === data.id);
      return row ? rowName(row) : data.id;
    },
    [table],
  );

  /** Run a change, slide what it moves, and mark where it landed. */
  const settle = useCallback(
    (elements: () => HTMLElement[], change: () => void, landed: () => HTMLElement[]) => {
      const root = rootRef.current;
      const play = root ? captureMotion(root, elements) : () => {};
      flushSync(change);
      if (!root) return;
      play();
      const marked = landed();
      for (const element of marked) element.setAttribute("data-landed", "");
      window.setTimeout(() => {
        for (const element of marked) element.removeAttribute("data-landed");
      }, LANDED_MS);
    },
    [rootRef],
  );

  const moves = useMemo<MoveContextValue>(() => {
    const root = () => rootRef.current;
    const moveColumnTo = (columnId: string, target: string, edge: DropEdge) => {
      const column = table.getColumn(columnId);
      if (!column) return;
      let order: string[] | undefined;
      settle(
        () => {
          const element = root();
          if (!element) return [];
          return columnPeers(table, column).flatMap((peer) => columnCells(element, peer));
        },
        () => {
          order = moveColumn(table, columnId, target, edge);
          if (order) latest.current.onColumnOrderChange?.(order);
        },
        () => (root() ? columnCells(root()!, columnId) : []),
      );
      if (!order) return;
      const peers = columnPeers(table, table.getColumn(columnId)!);
      setMessage(
        latest.current.labels.moved(columnLabel(column), peers.indexOf(columnId) + 1, peers.length),
      );
    };
    const moveRow = (rowId: string, target: RowMoveTarget) => {
      const move = planRowMove(table, rowId, target);
      if (!move) return undefined;
      const first = move.rows[0]!;
      settle(
        () => [...(root()?.querySelectorAll<HTMLElement>("[data-row-id]") ?? [])],
        () => latest.current.onRowReorder?.(move as DataTableRowMove<TData>),
        () =>
          move.rowIds.flatMap((moved) => {
            const element = root() && rowElement(root()!, moved);
            return element ? [element] : [];
          }),
      );
      const words = latest.current.labels;
      const lane = board.current?.lanes.find((item) => Object.is(item.value, move.lane?.to));
      setMessage(
        move.lane && lane
          ? words.movedToLane(rowName(first), lane.label)
          : words.moved(rowName(first), move.toIndex + 1, move.data.length),
      );
      return move;
    };
    return { moveColumnTo, moveRow, onRowReorder: onRowReorder !== undefined };
  }, [onRowReorder !== undefined, rootRef, settle, table]);

  const slots = useMemo<DataTableDragSlots>(
    () => ({
      columns,
      rows: onRowReorder !== undefined,
      HeaderCell: SortableHeaderCell,
      RowItem: DraggableRowItem,
      RowHandle,
      board,
    }),
    [columns, onRowReorder !== undefined],
  );

  /* While something is held, follow the pointer frame by frame. Reading the
   * layout live keeps the drop line right when the table scrolls or draws new
   * rows, and nothing in the table has to render for it. */
  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;
    const pointer = { x: 0, y: 0, known: false };
    const track = (event: MouseEvent | TouchEvent) => {
      const point = "touches" in event ? event.touches[0] : event;
      if (!point) return;
      pointer.x = point.clientX;
      pointer.y = point.clientY;
      pointer.known = true;
    };
    const lifted = new Set<HTMLElement>();
    const lift = () => {
      const ids = active.type === "row" ? heldRows(table, active.id) : [active.id];
      for (const held of ids) {
        const elements =
          active.type === "row"
            ? [rowElement(root, held)].filter((element) => element !== null)
            : columnCells(root, held);
        for (const element of elements) {
          if (lifted.has(element)) continue;
          element.setAttribute("data-lifted", "");
          lifted.add(element);
        }
      }
    };
    let marked: HTMLElement[] = [];
    const clear = () => {
      for (const element of marked) {
        element.removeAttribute("data-drop-edge");
        element.removeAttribute("data-drop-line");
      }
      marked = [];
    };
    const column = active.type === "column" ? table.getColumn(active.id) : undefined;
    const peers = new Set(column ? columnPeers(table, column) : []);
    let previous = "";
    let frame = 0;
    const update = () => {
      frame = requestAnimationFrame(update);
      if (!pointer.known) return;
      lift();
      const next =
        active.type === "column"
          ? locateColumn(root, peers, pointer.x)
          : locateRow(root, pointer.x, pointer.y);
      const key = next ? `${next.id}|${next.edge}|${next.lane}` : "";
      drop.current = next;
      if (key === previous && marked.every((element) => element.isConnected)) return;
      previous = key;
      clear();
      if (!next || next.id === active.id) return;
      marked =
        active.type === "column" && next.id ? columnCells(root, next.id) : [next.element];
      for (const element of marked) {
        element.setAttribute("data-drop-edge", next.id ? next.edge : "inside");
        if (next.beside) element.setAttribute("data-drop-line", "beside");
      }
    };
    root.setAttribute("data-dragging-part", active.type);
    window.addEventListener("mousemove", track, { passive: true });
    window.addEventListener("touchmove", track, { passive: true });
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", track);
      window.removeEventListener("touchmove", track);
      root.removeAttribute("data-dragging-part");
      clear();
      for (const element of lifted) element.removeAttribute("data-lifted");
    };
  }, [active, rootRef, table]);

  const handleStart = (event: DragStartEvent) => {
    dndContextProps?.onDragStart?.(event);
    const data = event.active.data.current as DragData | undefined;
    drop.current = undefined;
    if (!data) return;
    setActive(data);
    setMessage(labels.picked(nameOf(data)));
  };

  const handleEnd = (event: DragEndEvent) => {
    const data = event.active.data.current as DragData | undefined;
    const target = drop.current;
    drop.current = undefined;
    setActive(null);
    if (!data || !target) return;
    if (data.type === "column") {
      if (target.id && target.id !== data.id) {
        moves.moveColumnTo(data.id, target.id, target.edge);
      }
      return;
    }
    const lane = board.current?.lanes.find((item) => item.key === target.lane);
    moves.moveRow(data.id, {
      overId: target.id,
      edge: target.edge,
      lane: lane && { columnId: board.current!.columnId, value: lane.value },
    });
  };

  const handleCancel = (event: DragCancelEvent) => {
    dndContextProps?.onDragCancel?.(event);
    const data = event.active.data.current as DragData | undefined;
    drop.current = undefined;
    setActive(null);
    if (data) setMessage(labels.moveCancelled(nameOf(data)));
  };

  return (
    <DndContext
      id={id}
      accessibility={{
        announcements: SILENT,
        screenReaderInstructions: { draggable: labels.dragHint },
      }}
      autoScroll={active?.type === "row" && viewMode !== "board" ? SCROLL_DOWN_ONLY : true}
      {...dndContextProps}
      sensors={overrideSensors ?? sensors}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={handleCancel}
    >
      <MoveContext.Provider value={moves}>
        <DataTableDragContext.Provider value={slots}>{children}</DataTableDragContext.Provider>
      </MoveContext.Provider>
      <div role="status" aria-live="polite" className="vds-data-table-sr-only">
        {message}
      </div>
      {typeof document === "undefined"
        ? null
        : createPortal(
            /* The overlay leaves the table: glass surfaces would otherwise become
             * the frame that a fixed element is placed in. */
            <DragOverlay dropAnimation={null} className="vds-data-table-drag-overlay">
              {active && <DragGhost data={active} />}
            </DragOverlay>,
            document.body,
          )}
    </DndContext>
  );
}

function heldRows(table: ReturnType<typeof useDataTableContext>["table"], id: string): string[] {
  const selection = table.getState().rowSelection;
  return selection[id] ? Object.keys(selection).filter((key) => selection[key]) : [id];
}

function rowName(row: Row<unknown>): string {
  const { title } = cardLayout(row.getVisibleCells().map((cell) => cell.column));
  const value = title ? row.getValue(title.id) : undefined;
  return typeof value === "string" || typeof value === "number" ? String(value) : row.id;
}

/** What follows the pointer: the name of the column, or the title of the row. */
function DragGhost({ data }: { data: DragData }) {
  const { table } = useDataTableContext();
  if (data.type === "column") {
    const column = table.getColumn(data.id);
    return (
      <Card size="sm" className="vds-data-table-drag-ghost">
        {column ? columnLabel(column) : data.id}
      </Card>
    );
  }
  const row = table.getCoreRowModel().rows.find((item) => item.id === data.id);
  if (!row) return null;
  const cells = row.getVisibleCells();
  const { title } = cardLayout(cells.map((cell) => cell.column));
  const cell = cells.find((item) => item.column.id === title?.id);
  const count = heldRows(table, data.id).length;
  return (
    <Card size="sm" className="vds-data-table-drag-ghost" data-stacked={count > 1 ? "" : undefined}>
      <span dir="auto" className="vds-data-table-drag-ghost-title vds-bidi">
        {cell ? flexRender(cell.column.columnDef.cell, cell.getContext()) : row.id}
      </span>
      {count > 1 && (
        <Badge color="primary" variant="solid" size="sm">
          {count.toLocaleString()}
        </Badge>
      )}
    </Card>
  );
}
