import { memo, useCallback, useState, type ReactNode } from "react";
import { FlatList, Platform, StyleSheet, View, type ListRenderItemInfo, type StyleProp, type ViewStyle } from "react-native";
import { Surface, useTheme, useCorner } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { SELECTED_STRIPE, tableAccent, tableColors } from "@virtari-packages/native-table";
import { Text } from "@virtari-packages/native-text";
import { useDataTableContext, useRowSettings } from "./context";
import { VIRTUAL_HEIGHT } from "./DataTable.tokens";
import { CellContent, usePrimaryProps } from "./Row";
import { DataTableEmpty, DataTableLoadingOverlay, MoreRows, Skeleton } from "./Status";
import { SwipeRow, justSwiped } from "./SwipeRow";
import { keyOf, virtualProps } from "./TableView";
import type { Column, Row } from "./types";

const web = Platform.OS === "web";

export interface DataTableListProps<TData> {
  /** Draws a whole row your way. The card, its press and its swipe actions stay. */
  renderItem?: (row: Row<TData>, index: number) => ReactNode;
  emptyMessage?: ReactNode;
  /** Columns to leave off the card. */
  skipColumns?: string[];
  accessibilityLabel?: string;
  /** A virtualized list is 480 points high unless you give it a height or `flex: 1`. */
  style?: StyleProp<ViewStyle>;
}

/** Each row as a card: a title, then label and value for every other column. For narrow screens. */
export function DataTableListView<TData>({ renderItem: draw, emptyMessage, skipColumns, accessibilityLabel, style }: DataTableListProps<TData>) {
  const theme = useTheme();
  const { table, virtualization, loading, labels, hasMore, loadMore, metrics } = useDataTableContext<TData>();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const { rows } = table.getRowModel();
  const { rowSelection } = table.getState();
  const columns = table.getVisibleLeafColumns();
  const skipped = skipColumns?.join("\n") ?? "";
  const render = useCallback((row: Row<TData>, index: number) => (
    <Card key={row.id} row={row} index={index} columns={columns} skipped={skipped} selected={!!rowSelection[row.id]} draw={draw} />
  ), [columns, skipped, rowSelection, draw]);
  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<Row<TData>>) => render(item, index), [render]);
  const gap = theme.spacing.stackGap;
  const radius = useCorner(theme.radius.card);

  if (!rows.length) {
    return (
      <View style={style} onLayout={(event) => setBox(event.nativeEvent.layout)}>
        <Surface radius={radius} style={styles.clip}>
          {loading ? <Skeleton widths={[box.width * 0.6, box.width * 0.4]} height={metrics.minHeight + 12} /> : <DataTableEmpty>{emptyMessage}</DataTableEmpty>}
        </Surface>
      </View>
    );
  }
  const flat = StyleSheet.flatten(style) as ViewStyle | undefined;
  const sized = flat && (flat.height !== undefined || flat.flex !== undefined || flat.flexGrow !== undefined || flat.maxHeight !== undefined);
  return (
    <View style={[virtualization && !sized ? { height: VIRTUAL_HEIGHT } : null, style]} onLayout={(event) => setBox(event.nativeEvent.layout)}>
      {virtualization ? (
        <FlatList
          role="list"
          accessibilityLabel={accessibilityLabel ?? labels.table}
          data={rows}
          keyExtractor={keyOf}
          renderItem={renderItem}
          {...virtualProps({ estimateRowSize: 140, ...virtualization }, box.height)}
          onEndReached={hasMore ? loadMore : undefined}
          onEndReachedThreshold={0.6}
          nestedScrollEnabled
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap }}
          ListFooterComponent={MoreRows}
          style={styles.fill}
        />
      ) : <View role="list" accessibilityLabel={accessibilityLabel ?? labels.table} style={{ gap }}>{rows.map(render)}<MoreRows /></View>}
      <DataTableLoadingOverlay />
    </View>
  );
}

interface CardProps<TData> { row: Row<TData>; index: number; columns: Column<TData>[]; skipped: string; selected: boolean; draw?: DataTableListProps<TData>["renderItem"] }

function CardInner<TData>({ row, index, columns, skipped, selected, draw }: CardProps<TData>) {
  const theme = useTheme();
  const { metrics, onRowPress, swipeActions, openActions } = useRowSettings<TData>();
  const actions = swipeActions?.(row);
  const hasActions = !!(actions?.start?.length || actions?.end?.length);
  const primary = usePrimaryProps(row, selected, actions);
  const skip = skipped.split("\n");
  const place = (column: Column<TData>) => column.columnDef.card ?? (column.hasValue ? "field" : "corner");
  const shown = columns.filter((column) => !skip.includes(column.id) && place(column) !== "hidden");
  const title = shown.find((column) => place(column) === "title") ?? shown.find((column) => place(column) === "field");
  const at = title ? shown.indexOf(title) : 0;
  const corners = shown.filter((column) => place(column) === "corner");
  const before = corners.filter((column) => shown.indexOf(column) < at), after = corners.filter((column) => shown.indexOf(column) >= at);
  const fields = shown.filter((column) => column !== title && !corners.includes(column));
  const accent = tableAccent(theme, "primary");
  const radius = useCorner(theme.radius.card);

  const body = draw ? draw(row, index) : (
    <>
      <View style={[styles.head, { gap: theme.space[3], minHeight: theme.size["2xs"] }]}>
        {before.map((column) => <CellContent key={column.id} row={row} column={column} />)}
        {title ? (
          <View {...primary} style={styles.fill}><CellContent strong row={row} column={{ ...title, columnDef: { ...title.columnDef, align: "start", numeric: false } }} /></View>
        ) : null}
        {after.map((column) => <CellContent key={column.id} row={row} column={column} />)}
      </View>
      {fields.map((column) => (
        <View key={column.id} style={[styles.field, { gap: theme.space[4], minHeight: 28 }]}>
          <Text tone="muted" numberOfLines={1} accessible={web ? undefined : false} importantForAccessibility="no" aria-hidden={web ? undefined : true} style={[theme.type(metrics.text), styles.name]}>{column.label}</Text>
          <View style={styles.value}><CellContent row={row} column={{ ...column, columnDef: { ...column.columnDef, align: "end" } }} spoken={web ? undefined : column.label} /></View>
        </View>
      ))}
    </>
  );
  const look: ViewStyle = { padding: theme.space[4], gap: theme.space[1] };
  const layers = (pressed: boolean) => (
    <>
      {selected || pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: pressed ? tableColors(theme).pressed : accent.selected }]} /> : null}
      {selected ? <View pointerEvents="none" style={[styles.stripe, { backgroundColor: accent.solid }]} /> : null}
    </>
  );
  const card = onRowPress || hasActions ? (
    <Pressable
      accessible={web ? undefined : false}
      onPress={onRowPress ? () => { if (!justSwiped()) onRowPress(row); } : undefined}
      onLongPress={hasActions ? (event) => { if (!justSwiped()) openActions(row, { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY }); } : undefined}
      hitSlop={0}
      radius={radius}
      ringInset
      style={look}
    >
      {({ pressed, hovered }) => <>{layers(pressed || (hovered && !!onRowPress))}{body}</>}
    </Pressable>
  ) : <View style={look}>{layers(false)}{body}</View>;
  return (
    <View role="listitem">
      <Surface radius={radius}>
        {hasActions ? <SwipeRow actions={actions!} style={{ borderRadius: radius }}>{card}</SwipeRow> : <View style={[styles.clip, { borderRadius: radius }]}>{card}</View>}
      </Surface>
    </View>
  );
}
const Card = memo(CardInner) as typeof CardInner;

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  fill: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center" },
  field: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { flexShrink: 1 },
  value: { flex: 1, alignItems: "flex-end" },
  stripe: { position: "absolute", top: 0, bottom: 0, start: 0, width: SELECTED_STRIPE },
});
