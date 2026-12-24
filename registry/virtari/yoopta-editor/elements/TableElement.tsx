import type { PluginElementRenderProps } from "@yoopta/editor";

/** The upstream table spreads its Slate options (headerRow, columnWidths) onto the DOM. */
export function TableElement({ attributes, children }: PluginElementRenderProps) {
  return (
    <table {...attributes}>
      <tbody>{children}</tbody>
    </table>
  );
}
