import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import type { Row } from "@tanstack/react-table";
import { Card } from "@virtari-packages/react-card";
import { cn } from "@virtari-packages/utils";

import { useDataTableDrag } from "../drag-context";
import type { CardLayout } from "../utils/card-layout";
import { RowParts } from "./RowParts";

interface ItemProps {
  row: Row<unknown>;
  layout: CardLayout;
  watch: unknown[];
  /** Replaces the parts inside; the item keeps its frame, selection and drag. */
  children?: ReactNode;
}

/** Gives an item its row attributes, and makes it draggable when dragging is on. */
function DraggableItem({
  row,
  children,
}: {
  row: Row<unknown>;
  children: (
    props: HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | undefined>,
    ref?: Ref<HTMLElement>,
  ) => ReactElement;
}) {
  const drag = useDataTableDrag();
  const attributes = {
    role: "listitem",
    "data-row-id": row.id,
    "data-selected": row.getIsSelected() ? "" : undefined,
  };
  if (!drag?.rows) return children(attributes);
  return (
    <drag.RowItem row={row}>
      {(binding) => children({ ...attributes, ...binding.props }, binding.ref)}
    </drag.RowItem>
  );
}

export function RowCard({ row, layout, watch, children }: ItemProps) {
  return (
    <DraggableItem row={row}>
      {(props, ref) => (
        <Card
          {...props}
          ref={ref as Ref<HTMLDivElement>}
          size="sm"
          variant="soft"
          className={cn("vds-data-table-card", props.className)}
        >
          {children ?? <RowParts row={row} layout={layout} watch={watch} />}
        </Card>
      )}
    </DraggableItem>
  );
}

export function RowListItem({ row, layout, watch, children }: ItemProps) {
  return (
    <DraggableItem row={row}>
      {(props, ref) => (
        <div
          {...props}
          ref={ref as Ref<HTMLDivElement>}
          data-custom={children ? "" : undefined}
          className={cn("vds-data-table-list-item", props.className)}
        >
          {children ?? <RowParts row={row} layout={layout} watch={watch} />}
        </div>
      )}
    </DraggableItem>
  );
}
