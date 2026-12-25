import { memo, type ReactNode } from "react";
import { Platform, StyleSheet, View, type AccessibilityActionEvent, type TextStyle, type ViewStyle } from "react-native";
import { ContentStyleContext, controlText, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { PinnedCell, SELECTED_STRIPE, tableAccent, tableColors } from "@virtari-packages/native-table";
import { Text } from "@virtari-packages/native-text";
import { flexRender } from "./columns";
import { RowPlace } from "./Drag";
import { useRowSettings, type RowActions } from "./context";
import { SwipeRow, justSwiped } from "./SwipeRow";
import type { Cell, Column, Row } from "./types";

const web = Platform.OS === "web";

export interface ColumnLayout<TData = unknown> {
  column: Column<TData>;
  width: number;
  sticky: false | "start" | "end";
  shift: number;
  outer: boolean;
  /** Names the row for screen readers and carries its actions. */
  primary: boolean;
}

export const alignOf = <TData,>({ columnDef }: Column<TData>) => columnDef.align ?? (columnDef.numeric ? "end" : "start");
export const flexAlign = { start: "flex-start", center: "center", end: "flex-end" } as const;

/** What a column draws for a row: its own renderer, or the value as text. */
export function CellContent<TData>({ row, column, spoken, strong = false, small = false }: { row: Row<TData>; column: Column<TData>; spoken?: string; strong?: boolean; small?: boolean }) {
  const theme = useTheme();
  const { getTable, metrics, labels } = useRowSettings<TData>();
  const { columnDef } = column;
  const text: TextStyle = { ...theme.type(small ? "xs" : metrics.text, strong ? "medium" : "normal"), color: theme.color.text, fontVariant: columnDef.numeric ? ["tabular-nums"] : undefined };
  const getValue = () => row.getValue(column.id);
  const cell: Cell<TData> = { id: `${row.id}_${column.id}`, row, column, getValue };
  const own = columnDef.cell === undefined ? getValue() : flexRender(columnDef.cell, { table: getTable(), row, column, cell, getValue });
  const plain = own == null || typeof own === "boolean" ? "" : typeof own === "string" || typeof own === "number" ? String(own) : null;
  if (plain !== null) {
    if (!plain && !column.hasValue) return null;
    return (
      <Text
        align={alignOf(column)}
        numberOfLines={columnDef.wrap ? undefined : 1}
        accessibilityLabel={spoken === undefined ? plain ? undefined : labels.noValue : `${spoken}, ${plain || labels.noValue}`}
        style={[text, plain ? null : { color: theme.color.textMuted }]}
      >
        {plain || "—"}
      </Text>
    );
  }
  return (
    <ContentStyleContext.Provider value={{ color: theme.color.text, text, iconSize: metrics.icon + 2 }}>
      {controlText(own as ReactNode, columnDef.wrap ? undefined : { numberOfLines: 1 })}
    </ContentStyleContext.Provider>
  );
}

/**
 * Phones have no table navigation. The cell that names the row is the one stop that
 * opens it, says whether it is selected, and offers its swipe actions.
 */
export function usePrimaryProps<TData>(row: Row<TData>, selected: boolean, actions?: RowActions) {
  const { rowLabel, onRowPress, labels } = useRowSettings<TData>();
  const all = [...(actions?.start ?? []), ...(actions?.end ?? [])];
  if (web || (!onRowPress && !all.length && !selected)) return null;
  return {
    accessible: true,
    accessibilityRole: onRowPress ? "button" as const : undefined,
    accessibilityLabel: rowLabel(row),
    accessibilityState: { selected },
    accessibilityActions: [...(onRowPress ? [{ name: "activate" }] : []), ...all.map(({ id, label }) => ({ name: id, label }))],
    accessibilityHint: all.length && !onRowPress ? labels.rowActions : undefined,
    onAccessibilityAction: ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
      if (actionName === "activate") onRowPress?.(row);
      else all.find(({ id }) => id === actionName)?.onPress();
    },
  };
}

export interface TableRowProps<TData> {
  row: Row<TData>;
  /** Place among all rows, for screen readers and stripes. */
  position: number;
  last: boolean;
  layout: ColumnLayout<TData>[];
  selected: boolean;
  /** Pulling a row aside and scrolling the table sideways are the same movement, so only a table that fits has it. */
  swipe: boolean;
}

function DataTableRowInner<TData>({ row, position, last, layout, selected, swipe }: TableRowProps<TData>) {
  const theme = useTheme();
  const { metrics, bordered, striped, onRowPress, swipeActions, openActions } = useRowSettings<TData>();
  const colors = tableColors(theme), accent = tableAccent(theme, "primary");
  const actions = swipeActions?.(row);
  const hasActions = !!(actions?.start?.length || actions?.end?.length);
  const primary = usePrimaryProps(row, selected, actions);
  const base = selected ? accent.selected : striped && position % 2 === 1 ? colors.stripe : null;
  const divider: ViewStyle | null = bordered !== "none" && !last ? { borderBottomWidth: 1, borderBottomColor: colors.divider } : null;

  const cells = (pressed: boolean) => (
    <>
      {pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.pressed }]} /> : null}
      {layout.map(({ column, width, sticky, shift, outer, primary: names }, at) => {
        const props = {
          // On a phone `role` would win over the button role of the cell that names the row.
          role: names ? (primary ? undefined : "rowheader" as const) : "cell" as const,
          ...(names ? primary : null),
          style: [
            styles.cell,
            { width, minHeight: metrics.minHeight, paddingHorizontal: column.hasValue ? metrics.paddingHorizontal : theme.space[1], paddingVertical: metrics.paddingVertical, alignItems: flexAlign[alignOf(column)] },
            divider,
            bordered === "grid" && at < layout.length - 1 ? { borderEndWidth: 1, borderEndColor: colors.divider } : null,
          ],
          children: <CellContent row={row} column={column} spoken={web ? undefined : column.label} />,
        };
        return sticky
          ? <PinnedCell key={column.id} {...props} edge={sticky} shift={shift} outer={outer} tints={[base, pressed ? colors.pressed : null]} />
          : <View key={column.id} {...props} />;
      })}
      {selected ? <PinnedCell edge="start" outer={false} pointerEvents="none" style={styles.stripe}><View style={[styles.fill, { backgroundColor: accent.solid }]} /></PinnedCell> : null}
    </>
  );
  const look = [styles.row, base ? { backgroundColor: base } : null];
  const aria = web ? { "aria-rowindex": position + 2 } : null;
  const body = onRowPress || hasActions ? (
    <Pressable
      role="row"
      {...aria}
      accessible={web ? undefined : false}
      onPress={onRowPress ? () => { if (!justSwiped()) onRowPress(row); } : undefined}
      onLongPress={hasActions ? (event) => { if (!justSwiped()) openActions(row, { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY }); } : undefined}
      hitSlop={0}
      ringInset
      style={look}
    >
      {({ pressed, hovered }) => cells(pressed || (hovered && !!onRowPress))}
    </Pressable>
  ) : <View role="row" {...aria} style={look}>{cells(false)}</View>;
  return <RowPlace id={row.id}>{hasActions && swipe ? <SwipeRow actions={actions!}>{body}</SwipeRow> : body}</RowPlace>;
}

/** A row draws again only when its data, selection, columns or settings change. */
export const DataTableRow = memo(DataTableRowInner) as typeof DataTableRowInner;

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "stretch", minWidth: "100%" },
  cell: { justifyContent: "center", flexShrink: 0, overflow: "hidden" },
  stripe: { position: "absolute", top: 0, bottom: 0, start: 0, width: SELECTED_STRIPE },
  fill: { flex: 1 },
});
