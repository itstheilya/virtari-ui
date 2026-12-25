import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { tableMetrics } from "@virtari-packages/native-table";
import { useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { DataTableContext, RowSettingsContext, useDataTableContext, type DataTableContextValue, type RowActions, type RowSettings } from "./context";
import { DragLayer } from "./Drag";
import { NARROW } from "./DataTable.tokens";
import { DEFAULT_LABELS, type DataTableLabels } from "./labels";
import { DataTableCards, DataTableListView } from "./ListView";
import { Popup } from "./Popup";
import { canReorderRows, planRowMove, type DataTableRowMove, type DropEdge } from "./reorder";
import { DataTableTable } from "./TableView";
import type {
  DataTableBorderMode, DataTableInstance, DataTableMode, DataTableOptions, DataTableServerRequestState, DataTableSize, DataTableViewMode,
  DataTableVirtualizationOptions, Row,
} from "./types";
import { useDataTable } from "./useDataTable";

interface RootOwnProps<TData> {
  size?: DataTableSize;
  /** Lines between rows, between all cells, or none. */
  bordered?: DataTableBorderMode;
  striped?: boolean;
  mode?: DataTableMode;
  /** Draws only the rows near the screen. Needs a height, see `DataTable.Table`. */
  virtualization?: false | DataTableVirtualizationOptions;
  /** `onEnd` moves a line under the finger and sets the width at the end. Use it for tables with many columns. */
  columnResizeMode?: "onChange" | "onEnd";
  viewMode?: DataTableViewMode;
  defaultViewMode?: DataTableViewMode;
  onViewModeChange?: (mode: DataTableViewMode) => void;
  /** Placeholder rows while there is no data, a spinner over the rows while there is. */
  loading?: boolean;
  /** There are more rows to fetch. */
  hasMore?: boolean;
  loadingMore?: boolean;
  /** Fetch the next rows. Runs once for each new end of `data`, near the end of a virtualized table or from the button. A rejected promise allows another try. */
  onEndReached?: () => void | Promise<unknown>;
  /** With `mode="server"`: runs 150 ms after sorting, filters, search or page change, and once at the start. */
  onDataRequest?: (state: DataTableServerRequestState) => void;
  /** Saves a cell. Update your data in it. Return a promise to show progress, and reject to keep the editor open. */
  onCellEdit?: (row: Row<TData>, columnId: string, nextValue: string | number) => void | Promise<void>;
  /** Rows can be moved, by the grip of `rowDragColumn()`. Store `move.data` to finish the move. Sorting has to be cleared first. */
  onRowReorder?: (move: DataTableRowMove<TData>) => void;
  /** Hold a heading and drag it to move its column. Holding without moving opens the same moves as a menu. */
  columnReorder?: boolean;
  onRowPress?: (row: Row<TData>) => void;
  /** Actions uncovered by pulling a row aside, also reached by holding the row and by screen readers. */
  swipeActions?: (row: Row<TData>) => RowActions;
  /** Name of a row for screen readers. Default is the value of the first data column. */
  getRowLabel?: (original: TData) => string;
  /** Built-in words, in the app's language. */
  labels?: Partial<DataTableLabels>;
  style?: StyleProp<ViewStyle>;
  /** Default is the view that `viewMode` asks for, alone. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
type WithInstance<TData> = RootOwnProps<TData> & { table: DataTableInstance<TData>; columns?: never; data?: never };
type WithData<TData> = RootOwnProps<TData> & DataTableOptions<TData> & { table?: never };
/** Give `columns` and `data`, or a `table` from `useDataTable`. */
export type DataTableRootProps<TData> = WithInstance<TData> | WithData<TData>;

export function DataTableRoot<TData>(props: DataTableRootProps<TData>) {
  return props.table ? <RootView {...props} /> : <RootWithData {...(props as WithData<TData>)} />;
}

function RootWithData<TData>(props: WithData<TData>) {
  const table = useDataTable<TData>(props);
  return <RootView {...(props as RootOwnProps<TData>)} table={table} />;
}

function RootView<TData>({
  table, size = "md", bordered = "rows", striped = false, mode = "client", virtualization = false, columnResizeMode = "onChange",
  viewMode: givenMode, defaultViewMode = "table", onViewModeChange, loading = false, hasMore = false, loadingMore = false, onEndReached,
  onDataRequest, onCellEdit, onRowReorder, columnReorder = false, onRowPress, swipeActions, getRowLabel, labels: words, style, children, ref,
}: RootOwnProps<TData> & { table: DataTableInstance<TData> }) {
  const theme = useTheme();
  const metrics = useMemo(() => tableMetrics(theme, size, "normal"), [theme, size]);
  const [viewMode, setViewMode] = useControllableState<DataTableViewMode>({ value: givenMode, defaultValue: defaultViewMode, onChange: onViewModeChange });
  // Labels written inline must not draw every row again.
  const latest = useRef(words);
  if (!same(latest.current, words)) latest.current = words;
  const chosen = latest.current;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...chosen }), [chosen]);

  const current = useRef(table);
  current.current = table;
  const getTable = useCallback(() => current.current, []);
  const columns = table.getAllLeafColumns();
  const names = useRef(getRowLabel);
  names.current = getRowLabel;
  const rowLabel = useCallback((row: Row<TData>) => {
    if (names.current) return names.current(row.original);
    const first = columns.find((column) => column.hasValue);
    return first ? String(row.getValue(first.id) ?? "") || `${row.index + 1}` : `${row.index + 1}`;
  }, [columns]);

  /* Reaching the end is reported many times. One request for each last row is let through. */
  const loaded = table.getCoreRowModel().rows.at(-1)?.original ?? null;
  const asked = useRef<unknown>(undefined);
  const loadMore = useEvent(() => {
    if (!onEndReached || !hasMore || loading || loadingMore || asked.current === loaded) return;
    asked.current = loaded;
    const pending = onEndReached();
    if (pending && typeof pending.then === "function") pending.then(undefined, () => { if (asked.current === loaded) asked.current = undefined; });
  });

  const request = useEvent(onDataRequest);
  const { sorting, columnFilters, globalFilter, pagination } = table.getState();
  const { pageIndex, pageSize } = pagination;
  useEffect(() => {
    if (mode !== "server") return;
    const timer = setTimeout(() => request({ sorting, columnFilters, globalFilter, pagination: { pageIndex, pageSize } }), 150);
    return () => clearTimeout(timer);
  }, [mode, request, sorting, columnFilters, globalFilter, pageIndex, pageSize]);

  const [menu, setMenu] = useState<{ row: Row<TData>; point: { x: number; y: number; width: number; height: number } } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const openActions = useCallback((row: Row<TData>, { x, y }: { x: number; y: number }) => { setMenu({ row, point: { x, y, width: 0, height: 0 } }); setMenuOpen(true); }, []);
  const menuActions = menu ? swipeActions?.(menu.row) : undefined;

  const press = useEvent(onRowPress), edit = useEvent(onCellEdit);
  const pressable = !!onRowPress, editable = !!onCellEdit;
  const move = useEvent((row: Row<TData>, target: string, edge: DropEdge) => {
    const plan = planRowMove(table, row.id, target, edge);
    if (!plan) return;
    onRowReorder?.(plan);
    AccessibilityInfo.announceForAccessibility(labels.moved(rowLabel(row), plan.toIndex + 1, plan.data.length));
  });
  const movable = !!onRowReorder, rowsStay = !canReorderRows(table);
  const settings = useMemo<RowSettings<TData>>(() => ({
    getTable, metrics, labels, bordered, striped, rowLabel, openActions, swipeActions,
    onRowPress: pressable ? press : undefined,
    onCellEdit: editable ? edit : undefined,
    onRowMove: movable ? move : undefined,
    rowsStay,
  }), [movable, move, rowsStay, getTable, metrics, labels, bordered, striped, rowLabel, openActions, swipeActions, pressable, press, editable, edit]);
  const value = useMemo<DataTableContextValue<TData>>(() => ({
    table, size, metrics, bordered, striped, mode, virtualization, columnResizeMode, columnReorder, labels, viewMode, setViewMode, loading, loadingMore, hasMore, loadMore, rowLabel,
  }), [table, size, metrics, bordered, striped, mode, virtualization, columnResizeMode, columnReorder, labels, viewMode, setViewMode, loading, loadingMore, hasMore, loadMore, rowLabel]);

  return (
    <DataTableContext.Provider value={value}>
      <RowSettingsContext.Provider value={settings}>
        <DragLayer ref={ref} style={[{ gap: theme.spacing.stackGap }, style]}>
          {children ?? <DataTableViews />}
          <Popup
            label={labels.rowActions}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            point={menu?.point}
            items={[...(menuActions?.start ?? []), ...(menuActions?.end ?? [])].map(({ id, label, icon, color, onPress }) => ({ id, label, icon, danger: color === "danger", onPress }))}
          />
        </DragLayer>
      </RowSettingsContext.Provider>
    </DataTableContext.Provider>
  );
}

function same(a?: object, b?: object) {
  if (a === b) return true;
  if (!a || !b) return false;
  const x = Object.entries(a), y = b as Record<string, unknown>;
  // Functions written inline are new each time and count as unchanged.
  return x.length === Object.keys(b).length && x.every(([key, value]) => y[key] === value || (typeof value === "function" && typeof y[key] === "function"));
}

export interface DataTableViewsProps {
  /** Default `<DataTable.Table />`. */
  table?: ReactNode;
  /** Default `<DataTable.Cards />`. */
  cards?: ReactNode;
  /** Default `<DataTable.List />`. */
  list?: ReactNode;
  /** `viewMode="auto"` draws cards while there is less room than this. Default 480. */
  narrowWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/** Draws the view that `viewMode` asks for. */
export function DataTableViews({ table, cards, list, narrowWidth = NARROW, style }: DataTableViewsProps) {
  const { viewMode } = useDataTableContext();
  const screen = useWindowDimensions().width;
  const [own, setWidth] = useState<number | null>(null);
  const view = viewMode === "auto" ? ((own ?? screen) < narrowWidth ? "cards" : "table") : viewMode;
  return (
    <View style={style} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {view === "cards" ? cards ?? <DataTableCards /> : view === "list" ? list ?? <DataTableListView /> : table ?? <DataTableTable />}
    </View>
  );
}
