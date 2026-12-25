import type { Column, Row, Table } from "@tanstack/react-table";

import { columnMeta } from "./column-label";

export type DropEdge = "before" | "after";

/** Take `moved` out of `order` and put it back next to `target`, in its own order. */
export function moveIds(
  order: readonly string[],
  moved: readonly string[],
  target: string | undefined,
  edge: DropEdge,
): string[] {
  const set = new Set(moved);
  const picked = order.filter((id) => set.has(id));
  if (target === undefined) {
    const others = order.filter((id) => !set.has(id));
    return edge === "before" ? [...picked, ...others] : [...others, ...picked];
  }
  const next: string[] = [];
  for (const id of order) {
    if (id === target && edge === "before") next.push(...picked);
    if (!set.has(id)) next.push(id);
    if (id === target && edge === "after") next.push(...picked);
  }
  return next;
}

export function isReorderable(column: Column<unknown, unknown>): boolean {
  return (
    Boolean(column.accessorFn) &&
    !column.id.startsWith("__") &&
    columnMeta(column).reorderable !== false
  );
}

/** Every leaf column id in display order, whatever `columnOrder` leaves out. */
export function fullColumnOrder(table: Table<unknown>): string[] {
  const all = table.getAllLeafColumns().map((column) => column.id);
  const known = new Set(all);
  const current = table.getState().columnOrder.filter((id) => known.has(id));
  const listed = new Set(current);
  return [...current, ...all.filter((id) => !listed.has(id))];
}

/** Columns that can trade places with this one: same pinned side, visible, movable. */
export function columnPeers(table: Table<unknown>, column: Column<unknown, unknown>): string[] {
  const side = column.getIsPinned();
  return table
    .getVisibleLeafColumns()
    .filter((other) => other.getIsPinned() === side && isReorderable(other))
    .map((other) => other.id);
}

/** Move a column next to another one. Returns the new order, or undefined when nothing moved. */
export function moveColumn(
  table: Table<unknown>,
  id: string,
  target: string,
  edge: DropEdge,
): string[] | undefined {
  const column = table.getColumn(id);
  if (!column || id === target) return undefined;
  const side = column.getIsPinned();
  const order = moveIds(fullColumnOrder(table), [id], target, edge);
  if (side) {
    /* Pinned columns are drawn in the order of the pinning state. */
    table.setColumnPinning((previous) => ({
      ...previous,
      [side]: moveIds(previous[side] ?? [], [id], target, edge),
    }));
  }
  if (order.join("\n") === fullColumnOrder(table).join("\n") && !side) return undefined;
  table.setColumnOrder(order);
  return order;
}

export interface DataTableRowMove<TData = unknown> {
  /** The rows that move, in the order they are shown. */
  rows: Row<TData>[];
  rowIds: string[];
  /** Place of the first moved row in `data`, before and after. */
  fromIndex: number;
  toIndex: number;
  /** The rows in their new order. Store this to finish the move. On the board
   * the lane column already holds the new value when it has an `accessorKey`. */
  data: TData[];
  /** Set when a card was dropped in another lane of the board. */
  lane?: { columnId: string; from: unknown; to: unknown };
}

export interface RowMoveTarget {
  /** Row to land next to. Without it: the start or the end of the data. */
  overId?: string;
  edge: DropEdge;
  lane?: { columnId: string; value: unknown };
}

/** Rows keep the place that sorting or grouping gives them. */
export function canReorderRows(table: Table<unknown>): boolean {
  const { sorting, grouping } = table.getState();
  return sorting.length === 0 && grouping.length === 0;
}

export function planRowMove(
  table: Table<unknown>,
  activeId: string,
  target: RowMoveTarget,
): DataTableRowMove | undefined {
  const core = table.getCoreRowModel().rows;
  const active = core.find((row) => row.id === activeId);
  if (!active) return undefined;
  /* A selected row takes the rest of the selection with it. */
  const rows = active.getIsSelected()
    ? table.getRowModel().rows.filter((row) => row.depth === 0 && row.getIsSelected())
    : [active];
  const rowIds = rows.map((row) => row.id);
  const order = core.map((row) => row.id);
  const byId = new Map(core.map((row) => [row.id, row]));
  const next =
    target.overId !== undefined && rowIds.includes(target.overId)
      ? order
      : !canReorderRows(table) || (target.overId === undefined && target.lane)
        ? order
        : moveIds(order, rowIds, target.overId, target.edge);

  let lane: DataTableRowMove["lane"];
  let change: ((original: unknown) => unknown) | undefined;
  if (target.lane) {
    const { columnId, value } = target.lane;
    const from = active.getValue(columnId);
    if (!Object.is(from, value)) {
      lane = { columnId, from, to: value };
      const key = (table.getColumn(columnId)?.columnDef as { accessorKey?: unknown } | undefined)
        ?.accessorKey;
      if (typeof key === "string" && !key.includes(".")) {
        change = (original) => ({ ...(original as object), [key]: value });
      }
    }
  }
  if (!lane && next.every((id, index) => id === order[index])) return undefined;

  const moved = new Set(rowIds);
  return {
    rows,
    rowIds,
    fromIndex: order.indexOf(rowIds[0]!),
    toIndex: next.indexOf(rowIds[0]!),
    data: next.map((id) => {
      const { original } = byId.get(id)!;
      return change && moved.has(id) ? change(original) : original;
    }),
    lane,
  };
}
