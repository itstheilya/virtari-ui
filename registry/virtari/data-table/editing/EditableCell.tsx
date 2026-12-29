import { forwardRef, useEffect, useRef } from "react";
import type { TdHTMLAttributes } from "react";
import type { Cell, Column } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { bidiText } from "../../../lib/utils/bidiText";
import { controlText } from "../../../lib/utils/controlText";
import { cn } from "../../../lib/utils/cn";
import { useComposedRefs } from "../../../lib/utils/useComposedRefs";

import { useDataTableStatic } from "../DataTableContext";
import { columnVar } from "../utils/css-vars";
import { pinnedAttr, pinOffsetStyle } from "../utils/data-attrs";
import { rowPosition } from "../utils/row-position";
import { CellEditor } from "./CellEditor";
import type { CellEditorMode } from "./CellEditor";
import { useCellEdit } from "./use-cell-edit";

export interface EditableCellProps<TData = unknown, TValue = unknown>
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "children"> {
  cell: Cell<TData, TValue>;
  mode?: CellEditorMode;
  /** Read the current value for editing. Default: `cell.getValue()`. */
  getValue?: () => string | number;
}

export const EditableCell = forwardRef<HTMLTableCellElement, EditableCellProps>(
  function EditableCell({ cell, mode = "text", getValue, className, style, ...props }, ref) {
    const { interactionMode } = useDataTableStatic();
    const { table } = cell.getContext();
    const column = cell.column;
    const pin = pinnedAttr(column);
    const initial = (getValue ?? (() => cell.getValue() as string | number))();
    const edit = useCellEdit<unknown, string | number>(
      cell as unknown as Cell<unknown, string | number>,
      { initialValue: initial },
    );

    const cellRef = useRef<HTMLTableCellElement | null>(null);
    const mergedRef = useComposedRefs(cellRef, ref);
    const wasEditing = useRef(false);
    useEffect(() => {
      const closed = wasEditing.current && !edit.editing;
      wasEditing.current = edit.editing;
      const node = cellRef.current;
      /* Removing the focused editor drops focus on the document body. */
      if (closed && node?.ownerDocument.activeElement === node?.ownerDocument.body) {
        node?.focus();
      }
    }, [edit.editing]);
    const isTabStop =
      interactionMode !== "grid" ||
      (rowPosition(table, cell.row) === 0 && column.getIndex() === 0);

    return (
      <td
        ref={mergedRef}
        role={interactionMode === "grid" ? "gridcell" : "cell"}
        tabIndex={isTabStop && !edit.editing ? 0 : -1}
        data-pinned={pin}
        data-pinned-last={
          pin === "left" && column.getIsLastColumn("left") ? "" : undefined
        }
        data-pinned-first={
          pin === "right" && column.getIsFirstColumn("right") ? "" : undefined
        }
        data-column-id={column.id}
        data-editing={edit.editing ? "" : undefined}
        aria-busy={edit.isPending || undefined}
        className={cn("vds-data-table-cell", "vds-data-table-cell-editable", className)}
        style={{
          ["--col-size" as string]: columnVar(column.id),
          ...pinOffsetStyle(column as Column<unknown, unknown>),
          ...style,
        }}
        onDoubleClick={(e) => {
          e.preventDefault();
          if (!edit.editing) edit.start();
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || edit.editing) return;
          if (e.key === "Enter" || e.key === "F2") {
            e.preventDefault();
            edit.start();
          }
        }}
        {...props}
      >
        {edit.editing ? (
          <CellEditor
            mode={mode}
            value={edit.value}
            onValueChange={edit.setValue}
            onCommit={() => void edit.commit()}
            onCancel={edit.cancel}
          />
        ) : (
          <span className="vds-data-table-cell-content">
            {controlText(bidiText(column.columnDef.cell === table.options.defaultColumn?.cell ? cell.renderValue()?.toString() : flexRender(column.columnDef.cell, cell.getContext()), "vds-bidi", props.dir), "vds-bidi", props.dir)}
          </span>
        )}
      </td>
    );
  },
);
