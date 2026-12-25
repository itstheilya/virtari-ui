import { forwardRef, useId, useMemo, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import { Badge } from "@virtari-packages/react-badge";
import type { BadgeColor } from "@virtari-packages/react-badge";
import { cn } from "@virtari-packages/utils";

import { useDataTableContext } from "../DataTableContext";
import { DataTableBoardContext } from "../drag-context";
import type { BoardInfo } from "../drag-context";
import { DataTableCards } from "./Cards";
import type { DataTableCardsProps } from "./Cards";
import { RowCard } from "./RowCard";
import { RowBatch } from "./RowBatch";
import { useViewRows } from "./use-view-rows";

export interface DataTableBoardLane {
  /** Value of the `groupBy` column for the cards in this lane. */
  value: unknown;
  label?: string;
  color?: BadgeColor;
}

export interface DataTableBoardProps extends DataTableCardsProps {
  /** Column whose value decides the lane. Without it the board is a grid of cards. */
  groupBy?: string;
  /** Lanes in order. Name them here so that an empty lane stays on the board.
   * By default there is a lane for every value found in the data. */
  lanes?: readonly (DataTableBoardLane | string)[];
  /** Shown at the end of a lane, for example an add button. */
  renderLaneFooter?: (lane: DataTableBoardLane) => ReactNode;
}

const laneKey = (value: unknown) => `${typeof value}:${String(value)}`;

/** Cards in lanes, one lane per value of a column. */
export const DataTableBoard = forwardRef<HTMLDivElement, DataTableBoardProps>(
  function DataTableBoard({ groupBy, lanes, renderLaneFooter, ...props }, ref) {
    if (!groupBy) return <DataTableCards ref={ref} {...props} />;
    return (
      <BoardLanes
        ref={ref}
        groupBy={groupBy}
        lanes={lanes}
        renderLaneFooter={renderLaneFooter}
        {...props}
      />
    );
  },
);

const BoardLanes = forwardRef<HTMLDivElement, DataTableBoardProps & { groupBy: string }>(
  function BoardLanes(
    {
      groupBy,
      lanes: laneList,
      renderLaneFooter,
      renderCard,
      emptyMessage: _emptyMessage,
      skipColumns = [],
      className,
      ...props
    },
    ref,
  ) {
    const { table, labels } = useDataTableContext();
    const id = useId();
    /* The lane already says what this column says. */
    const { rows, layout, watch } = useViewRows([...skipColumns, groupBy]);
    const core = table.getCoreRowModel().rows;
    /* Lanes found in the data keep their place while cards move between them,
     * and a lane stays when its last card leaves. */
    const [seen] = useState(() => new Map<string, Map<string, unknown>>());
    const lanes = useMemo(() => {
      const found = new Map<string, Required<Pick<DataTableBoardLane, "label">> & DataTableBoardLane>();
      const add = (lane: DataTableBoardLane) => {
        const key = laneKey(lane.value);
        if (found.has(key)) return;
        const empty = lane.value === undefined || lane.value === null || lane.value === "";
        found.set(key, { ...lane, label: lane.label ?? (empty ? labels.noLane : String(lane.value)) });
      };
      for (const lane of laneList ?? []) {
        add(typeof lane === "string" ? { value: lane } : lane);
      }
      /* A value no lane was named for still gets one, so no card disappears. */
      let values = seen.get(groupBy);
      if (!values) seen.set(groupBy, (values = new Map()));
      for (const row of core) {
        const value = row.getValue(groupBy);
        values.set(laneKey(value), value);
      }
      for (const value of values.values()) add({ value });
      return found;
    }, [core, groupBy, labels, laneList, seen]);

    const cards = new Map<string, Row<unknown>[]>();
    for (const row of rows) {
      const key = laneKey(row.getValue(groupBy));
      const lane = cards.get(key);
      if (lane) lane.push(row);
      else cards.set(key, [row]);
    }

    const info = useMemo<BoardInfo>(
      () => ({
        columnId: groupBy,
        lanes: [...lanes].map(([key, lane]) => ({ key, value: lane.value, label: lane.label })),
      }),
      [groupBy, lanes],
    );

    return (
      <DataTableBoardContext.Provider value={info}>
        <div
          ref={ref}
          role="group"
          tabIndex={0}
          aria-label={labels.boardView}
          data-vds-liquid="off"
          className={cn("vds-data-table-board", className)}
          {...props}
        >
          {[...lanes].map(([key, lane], laneIndex) => {
            const items = cards.get(key) ?? [];
            const headingId = `${id}-lane-${laneIndex}`;
            return (
              <div
                key={key}
                role="group"
                aria-labelledby={headingId}
                data-lane={key}
                className="vds-data-table-lane"
              >
                <div className="vds-data-table-lane-header">
                  <Badge id={headingId} color={lane.color ?? "neutral"} dot>
                    {lane.label}
                  </Badge>
                  <span className="vds-data-table-lane-count">{items.length.toLocaleString()}</span>
                </div>
                <div role="list" data-drop-axis="block" className="vds-data-table-lane-cards">
                  <RowBatch
                    rows={items}
                    render={(row, index) =>
                      renderCard ? (
                        renderCard(row, index)
                      ) : (
                        <RowCard key={row.id} row={row} layout={layout} watch={watch(row)} />
                      )
                    }
                  />
                  {items.length === 0 && (
                    <div role="listitem" className="vds-data-table-lane-empty">
                      {labels.emptyLane}
                    </div>
                  )}
                </div>
                {renderLaneFooter?.(lane)}
              </div>
            );
          })}
        </div>
      </DataTableBoardContext.Provider>
    );
  },
);
