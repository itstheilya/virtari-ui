import { forwardRef } from "react";
import type {
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from "react";
import type { Row } from "@tanstack/react-table";
import { Button } from "@virtari-packages/react-button";
import type { ButtonProps } from "@virtari-packages/react-button";
import { cn } from "@virtari-packages/utils";

import { useDataTableContext } from "../DataTableContext";
import { stickyAttr } from "../utils/sticky";
import type { DataTableStickyMode } from "../utils/sticky";

/* ────────────────────────────────────────────────────────────
 * BulkActions — sticky bar shown while rows are selected.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableBulkActionsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Render bar content. Receives selected rows + clear helper. */
  children?:
    | ReactNode
    | ((ctx: {
        selectedRows: Row<unknown>[];
        selectedCount: number;
        clearSelection: () => void;
      }) => ReactNode);
  /** Also show when the cross-page select flag is active. */
  showWhenAllAcrossPagesSelected?: boolean;
  /** External flag — controls visibility when all-across-pages is selected. */
  isAllAcrossPagesSelected?: boolean;
  /** Stick to bottom of the table instead of inline. */
  sticky?: DataTableStickyMode;
  stickyOffset?: CSSProperties["bottom"];
}

export const DataTableBulkActions = forwardRef<
  HTMLDivElement,
  DataTableBulkActionsProps
>(function DataTableBulkActions(
  {
    children,
    showWhenAllAcrossPagesSelected = true,
    isAllAcrossPagesSelected = false,
    sticky = true,
    stickyOffset,
    className,
    style,
    ...props
  },
  ref,
) {
  const { table, labels } = useDataTableContext();
  /* flatRows also holds selected child rows whose parent is not selected. */
  const selectedRows = table.getSelectedRowModel().flatRows as Row<unknown>[];
  const selectedCount = selectedRows.length;

  const shouldShow =
    selectedCount > 0 ||
    (showWhenAllAcrossPagesSelected && isAllAcrossPagesSelected);

  if (!shouldShow) return null;

  const clearSelection = () => table.resetRowSelection(true);
  const stickyStyle =
    stickyOffset === undefined
      ? style
      : ({
          ["--vds-sticky-offset-bottom" as string]: stickyOffset,
          ...style,
        } as CSSProperties);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={labels.bulkActions(selectedCount)}
      data-sticky={stickyAttr(sticky)}
      data-sticky-axis="bottom"
      className={cn("vds-data-table-bulk-actions", className)}
      style={stickyStyle}
      {...props}
    >
      {typeof children === "function"
        ? children({ selectedRows, selectedCount, clearSelection })
        : (children ?? (
            /* Count and clear. Consumers supply their own actions. */
            <>
              <DataTableBulkCount count={selectedCount} />
              <DataTableBulkClear />
            </>
          ))}
    </div>
  );
});

/* ────────────────────────────────────────────────────────────
 * BulkActions subcomponents — compose your own bar.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableBulkCountProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Override — by default reads from context. */
  count?: number;
  label?: (count: number) => ReactNode;
}

export const DataTableBulkCount = forwardRef<
  HTMLSpanElement,
  DataTableBulkCountProps
>(function DataTableBulkCount({ count, label, className, ...props }, ref) {
  const { table, labels } = useDataTableContext();
  const n = count ?? table.getSelectedRowModel().flatRows.length;
  return (
    <span
      ref={ref}
      className={cn("vds-data-table-bulk-count", className)}
      {...props}
    >
      {(label ?? labels.selected)(n)}
    </span>
  );
});

export interface DataTableBulkClearProps extends ButtonProps {}

export const DataTableBulkClear = forwardRef<
  HTMLButtonElement,
  DataTableBulkClearProps
>(function DataTableBulkClear(
  { children, onClick, className, ...props },
  ref,
) {
  const { table, labels } = useDataTableContext();
  return (
    <Button
      ref={ref}
      type="button"
      size="sm"
      variant="ghost"
      color="contrast"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) table.resetRowSelection(true);
      }}
      className={cn("vds-data-table-bulk-clear", className)}
      {...props}
    >
      {children ?? labels.clearSelection}
    </Button>
  );
});


/* ────────────────────────────────────────────────────────────
 * SelectAllAcrossPages — banner offering to select all rows
 * across all pages (not just the current page).
 * ──────────────────────────────────────────────────────────── */

export interface DataTableSelectAllAcrossPagesProps {
  /** Total row count across all pages (typically `rowCount` from server). */
  totalCount: number;
  /** External flag — whether cross-page selection is active. */
  isAllAcrossPagesSelected: boolean;
  onSelectAll: () => void;
  onClear: () => void;
  className?: string;
}

export function DataTableSelectAllAcrossPages({
  totalCount,
  isAllAcrossPagesSelected,
  onSelectAll,
  onClear,
  className,
}: DataTableSelectAllAcrossPagesProps) {
  const { table, labels } = useDataTableContext();
  const pageRowCount = table.getRowModel().rows.length;
  const allOnPageSelected =
    pageRowCount > 0 && table.getIsAllPageRowsSelected();
  const visible =
    (allOnPageSelected && !isAllAcrossPagesSelected && totalCount > pageRowCount) ||
    isAllAcrossPagesSelected;
  if (!visible) return null;
  return (
    <div
      role="status"
      data-active={isAllAcrossPagesSelected ? "" : undefined}
      className={cn("vds-data-table-select-all-banner", className)}
    >
      {isAllAcrossPagesSelected ? (
        <>
          <span>{labels.allSelected(totalCount)}</span>
          <Button type="button" size="xs" variant="link" onClick={onClear}>
            {labels.clearSelection}
          </Button>
        </>
      ) : (
        <>
          <span>{labels.allOnPageSelected(pageRowCount)}</span>
          <Button type="button" size="xs" variant="link" onClick={onSelectAll}>
            {labels.selectEntries(totalCount)}
          </Button>
        </>
      )}
    </div>
  );
}
