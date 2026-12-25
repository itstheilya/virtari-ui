import { useCallback, useMemo, useState, type ReactNode, type Ref } from "react";
import { FlatList, StyleSheet, View, type ListRenderItemInfo, type StyleProp, type ViewStyle } from "react-native";
import { Surface, useTheme, useCorner } from "@virtari-packages/native-core";
import { Sideways } from "@virtari-packages/native-table";
import type { ViewRef } from "@virtari-packages/native-utils";
import { useDataTableContext } from "./context";
import { VIRTUAL_HEIGHT } from "./DataTable.tokens";
import { HeaderRow } from "./Header";
import { DataTableRow, type ColumnLayout } from "./Row";
import { DataTableEmpty, DataTableLoadingOverlay, MoreRows, Skeleton } from "./Status";
import type { DataTableVirtualizationOptions, Row } from "./types";

export interface DataTableTableProps {
  /** Spoken name of the table. */
  accessibilityLabel?: string;
  emptyMessage?: ReactNode;
  testID?: string;
  /** A virtualized table is 480 points high unless you give it a height or `flex: 1`. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** Column widths with the spare room handed out, and what a pinned cell has to know. */
function useColumnLayout<TData>(viewport: number): ColumnLayout<TData>[] {
  const { table } = useDataTableContext<TData>();
  const { columnSizing, columnPinning } = table.getState();
  const columns = table.getVisibleLeafColumns();
  return useMemo(() => {
    const widths = columns.map((column) => column.getSize());
    const taken = widths.reduce((sum, width) => sum + width, 0);
    // A width the person set stays as it is.
    const loose = columns.flatMap((column, i) => (column.hasValue && columnSizing[column.id] === undefined && !column.columnDef.maxSize ? [i] : []));
    if (viewport > taken && loose.length) {
      const sum = loose.reduce((total, i) => total + widths[i]!, 0);
      const spare = viewport - taken;
      loose.forEach((i) => { widths[i] = widths[i]! + (spare * widths[i]!) / sum; });
    }
    const edges = columns.map((column) => column.getIsPinned());
    const primary = columns.find((column) => column.hasValue && !column.columnDef.interactive)?.id;
    return columns.map((column, i) => ({
      column, width: widths[i]!, sticky: edges[i]!,
      // Pinned columns are already first and last, so nothing loose lies between them and their edge.
      shift: 0,
      outer: edges[i] === "start" ? edges[i + 1] !== "start" : edges[i - 1] !== "end",
      primary: column.id === primary,
    }));
  // Pinning is read through the columns.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, columnSizing, columnPinning, viewport]);
}

export function virtualProps({ estimateRowSize = 48, overscan = 12 }: DataTableVirtualizationOptions, height: number) {
  const fits = Math.ceil((height || VIRTUAL_HEIGHT) / estimateRowSize);
  return { initialNumToRender: fits + 2, maxToRenderPerBatch: Math.max(8, overscan), windowSize: 1 + (2 * overscan) / Math.max(1, fits) };
}

export function DataTableTable<TData>({ accessibilityLabel, emptyMessage, testID, style, ref }: DataTableTableProps) {
  const theme = useTheme();
  const { table, metrics, virtualization, loading, labels, hasMore, loadMore, mode } = useDataTableContext<TData>();
  const [viewport, setViewport] = useState(0);
  const [overflows, setOverflows] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [height, setHeight] = useState(0);
  const layout = useColumnLayout<TData>(viewport);
  const { rows } = table.getRowModel();
  const { rowSelection, pagination } = table.getState();
  const offset = table.getIsPaginated() ? pagination.pageIndex * pagination.pageSize : 0;
  const label = accessibilityLabel ?? labels.table;
  const virtual = virtualization !== false && rows.length > 0;
  const footer = layout.some(({ column }) => column.columnDef.footer !== undefined);
  const total = mode === "server" && hasMore ? -1 : table.getRowCount() + 1;

  const renderRow = useCallback((row: Row<TData>, index: number, last: boolean) => (
    <DataTableRow key={row.id} row={row} position={offset + index} last={last} layout={layout} selected={!!rowSelection[row.id]} swipe={!overflows} />
  ), [offset, layout, rowSelection, overflows]);
  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<Row<TData>>) => renderRow(item, index, index === rows.length - 1), [renderRow, rows.length]);

  const flat = StyleSheet.flatten(style) as ViewStyle | undefined;
  const sized = flat && (flat.height !== undefined || flat.flex !== undefined || flat.flexGrow !== undefined || flat.maxHeight !== undefined);
  const bounded = virtual || !!sized;
  const radius = useCorner(theme.radius.dataTable);
  return (
    <Surface ref={ref} testID={testID} radius={radius} style={[virtual && !sized ? { height: VIRTUAL_HEIGHT } : null, style]}>
      <View style={[styles.clip, { borderRadius: radius }, bounded ? styles.fill : null]} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
        <Sideways
          cover={theme.surface.surface.solid}
          scrollEnabled={!resizing}
          onViewport={setViewport}
          onOverflow={setOverflows}
          label={label}
          style={bounded ? styles.fill : styles.hug}
        >
          <View role="table" accessibilityLabel={label} accessibilityState={{ busy: loading }} {...{ "aria-rowcount": total }} style={styles.grid}>
            <View role="rowgroup" style={styles.head}><HeaderRow layout={layout} part="header" reach={height} onResizing={setResizing} /></View>
            {!rows.length ? (loading ? <Skeleton widths={layout.map(({ width }) => width)} height={metrics.minHeight} /> : null)
              : virtual ? (
                <FlatList
                  role="rowgroup"
                  testID={testID ? `${testID}-rows` : undefined}
                  data={rows}
                  keyExtractor={keyOf}
                  renderItem={renderItem}
                  {...virtualProps(virtualization, height)}
                  onEndReached={hasMore ? loadMore : undefined}
                  onEndReachedThreshold={0.6}
                  nestedScrollEnabled
                  automaticallyAdjustKeyboardInsets
                  keyboardShouldPersistTaps="handled"
                  style={styles.fill}
                />
              ) : <View role="rowgroup">{rows.map((row, index) => renderRow(row, index, index === rows.length - 1))}</View>}
            {footer && rows.length ? <View role="rowgroup"><HeaderRow layout={layout} part="footer" /></View> : null}
          </View>
        </Sideways>
        {/* Outside the sideways scroll, so they sit in the middle of what is seen. */}
        {!rows.length && !loading ? <DataTableEmpty>{emptyMessage}</DataTableEmpty> : null}
        {rows.length ? <MoreRows /> : null}
        {rows.length ? <DataTableLoadingOverlay /> : null}
      </View>
    </Surface>
  );
}

export const keyOf = (row: { id: string }) => row.id;

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  fill: { flex: 1 },
  hug: { flexGrow: 0 },
  grid: { flexGrow: 1 },
  head: { zIndex: 3 },
});
