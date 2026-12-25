import { memo, useCallback, useMemo, useState, type ReactNode } from "react";
import { FlatList, Platform, StyleSheet, View, type ListRenderItemInfo, type StyleProp, type ViewStyle } from "react-native";
import { ContentStyleContext, Surface, useCorner, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { SELECTED_STRIPE, tableAccent, tableColors } from "@virtari-packages/native-table";
import { Text } from "@virtari-packages/native-text";
import { useDataTableContext, useRowSettings } from "./context";
import { CARD_WIDTH, VIRTUAL_HEIGHT } from "./DataTable.tokens";
import { RowPlace } from "./Drag";
import { CellContent, usePrimaryProps } from "./Row";
import { DataTableEmpty, DataTableLoadingOverlay, MoreRows, Skeleton } from "./Status";
import { SwipeRow, justSwiped } from "./SwipeRow";
import { virtualProps } from "./TableView";
import type { Column, Row } from "./types";

const web = Platform.OS === "web";

export interface DataTableListProps<TData> {
  /** Draws a whole row your way. The frame, its press and its swipe actions stay. */
  renderItem?: (row: Row<TData>, index: number) => ReactNode;
  emptyMessage?: ReactNode;
  /** Columns to leave out. */
  skipColumns?: string[];
  accessibilityLabel?: string;
  /** A virtualized view is 480 points high unless you give it a height or `flex: 1`. */
  style?: StyleProp<ViewStyle>;
}

/** Each row as a card: a title, then label and value for the other columns. Cards stand side by side where there is room. */
export const DataTableCards = <TData,>(props: DataTableListProps<TData>) => <Items {...props} as="cards" />;

/** Each row as a compact item on one surface: a title, with the other columns small below it. For long lists on a phone. */
export const DataTableListView = <TData,>(props: DataTableListProps<TData>) => <Items {...props} as="list" />;

function Items<TData>({ as, renderItem: draw, emptyMessage, skipColumns, accessibilityLabel, style }: DataTableListProps<TData> & { as: "cards" | "list" }) {
  const theme = useTheme();
  const { table, virtualization, loading, labels, hasMore, loadMore, metrics } = useDataTableContext<TData>();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const { rows } = table.getRowModel();
  const { rowSelection } = table.getState();
  const columns = table.getVisibleLeafColumns();
  const skipped = skipColumns?.join("\n") ?? "";
  const places = useMemo(() => placeColumns(columns, skipped.split("\n")), [columns, skipped]);
  const cards = as === "cards";
  const radius = useCorner(cards ? theme.radius.card : theme.radius.dataTable);
  const gap = cards ? theme.spacing.stackGap : 0;
  const across = cards ? Math.max(1, Math.floor((box.width + gap) / (CARD_WIDTH + gap))) : 1;
  const lines = useMemo(() => Array.from({ length: Math.ceil(rows.length / across) }, (_, line) => rows.slice(line * across, (line + 1) * across)), [rows, across]);

  const render = useCallback((line: Row<TData>[], at: number) => {
    const items = line.map((row, i) => (
      <Item key={row.id} as={as} row={row} index={at * across + i} gap={gap} places={places} shared={across > 1} selected={!!rowSelection[row.id]} last={at * across + i === rows.length - 1} draw={draw} />
    ));
    if (across === 1) return items[0]!;
    // The last line keeps the width of the others.
    return <View key={line[0]!.id} style={[styles.line, { gap }]}>{items}{Array.from({ length: across - line.length }, (_, i) => <View key={i} style={styles.fill} />)}</View>;
  }, [as, across, gap, places, rowSelection, rows.length, draw]);
  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<Row<TData>[]>) => render(item, index), [render]);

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
  const label = accessibilityLabel ?? labels.table;
  const body = virtualization ? (
    <FlatList
      role="list"
      accessibilityLabel={label}
      data={lines}
      keyExtractor={(line) => line[0]!.id}
      renderItem={renderItem}
      {...virtualProps({ estimateRowSize: cards ? 140 : 72, ...virtualization }, box.height)}
      onEndReached={hasMore ? loadMore : undefined}
      onEndReachedThreshold={0.6}
      nestedScrollEnabled
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap }}
      ListFooterComponent={MoreRows}
      style={styles.fill}
    />
  ) : <View role="list" accessibilityLabel={label} style={{ gap }}>{lines.map(render)}<MoreRows /></View>;
  const bounded = !!virtualization || !!sized;
  return (
    <View style={[virtualization && !sized ? { height: VIRTUAL_HEIGHT } : null, style]} onLayout={(event) => setBox(event.nativeEvent.layout)}>
      {cards ? body : (
        <Surface radius={radius} style={bounded ? styles.fill : null}>
          <View style={[styles.clip, { borderRadius: radius }, bounded ? styles.fill : null]}>{body}</View>
        </Surface>
      )}
      <DataTableLoadingOverlay />
    </View>
  );
}

interface Places<TData> { before: Column<TData>[]; title?: Column<TData>; subtitle: Column<TData>[]; badge: Column<TData>[]; field: Column<TData>[]; after: Column<TData>[] }

/** Sorts the visible columns into the places a card or a list item has. */
function placeColumns<TData>(columns: Column<TData>[], skip: string[]): Places<TData> {
  const place = (column: Column<TData>) => column.columnDef.card ?? (column.hasValue ? "field" : "corner");
  const shown = columns.filter((column) => !skip.includes(column.id) && place(column) !== "hidden");
  const title = shown.find((column) => place(column) === "title") ?? shown.find((column) => place(column) === "field");
  const at = title ? shown.indexOf(title) : 0;
  const of = (name: string) => shown.filter((column) => column !== title && place(column) === name);
  const corners = of("corner");
  return {
    title, subtitle: of("subtitle"), badge: of("badge"), field: [...of("title"), ...of("field")],
    before: corners.filter((column) => shown.indexOf(column) < at), after: corners.filter((column) => shown.indexOf(column) >= at),
  };
}
const aligned = <TData,>(column: Column<TData>, align: "start" | "end"): Column<TData> => ({ ...column, columnDef: { ...column.columnDef, align, numeric: false } });

interface ItemProps<TData> { as: "cards" | "list"; row: Row<TData>; index: number; gap: number; places: Places<TData>; shared: boolean; selected: boolean; last: boolean; draw?: DataTableListProps<TData>["renderItem"] }

function ItemInner<TData>({ as, row, index, gap, places, shared, selected, last, draw }: ItemProps<TData>) {
  const theme = useTheme();
  const { metrics, onRowPress, swipeActions, openActions } = useRowSettings<TData>();
  const actions = swipeActions?.(row);
  const hasActions = !!(actions?.start?.length || actions?.end?.length);
  const primary = usePrimaryProps(row, selected, actions);
  const { before, title, subtitle, badge, field, after } = places;
  const cards = as === "cards";
  const accent = tableAccent(theme, "primary");
  const corner = useCorner(theme.radius.card);
  const radius = cards ? corner : 0;

  const heading = title ? (
    <View {...primary}><CellContent strong row={row} column={aligned(title, "start")} /></View>
  ) : null;
  const small = { color: theme.color.textMuted, text: theme.type("xs") };
  const under = subtitle.length ? (
    <ContentStyleContext.Provider value={small}>{subtitle.map((column) => <CellContent key={column.id} small row={row} column={aligned(column, "start")} spoken={web ? undefined : column.label} />)}</ContentStyleContext.Provider>
  ) : null;
  const badges = badge.length ? (
    <View style={[styles.wrap, { gap: theme.space[2] }]}>{badge.map((column) => <CellContent key={column.id} row={row} column={aligned(column, "start")} spoken={web ? undefined : column.label} />)}</View>
  ) : null;
  const name = (column: Column<TData>) => (
    <Text tone="muted" numberOfLines={1} accessible={web ? undefined : false} importantForAccessibility="no" aria-hidden={web ? undefined : true} style={[theme.type(cards ? metrics.text : "xs"), styles.name]}>{column.label}</Text>
  );
  const body = draw ? draw(row, index) : cards ? (
    <>
      <View style={[styles.head, { gap: theme.space[3], minHeight: theme.size["2xs"] }]}>
        {before.map((column) => <CellContent key={column.id} row={row} column={column} />)}
        <View style={styles.fill}>{heading}{under}</View>
        {after.map((column) => <CellContent key={column.id} row={row} column={column} />)}
      </View>
      {badges}
      {field.map((column) => (
        <View key={column.id} style={[styles.field, { gap: theme.space[4], minHeight: theme.size["2xs"] }]}>
          {name(column)}
          <View style={styles.value}><CellContent row={row} column={{ ...column, columnDef: { ...column.columnDef, align: "end" } }} spoken={web ? undefined : column.label} /></View>
        </View>
      ))}
    </>
  ) : (
    <View style={[styles.head, { gap: theme.space[3], minHeight: metrics.minHeight }]}>
      {before.map((column) => <CellContent key={column.id} row={row} column={column} />)}
      <View style={[styles.fill, { gap: theme.space[1] }]}>
        {heading}{under}
        {badges}
        {field.length ? (
          <View style={[styles.wrap, { columnGap: theme.space[4], rowGap: theme.space[1] }]}>
            {field.map((column) => (
              <View key={column.id} style={[styles.pair, { gap: theme.space[1.5] }]}>
                {name(column)}
                <CellContent small row={row} column={aligned(column, "start")} spoken={web ? undefined : column.label} />
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {after.map((column) => <CellContent key={column.id} row={row} column={column} />)}
    </View>
  );
  const colors = tableColors(theme);
  const look: ViewStyle = cards
    ? { padding: theme.space[4], gap: theme.space[1], flexGrow: 1 }
    : { paddingHorizontal: theme.space[4], paddingVertical: theme.space[2], borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider };
  const layers = (pressed: boolean) => (
    <>
      {selected || pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: pressed ? colors.pressed : accent.selected }]} /> : null}
      {selected ? <View pointerEvents="none" style={[styles.stripe, { backgroundColor: accent.solid }]} /> : null}
    </>
  );
  const item = onRowPress || hasActions ? (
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
  const framed = hasActions
    ? <SwipeRow actions={actions!} style={{ borderRadius: radius }}>{item}</SwipeRow>
    : <View style={[styles.clip, styles.grow, { borderRadius: radius }]}>{item}</View>;
  return (
    <RowPlace id={row.id} gap={gap} role="listitem" style={shared ? styles.fill : null}>
      {cards ? <Surface radius={radius} style={styles.grow}>{framed}</Surface> : framed}
    </RowPlace>
  );
}
const Item = memo(ItemInner) as typeof ItemInner;

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  line: { flexDirection: "row", alignItems: "stretch" },
  head: { flexDirection: "row", alignItems: "center" },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  pair: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  field: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { flexShrink: 1 },
  value: { flex: 1, alignItems: "flex-end" },
  stripe: { position: "absolute", top: 0, bottom: 0, start: 0, width: SELECTED_STRIPE },
});
