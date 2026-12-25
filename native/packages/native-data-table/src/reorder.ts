import type { Column, DataTableInstance, Row } from "./types";

export type DropEdge = "before" | "after";

export interface DataTableRowMove<TData = unknown> {
  /** The rows that move, in the order they are shown. */
  rows: Row<TData>[];
  rowIds: string[];
  /** Place of the first moved row in `data`, before and after. */
  fromIndex: number;
  toIndex: number;
  /** The rows in their new order. Store this to finish the move. */
  data: TData[];
}

/** Takes `moved` out of `order` and puts it back next to `target`, in its own order. */
export function moveIds(order: readonly string[], moved: readonly string[], target: string, edge: DropEdge): string[] {
  const picked = order.filter((id) => moved.includes(id));
  return order.flatMap((id) => {
    const own = moved.includes(id) ? [] : [id];
    return id !== target ? own : edge === "before" ? [...picked, ...own] : [...own, ...picked];
  });
}

/** A sorted table decides itself where a row stands. */
export const canReorderRows = <TData,>(table: DataTableInstance<TData>) => table.getState().sorting.length === 0;

export function planRowMove<TData>(table: DataTableInstance<TData>, id: string, target: string, edge: DropEdge): DataTableRowMove<TData> | undefined {
  const core = table.getCoreRowModel().rows;
  const active = core.find((row) => row.id === id);
  if (!active || !canReorderRows(table)) return undefined;
  // A selected row takes the rest of the selection with it.
  const rows = active.getIsSelected() ? table.getRowModel().rows.filter((row) => row.getIsSelected()) : [active];
  const rowIds = rows.map((row) => row.id);
  if (rowIds.includes(target)) return undefined;
  const order = core.map((row) => row.id);
  const next = moveIds(order, rowIds, target, edge);
  if (next.every((item, index) => item === order[index])) return undefined;
  const byId = new Map(core.map((row) => [row.id, row.original]));
  return { rows, rowIds, fromIndex: order.indexOf(rowIds[0]!), toIndex: next.indexOf(rowIds[0]!), data: next.map((item) => byId.get(item)!) };
}

/** Columns that can trade places with this one: visible, pinned to the same side, and movable. */
export function columnPeers<TData>(table: DataTableInstance<TData>, column: Column<TData>): Column<TData>[] {
  return table.getVisibleLeafColumns().filter((other) => other.getIsPinned() === column.getIsPinned() && other.getCanReorder());
}

export function moveColumn<TData>(table: DataTableInstance<TData>, column: Column<TData>, target: string, edge: DropEdge) {
  if (column.id === target) return;
  const all = table.getAllLeafColumns().map(({ id }) => id);
  const listed = table.getState().columnOrder.filter((id) => all.includes(id));
  table.setColumnOrder(moveIds([...listed, ...all.filter((id) => !listed.includes(id))], [column.id], target, edge));
  const side = column.getIsPinned();
  // Pinned columns are drawn in the order of the pinning state.
  if (side) table.setColumnPinning((now) => ({ ...now, [side]: moveIds(now[side] ?? [], [column.id], target, edge) }));
}
