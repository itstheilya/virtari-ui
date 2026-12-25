import { forwardRef } from "react";
import type { ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import type { TabsProps, TabsSize, TabsVariant } from "@virtari-packages/react-tabs";
import {
  IconLayoutGrid,
  IconLayoutKanban,
  IconLayoutList,
  IconTable,
} from "@virtari-packages/react-icons";
import { cn } from "@virtari-packages/utils";

import { viewLabel } from "../labels";
import { useDataTableContext } from "../DataTableContext";
import type { DataTableViewMode } from "../types";

export interface DataTableViewModeToggleProps
  extends Omit<
    TabsProps,
    "children" | "defaultValue" | "onValueChange" | "value"
  > {
  /** Which modes to show — table, cards and list by default. Add
   * `board` when the board has a `groupBy` column. */
  modes?: DataTableViewMode[];
  /** Custom labels per mode. */
  labels?: Partial<Record<DataTableViewMode, ReactNode>>;
  /** Custom icons per mode. */
  icons?: Partial<Record<DataTableViewMode, ReactNode>>;
  /** Tabs visual style. Defaults to the design-system segmented control. */
  variant?: TabsVariant;
  /** Size preset shared with Button/Input/Select. */
  size?: TabsSize;
}

const DEFAULT_MODES: DataTableViewMode[] = ["table", "cards", "list"];

const DEFAULT_ICON_PROPS = {
  size: 14,
  stroke: 1.75,
  "aria-hidden": true as const,
  focusable: false as const,
};

const DEFAULT_ICONS: Record<DataTableViewMode, ReactNode> = {
  table: <IconTable {...DEFAULT_ICON_PROPS} />,
  cards: <IconLayoutGrid {...DEFAULT_ICON_PROPS} />,
  list: <IconLayoutList {...DEFAULT_ICON_PROPS} />,
  board: <IconLayoutKanban {...DEFAULT_ICON_PROPS} />,
};

function iconForMode(
  icons: Partial<Record<DataTableViewMode, ReactNode>> | undefined,
  mode: DataTableViewMode,
) {
  if (icons && Object.prototype.hasOwnProperty.call(icons, mode)) {
    return icons[mode];
  }
  return DEFAULT_ICONS[mode];
}

export const DataTableViewModeToggle = forwardRef<
  HTMLDivElement,
  DataTableViewModeToggleProps
>(function DataTableViewModeToggle(
  {
    modes = DEFAULT_MODES,
    labels,
    icons,
    variant = "segmented",
    size = "md",
    className,
    ...props
  },
  ref,
) {
  const { viewMode, setViewMode, labels: words } = useDataTableContext();
  return (
    <Tabs
      ref={ref}
      value={viewMode}
      onValueChange={(value) => setViewMode(value as DataTableViewMode)}
      className={cn("vds-data-table-view-toggle", className)}
      {...props}
    >
      <TabsList
        variant={variant}
        size={size}
        aria-label={words.viewMode}
      >
        {modes.map((m) => {
          const icon = iconForMode(icons, m);
          const label = labels?.[m] ?? viewLabel(words, m);
          return (
            <TabsTrigger
              key={m}
              value={m}
              aria-label={typeof label === "string" ? undefined : viewLabel(words, m)}
            >
              {icon ? (
                <span className="vds-data-table-view-toggle-icon">
                  {icon}
                </span>
              ) : null}
              <span className="vds-data-table-view-toggle-label">
                {label}
              </span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
});
