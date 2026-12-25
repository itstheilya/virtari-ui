import type { Column } from "@tanstack/react-table";
import { Button } from "@virtari-packages/react-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@virtari-packages/react-dropdown-menu";
import {
  IconArrowAutofitWidth,
  IconArrowBarToLeft,
  IconArrowBarToRight,
  IconArrowsSort,
  IconDotsVertical,
  IconEyeOff,
  IconPin,
  IconPinnedOff,
  IconSortAscending,
  IconSortDescending,
} from "@virtari-packages/react-icons";
import { cn } from "@virtari-packages/utils";

import { useDataTableContext } from "./DataTableContext";
import { useAutoFitColumn } from "./use-auto-fit-column";
import { columnLabel } from "./utils/column-label";
import { columnPeers, isReorderable, moveColumn } from "./utils/reorder";

export interface DataTableColumnMenuProps {
  column: Column<unknown, unknown>;
  className?: string;
}

const ICON = { size: 16, stroke: 1.75, "aria-hidden": true, focusable: false } as const;
const DIRECTIONAL = { ...ICON, className: "vds-data-table-mirror" } as const;

/** Sort, pin, move, fit and hide one column. The same steps as dragging, for keyboard and touch. */
export function DataTableColumnMenu({ column, className }: DataTableColumnMenuProps) {
  const { table, labels } = useDataTableContext();
  const { fit } = useAutoFitColumn(column.id);
  const sorted = column.getIsSorted();
  const pinned = column.getIsPinned();
  const peers = isReorderable(column) ? columnPeers(table, column) : [];
  const first = peers[0];
  const last = peers[peers.length - 1];
  const canMove = peers.length > 1;
  const canPin = column.getCanPin();
  const canFit = column.getCanResize();
  const canHide = column.getCanHide();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="2xs"
          variant="ghost"
          color="contrast"
          iconOnly
          aria-label={labels.columnMenu(columnLabel(column))}
          className={cn("vds-data-table-column-menu-trigger", className)}
        >
          <IconDotsVertical {...ICON} size={14} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {column.getCanSort() && (
          <>
            <DropdownMenuItem disabled={sorted === "asc"} onSelect={() => column.toggleSorting(false)}>
              <IconSortAscending {...ICON} />
              {labels.sortAscending}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={sorted === "desc"} onSelect={() => column.toggleSorting(true)}>
              <IconSortDescending {...ICON} />
              {labels.sortDescending}
            </DropdownMenuItem>
            {sorted && (
              <DropdownMenuItem onSelect={() => column.clearSorting()}>
                <IconArrowsSort {...ICON} />
                {labels.clearSort}
              </DropdownMenuItem>
            )}
            {(canMove || canPin || canFit || canHide) && <DropdownMenuSeparator />}
          </>
        )}
        {canMove && (
          <>
            <DropdownMenuItem
              disabled={first === column.id}
              onSelect={() => moveColumn(table, column.id, first!, "before")}
            >
              <IconArrowBarToLeft {...DIRECTIONAL} />
              {labels.moveToStart}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={last === column.id}
              onSelect={() => moveColumn(table, column.id, last!, "after")}
            >
              <IconArrowBarToRight {...DIRECTIONAL} />
              {labels.moveToEnd}
            </DropdownMenuItem>
          </>
        )}
        {canPin &&
          (pinned ? (
            <DropdownMenuItem onSelect={() => column.pin(false)}>
              <IconPinnedOff {...ICON} />
              {labels.unpin}
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onSelect={() => column.pin("left")}>
                <IconPin {...ICON} />
                {labels.pinStart}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => column.pin("right")}>
                <IconPin {...ICON} />
                {labels.pinEnd}
              </DropdownMenuItem>
            </>
          ))}
        {canFit && (
          <DropdownMenuItem onSelect={fit}>
            <IconArrowAutofitWidth {...ICON} />
            {labels.fitColumn}
          </DropdownMenuItem>
        )}
        {canHide && (
          <>
            {(canMove || canPin || canFit) && <DropdownMenuSeparator />}
            <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}>
              <IconEyeOff {...ICON} />
              {labels.hideColumn}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
