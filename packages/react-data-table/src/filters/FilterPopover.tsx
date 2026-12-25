import type { ReactNode } from "react";
import type { Column } from "@tanstack/react-table";
import { Button } from "@virtari-packages/react-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@virtari-packages/react-popover";
import { cn } from "@virtari-packages/utils";
import { IconFilter, IconFilterFilled } from "@virtari-packages/react-icons";

import { useDataTableStatic } from "../DataTableContext";
import { columnLabel } from "../utils/column-label";
import { useColumnFilter } from "../use-column-filter";

export interface FilterPopoverProps<TData = unknown, TValue = unknown> {
  column: Column<TData, TValue>;
  /** Body of the popover — a filter control (e.g., `<TextFilter column={col} />`). */
  children: ReactNode;
  /** Trigger content — defaults to a funnel glyph. */
  trigger?: ReactNode;
  className?: string;
  /** Side the popover opens to. */
  side?: "top" | "right" | "bottom" | "left";
}

export function FilterPopover<TData, TValue>({
  column,
  children,
  trigger,
  className,
  side = "bottom",
}: FilterPopoverProps<TData, TValue>) {
  const { labels } = useDataTableStatic();
  const { isActive, clear } = useColumnFilter(column);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="2xs"
          variant={isActive ? "soft" : "ghost"}
          color={isActive ? "primary" : "contrast"}
          iconOnly={trigger === undefined}
          aria-label={labels.filterColumn(columnLabel(column as Column<unknown, unknown>))}
          data-active={isActive ? "" : undefined}
          className={cn("vds-data-table-filter-trigger", className)}
        >
          {trigger ?? (
            isActive ? (
              <IconFilterFilled size={14} stroke={1.75} aria-hidden focusable={false} />
            ) : (
              <IconFilter size={14} stroke={1.75} aria-hidden focusable={false} />
            )
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} align="start" sideOffset={4}>
        <div className="vds-data-table-filter-popover">
          {children}
          {isActive && (
            <Button type="button" size="xs" variant="ghost" color="contrast" onClick={clear}>
              {labels.clearFilter}
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
