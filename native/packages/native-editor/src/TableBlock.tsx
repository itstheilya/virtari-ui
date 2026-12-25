import { useState } from "react";
import { ScrollView, Text as RNText, View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { BlockInput } from "./BlockInput";
import { markedText } from "./BlockText";
import { EDITOR } from "./Editor.tokens";
import { cellKey } from "./model";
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
  const rows = block.table?.rows ?? [];
  const header = Boolean(block.table?.header);
  // The frame's two edges are part of the width, or a table that just fits would scroll by two points.
  const width = columnWidth(available - 2, rows[0]?.length ?? 1);
  const text = theme.type("sm", "normal", "normal");
  return (
    // Until the width is known the columns are at their narrowest, so the table is drawn but not shown.
    <View testID={`editor-table-${block.id}`} style={{ flex: 1, opacity: available ? 1 : 0 }} onLayout={(event) => setAvailable(event.nativeEvent.layout.width)}>
      {(
        <ScrollView horizontal nestedScrollEnabled keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator contentContainerStyle={{ paddingBottom: theme.space[1] }}>
          <View role="table" style={{ borderWidth: 1, borderColor: theme.color.border, borderRadius: theme.radius.md, overflow: "hidden" }}>
            {rows.map((cells, row) => (
              <View key={row} role="row" style={{ flexDirection: "row", borderTopWidth: row ? 1 : 0, borderTopColor: theme.color.border, backgroundColor: header && !row ? theme.color.bgSubtle : "transparent" }}>
                {cells.map((cell, column) => {
                  const key = cellKey(block.id, cell.id);
                  const style = [text, { color: theme.color.text }, header && !row ? { fontWeight: theme.fontWeight.semibold } : null];
                  return (
                    <View key={cell.id} role={header && !row ? "columnheader" : "cell"} style={{ width, minHeight: theme.size.sm, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2.5], borderStartWidth: column ? 1 : 0, borderStartColor: theme.color.border }}>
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
                      ) : <RNText selectable style={style}>{markedText(cell, theme, { onLinkPress: on.link, onCommentPress: on.comment, comments: shared.comments, decorations: found?.get(key) })}</RNText>}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
