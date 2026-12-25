import { useMemo, useState } from "react";
import { ScrollView, Text as RNText, View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { BlockInput } from "./BlockInput";
import { markedText } from "./BlockText";
import { highlightColor } from "./colors";
import { EDITOR, textAlignOf } from "./Editor.tokens";
import { cellKey, tableLayout } from "./model";
import type { EditorBlockRowProps } from "./row-types";

/** How wide a column is: the room shared out, but never so narrow that words break or so wide that a small table spans a tablet. */
export function columnWidth(available: number, columns: number): number {
  return Math.floor(Math.max(EDITOR.columnMin, Math.min(EDITOR.columnMax, available / Math.max(1, columns))));
}

/* Loaded only when a document holds a table. A table wider than its place scrolls sideways inside it. */
export default function TableBlock({ block, shared, forced, resync, found }: Pick<EditorBlockRowProps, "block" | "shared" | "forced" | "resync" | "found">) {
  const theme = useTheme();
  const { editable, labels, on } = shared;
  const [available, setAvailable] = useState(0);
  const table = block.table;
  const rows = table?.rows ?? [];
  const header = Boolean(table?.header);
  const places = useMemo(() => (table ? tableLayout(table) : []), [table]);
  // The frame's two edges are part of the width, or a table that just fits would scroll by two points.
  const even = columnWidth(available - 2, rows[0]?.length ?? 1);
  const widthOf = (column: number) => { const own = table?.widths?.[column]; return typeof own === "number" && own > 0 ? Math.max(EDITOR.columnLeast, Math.round(own)) : even; };
  const span = (column: number, count: number) => { let total = 0; for (let c = column; c < column + count; c++) total += widthOf(c); return total; };
  const text = theme.type("sm", "normal", "normal");
  const edge = theme.color.border;
  return (
    // Until the width is known the columns are at their narrowest, so the table is drawn but not shown.
    <View testID={`editor-table-${block.id}`} style={{ flex: 1, opacity: available ? 1 : 0 }} onLayout={(event) => setAvailable(event.nativeEvent.layout.width)}>
      <ScrollView horizontal nestedScrollEnabled keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator contentContainerStyle={{ paddingBottom: theme.space[1] }}>
        <View role="table" style={{ borderWidth: 1, borderColor: edge, borderRadius: theme.radius.md, overflow: "hidden" }}>
          {rows.map((cells, row) => (
            <View key={row} role="row" style={{ flexDirection: "row" }}>
              {cells.map((cell, column) => {
                const place = places[row]?.[column] ?? { row, column, rowSpan: 1, colSpan: 1 };
                // A merged cell is drawn once, where it starts. In the rows under it, its place is kept by a piece with no line above, so it reads as one cell.
                if (place.column !== column) return null;
                const own = place.row === row;
                const anchor = rows[place.row]![place.column]!;
                const titled = (header && !place.row) || Boolean(anchor.header);
                const fill = highlightColor(theme, anchor.background) ?? (titled ? theme.color.bgSubtle : "transparent");
                const box = { width: span(column, place.colSpan), minHeight: theme.size.sm, backgroundColor: fill, borderStartWidth: column ? 1 : 0, borderStartColor: edge, borderTopWidth: own && row ? 1 : 0, borderTopColor: edge };
                if (!own) return <View key={cell.id} aria-hidden style={box} />;
                const key = cellKey(block.id, cell.id);
                const style = [text, { color: theme.color.text }, titled ? { fontWeight: theme.fontWeight.semibold } : null, cell.align ? { textAlign: textAlignOf(cell.align, shared.rtl) } : null];
                return (
                  <View key={cell.id} role={titled ? "columnheader" : "cell"} style={[box, { paddingHorizontal: theme.space[3], paddingVertical: theme.space[2.5] }]}>
                    {editable ? (
                      <BlockInput
                        unitKey={key}
                        unit={cell}
                        style={Object.assign({}, ...style)}
                        editable
                        cell
                        guard={false}
                        accessibilityLabel={labels.table.cell.replace("{row}", String(row + 1)).replace("{column}", String(column + 1))}
                        forced={forced?.key === key ? forced : undefined}
                        resync={resync?.key === key ? resync.n : 0}
                        comments={shared.comments}
                        decorations={found?.get(key)}
                        on={on}
                      />
                    ) : <RNText selectable style={style}>{markedText(cell, theme, { onLinkPress: on.link, onCommentPress: on.comment, comments: shared.comments, decorations: found?.get(key), size: text.fontSize })}</RNText>}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
