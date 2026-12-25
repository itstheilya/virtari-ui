import { memo } from "react";
import type { ReactNode } from "react";
import type { Cell, Column, Row } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";

import { useDataTableDrag } from "../drag-context";
import type { CardLayout } from "../utils/card-layout";
import { columnLabel } from "../utils/column-label";

type AnyRow = Row<unknown>;

export interface RowPartsProps {
  row: AnyRow;
  layout: CardLayout;
  /** Everything a cell can show besides the row itself. */
  watch: unknown[];
}

function CellContent({ cell }: { cell: Cell<unknown, unknown> | undefined }): ReactNode {
  return cell ? flexRender(cell.column.columnDef.cell, cell.getContext()) : null;
}

/** The inside of a card and of a list item: the same parts, arranged by CSS. */
export const RowParts = memo(
  function RowParts({ row, layout }: RowPartsProps) {
    const drag = useDataTableDrag();
    const cells = new Map(row.getVisibleCells().map((cell) => [cell.column.id, cell]));
    const render = (column: Column<unknown, unknown>) => (
      <CellContent key={column.id} cell={cells.get(column.id)} />
    );
    const Handle = drag?.rows ? drag.RowHandle : undefined;
    const { leading, title, subtitle, badge, field, corner } = layout;
    return (
      <>
        {(Handle || leading.length > 0) && (
          <div className="vds-data-table-item-leading">
            {Handle && <Handle row={row} inItem />}
            {leading.map(render)}
          </div>
        )}
        <div className="vds-data-table-item-heading">
          {title && <div className="vds-data-table-item-title">{render(title)}</div>}
          {subtitle.length > 0 && (
            <div className="vds-data-table-item-subtitle">{subtitle.map(render)}</div>
          )}
        </div>
        {badge.length > 0 && (
          <div className="vds-data-table-item-badges">{badge.map(render)}</div>
        )}
        {field.length > 0 && (
          <dl className="vds-data-table-item-fields">
            {field.map((column) => (
              <div key={column.id} data-column-id={column.id} className="vds-data-table-item-field">
                <dt>{columnLabel(column)}</dt>
                <dd>{render(column)}</dd>
              </div>
            ))}
          </dl>
        )}
        {corner.length > 0 && (
          <div className="vds-data-table-item-corner">{corner.map(render)}</div>
        )}
      </>
    );
  },
  (previous, next) =>
    previous.row === next.row &&
    previous.layout === next.layout &&
    previous.watch.length === next.watch.length &&
    previous.watch.every((value, index) => Object.is(value, next.watch[index])),
);
