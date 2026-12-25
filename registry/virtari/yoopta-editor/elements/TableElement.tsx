import type { CSSProperties } from "react";
import type { PluginElementRenderProps } from "@yoopta/editor";

type TableProps = { columnWidths?: unknown };
type CellProps = { asHeader?: unknown; colSpan?: unknown; rowSpan?: unknown; backgroundColor?: unknown; align?: unknown };

const span = (value: unknown) => (typeof value === "number" && Number.isInteger(value) && value > 1 && value <= 1000 ? value : undefined);
/** A stored fill is a Virtari color token or a hex value; anything else is not drawn. */
const fill = (value: unknown) =>
  typeof value === "string" && /^(#[0-9a-f]{3,8}|var\(--vds-color-[a-z0-9-]+\))$/i.test(value.trim()) ? value.trim() : undefined;
const ALIGN: Record<string, CSSProperties["textAlign"]> = { left: "left", center: "center", right: "right", start: "start", end: "end", justify: "justify" };

/** The table, with the widths its document gives its columns. */
export function TableElement({ attributes, children, element }: PluginElementRenderProps) {
  const stored = ((element.props ?? {}) as TableProps).columnWidths;
  const widths = Array.isArray(stored) ? stored.filter((width): width is number => typeof width === "number" && width > 0) : [];

  return (
    <table {...attributes} data-sized={widths.length ? "" : undefined}>
      {widths.length ? (
        <colgroup contentEditable={false}>
          {widths.map((width, index) => (
            <col key={index} style={{ inlineSize: width }} />
          ))}
        </colgroup>
      ) : null}
      <tbody>{children}</tbody>
    </table>
  );
}

/**
 * One cell. Yoopta's own cell draws none of what the cell says of itself, so a
 * title cell, a merged cell and a colored cell from another Virtari editor are
 * drawn here.
 */
export function TableCellElement({ attributes, children, element }: PluginElementRenderProps) {
  const props = (element.props ?? {}) as CellProps;
  const background = fill(props.backgroundColor);
  const align = typeof props.align === "string" ? ALIGN[props.align] : undefined;
  const style: CSSProperties | undefined = background || align ? { backgroundColor: background, textAlign: align } : undefined;

  return (
    <td {...attributes} colSpan={span(props.colSpan)} rowSpan={span(props.rowSpan)} data-header={props.asHeader ? "" : undefined} style={style}>
      {children}
    </td>
  );
}
