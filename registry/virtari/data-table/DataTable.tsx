import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import type {
  Cell,
  Column,
  ColumnDef,
  Header,
  HeaderGroup,
  Row,
  Table,
} from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { Button } from "../button";
import type { ButtonProps } from "../button";
import { Checkbox } from "../checkbox";
import { InputField, InputIcon } from "../input";
import { Spinner } from "../spinner";
import { controlText } from "../../lib/utils/controlText";
import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import {
  IconArrowsSort,
  IconChevronRight,
  IconChevronUp,
  IconPin,
  IconPinnedOff,
  IconSearch,
} from "../icons";

import { DataTableColumnMenu } from "./ColumnMenu";
import {
  DataTableProvider,
  useDataTableContext,
  useDataTableStatic,
  type DataTableContextValue,
} from "./DataTableContext";
import { useDataTableDrag } from "./drag-context";
import { DEFAULT_DATA_TABLE_LABELS } from "./labels";
import type { DataTableLabels } from "./labels";
import { columnLabel } from "./utils/column-label";
import { buildColumnSizeVars, columnVar } from "./utils/css-vars";
import {
  boolAttr,
  pinnedAttr,
  pinOffsetStyle,
  rowPinnedAttr,
  sortedAttr,
} from "./utils/data-attrs";
import { pageOffset, rowPosition, totalRowCount } from "./utils/row-position";
import { useDataTable } from "./use-data-table";
import { useControllableState } from "./use-controllable-state";
import { useColumnResize } from "./use-column-resize";
import { useAutoFitColumn } from "./use-auto-fit-column";
import { useHorizontalScrollShadow } from "./utils/scroll-sync";
import { useScrollDrag } from "./utils/use-scroll-drag";
import { isReorderable } from "./utils/reorder";
import { stickyAttr } from "./utils/sticky";
import type { DataTableStickyMode } from "./utils/sticky";
import { useDataTableStickyStack } from "./utils/use-sticky-stack";
import { useDataTableVirtualizer } from "./virtualizer";
import { ensureGridTabStop, useKeyboardGridNav } from "./use-keyboard-grid-nav";
import { useSrAnnouncements } from "./utils/announce";
import type {
  DataTableBorderMode,
  DataTableInteractionMode,
  DataTableMode,
  DataTableServerRequestState,
  DataTableSize,
  DataTableStatePairs,
  DataTableViewModeSetting,
  DataTableVirtualizationOptions,
} from "./types";

/* ────────────────────────────────────────────────────────────
 * Root
 * ──────────────────────────────────────────────────────────── */

type DataTableRootOwnProps = {
  size?: DataTableSize;
  interactionMode?: DataTableInteractionMode;
  bordered?: DataTableBorderMode;
  striped?: boolean;
  stickyHeader?: boolean;
  /** Base top offset for top sticky bands (toolbar, filter-bar, header).
   * Useful when the page has an outer
   * fixed/sticky chrome — e.g. an app header — that sticky bands must clear.
   * In nested scroll containers the offset is normalized against the scrollport's
   * actual viewport position so it does not create an initial gap if that
   * scrollport already sits below the page chrome.
   * Individual top bands can still override with their own `stickyOffset`. */
  stickyOffset?: CSSProperties["top"];
  /** Base bottom offset for bottom sticky bands (bulk actions, pagination, footer).
   * Like `stickyOffset`, this is normalized inside nested scroll containers. */
  stickyBottomOffset?: CSSProperties["bottom"];
  mode?: DataTableMode;
  virtualization?: false | DataTableVirtualizationOptions;
  columnResizeMode?: "onChange" | "onEnd";
  rowCount?: number;
  /** `auto` follows the width of the table: the list below `narrowWidth`, the
   * table above it. A choice in the view toggle replaces it. */
  viewMode?: DataTableViewModeSetting;
  defaultViewMode?: DataTableViewModeSetting;
  onViewModeChange?: (mode: DataTableViewModeSetting) => void;
  /** Width in pixels under which `auto` shows the list. Default 640. */
  narrowWidth?: number;
  /** Words the table writes itself, for another language or another wording. */
  labels?: Partial<DataTableLabels>;
  /** Give every data column a menu: sort, pin, move, fit and hide. */
  columnMenu?: boolean;
  onDataRequest?: (state: DataTableServerRequestState) => void;
  onCellEdit?: (
    row: Row<unknown>,
    columnId: string,
    nextValue: unknown,
  ) => void | Promise<void>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & DataTableStatePairs;

type AdvancedProps<TData> = {
  table: Table<TData>;
  columns?: never;
  data?: never;
};

type SimpleProps<TData, TValue = unknown> = {
  table?: never;
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Stable row id. Without it rows are identified by their index in `data`,
   * so selection and expansion do not survive reordering or server paging. */
  getRowId?: (row: TData, index: number, parent?: Row<TData>) => string;
};

export type DataTableRootProps<TData, TValue = unknown> =
  DataTableRootOwnProps & (AdvancedProps<TData> | SimpleProps<TData, TValue>);

/* Shared renderer that takes a fully-built TanStack table instance. */
function DataTableRootRender<TData>({
  table,
  size = "md",
  interactionMode = "table",
  bordered = "rows",
  striped = false,
  stickyHeader = true,
  stickyOffset,
  stickyBottomOffset,
  mode = "client",
  virtualization = false,
  columnResizeMode = "onChange",
  rowCount,
  viewMode,
  defaultViewMode = "table",
  onViewModeChange,
  narrowWidth = 640,
  labels,
  columnMenu = false,
  onCellEdit,
  onDataRequest,
  id,
  className,
  style,
  children,
  forwardedRef,
}: Omit<DataTableRootOwnProps, keyof DataTableStatePairs> & {
  table: Table<TData>;
  forwardedRef: React.Ref<HTMLDivElement>;
}) {
  const [viewSetting, setViewMode] = useControllableState<DataTableViewModeSetting>({
    value: viewMode,
    defaultValue: defaultViewMode,
    onChange: onViewModeChange,
  });
  const [narrow, setNarrow] = useState(false);
  const resolvedLabels = useStableLabels(labels);
  /* Stage 11 — server-side mode: fire onDataRequest whenever any server-driven
   * state changes. Debounced 150ms to avoid firing on every key press.
   * An inline handler changes identity on every render, so it is read through
   * a ref instead of triggering another request. */
  const onDataRequestRef = useRef(onDataRequest);
  onDataRequestRef.current = onDataRequest;
  const requestsData = mode === "server" && onDataRequest !== undefined;
  useEffect(() => {
    if (!requestsData) return;
    const id = window.setTimeout(() => {
      const s = table.getState();
      onDataRequestRef.current?.({
        sorting: s.sorting,
        columnFilters: s.columnFilters,
        globalFilter: s.globalFilter ?? "",
        pagination: s.pagination,
        grouping: s.grouping,
      });
    }, 150);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    requestsData,
    table.getState().sorting,
    table.getState().columnFilters,
    table.getState().globalFilter,
    table.getState().pagination,
    table.getState().grouping,
  ]);

  return (
    <DataTableProvider<TData>
      id={id}
      table={table}
      size={size}
      interactionMode={interactionMode}
      bordered={bordered}
      striped={striped}
      stickyHeader={stickyHeader}
      mode={mode}
      virtualization={virtualization}
      columnResizeMode={columnResizeMode}
      rowCount={rowCount}
      viewMode={viewSetting === "auto" ? (narrow ? "list" : "table") : viewSetting}
      setViewMode={setViewMode}
      labels={resolvedLabels}
      columnMenu={columnMenu}
      onCellEdit={onCellEdit as DataTableContextValue<TData>["onCellEdit"]}
      onDataRequest={onDataRequest}
    >
      <DataTableRootDiv
        className={className}
        style={style}
        size={size}
        interactionMode={interactionMode}
        bordered={bordered}
        striped={striped}
        stickyHeader={stickyHeader}
        stickyOffset={stickyOffset}
        stickyBottomOffset={stickyBottomOffset}
        mode={mode}
        virtualization={virtualization}
        narrowWidth={viewSetting === "auto" ? narrowWidth : undefined}
        onNarrowChange={setNarrow}
        forwardedRef={forwardedRef}
      >
        {children}
      </DataTableRootDiv>
    </DataTableProvider>
  );
}

/** An inline `labels` object is new on every render, its words are not. */
function useStableLabels(labels: Partial<DataTableLabels> | undefined): DataTableLabels {
  const last = useRef<DataTableLabels>(DEFAULT_DATA_TABLE_LABELS);
  const next = { ...DEFAULT_DATA_TABLE_LABELS, ...labels };
  const keys = Object.keys(next) as (keyof DataTableLabels)[];
  if (keys.some((key) => last.current[key] !== next[key])) last.current = next;
  return last.current;
}

/** Inner div split so we can read context (resizing flag) next to the DOM. */
function DataTableRootDiv({
  size,
  interactionMode,
  bordered,
  striped,
  stickyHeader,
  stickyOffset,
  stickyBottomOffset,
  mode,
  virtualization,
  narrowWidth,
  onNarrowChange,
  className,
  style,
  children,
  forwardedRef,
}: {
  size: DataTableSize;
  interactionMode: DataTableInteractionMode;
  bordered: DataTableBorderMode;
  striped: boolean;
  stickyHeader: boolean;
  stickyOffset: CSSProperties["top"] | undefined;
  stickyBottomOffset: CSSProperties["bottom"] | undefined;
  mode: DataTableMode;
  virtualization: false | DataTableVirtualizationOptions;
  narrowWidth: number | undefined;
  onNarrowChange: (narrow: boolean) => void;
  className: string | undefined;
  style: CSSProperties | undefined;
  children: ReactNode;
  forwardedRef: React.Ref<HTMLDivElement>;
}) {
  const { table, scrollRef, rootRef, viewMode, labels } = useDataTableContext();
  const composedRef = useComposedRefs(rootRef, forwardedRef);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || narrowWidth === undefined) return;
    const measure = () => onNarrowChange(root.clientWidth < narrowWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [narrowWidth, onNarrowChange, rootRef]);
  const resizingId = table.getState().columnSizingInfo.isResizingColumn as
    | string
    | false;
  const scrolledX = useHorizontalScrollShadow(scrollRef);
  useDataTableStickyStack(rootRef);
  const announcement = useSrAnnouncements(table, labels);
  const rootStyle =
    stickyOffset === undefined && stickyBottomOffset === undefined
      ? style
      : ({
          ...(stickyOffset !== undefined
            ? { ["--vds-sticky-offset-top" as string]: stickyOffset }
            : null),
          ...(stickyBottomOffset !== undefined
            ? { ["--vds-sticky-offset-bottom" as string]: stickyBottomOffset }
            : null),
          ...style,
        } as CSSProperties);
  return (
    <div
      ref={composedRef}
      className={cn("vds-data-table", className)}
      data-size={size}
      data-interaction-mode={interactionMode}
      data-bordered={bordered}
      data-striped={boolAttr(striped)}
      data-sticky-header={boolAttr(stickyHeader)}
      data-mode={mode}
      data-view={viewMode}
      data-virtualized={boolAttr(virtualization !== false)}
      data-resizing={resizingId ? "" : undefined}
      data-scrolled-x={scrolledX}
      style={rootStyle}
    >
      {children}
      {/* Stage 15: screen-reader announcements for sort/filter/selection. */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="vds-data-table-sr-only"
      >
        {announcement}
      </div>
    </div>
  );
}

/* Simple-API branch: builds the table internally. */
function DataTableSimpleRoot<TData, TValue>(
  props: DataTableRootOwnProps &
    SimpleProps<TData, TValue> & { forwardedRef: React.Ref<HTMLDivElement> },
) {
  const { mode = "client", virtualization = false, defaultPagination } = props;
  const table = useDataTable<TData, TValue>({
    ...props,
    /* Virtual rows replace paging unless the consumer configures pages. */
    defaultPagination:
      defaultPagination ??
      (virtualization !== false && mode === "client"
        ? { pageIndex: 0, pageSize: Number.MAX_SAFE_INTEGER }
        : undefined),
  });
  return <DataTableRootRender<TData> {...props} table={table} />;
}

export const DataTableRoot = forwardRef(function DataTableRoot<
  TData,
  TValue = unknown,
>(
  props: DataTableRootProps<TData, TValue>,
  ref: React.Ref<HTMLDivElement>,
) {
  if ("table" in props && props.table) {
    return (
      <DataTableRootRender<TData>
        {...(props as DataTableRootOwnProps & AdvancedProps<TData>)}
        forwardedRef={ref}
      />
    );
  }
  return (
    <DataTableSimpleRoot<TData, TValue>
      {...(props as DataTableRootOwnProps & SimpleProps<TData, TValue>)}
      forwardedRef={ref}
    />
  );
}) as <TData, TValue = unknown>(
  props: DataTableRootProps<TData, TValue> & {
    ref?: React.Ref<HTMLDivElement>;
  },
) => React.ReactElement;

/* ────────────────────────────────────────────────────────────
 * Toolbar — thin slot
 * ──────────────────────────────────────────────────────────── */

export interface DataTableToolbarProps
  extends HTMLAttributes<HTMLDivElement> {
  sticky?: DataTableStickyMode;
  stickyOffset?: CSSProperties["top"];
}

export const DataTableToolbar = forwardRef<HTMLDivElement, DataTableToolbarProps>(
  function DataTableToolbar(
    {
      className,
      children,
      sticky = false,
      stickyOffset,
      style,
      ...props
    },
    ref,
  ) {
    const { tableId, viewMode } = useDataTableContext();
    const stickyStyle =
      stickyOffset === undefined
        ? style
        : ({
            ["--vds-sticky-offset-top" as string]: stickyOffset,
            ...style,
          } as CSSProperties);
    return (
      <div
        ref={ref}
        role="toolbar"
        aria-controls={viewMode === "table" ? tableId : undefined}
        data-sticky={stickyAttr(sticky)}
        data-sticky-axis="top"
        className={cn("vds-data-table-toolbar", className)}
        style={stickyStyle}
        {...props}
      >
        {children}
      </div>
    );
  },
);

/* ────────────────────────────────────────────────────────────
 * ScrollArea — owns the scroll ref (shared with virtualizer later)
 * ──────────────────────────────────────────────────────────── */

export interface DataTableScrollAreaProps
  extends HTMLAttributes<HTMLDivElement> {
  /**
   * Enable click-and-drag panning of the scroll area (like Google Sheets /
   * Figma canvas). Buttons/links/inputs/resize-handles remain clickable.
   * Default: `true`.
   */
  scrollDrag?: boolean;
}

type DataTableTableRenderMode = "full" | "header" | "body";

function isDataTableTableElement(
  node: ReactNode,
): node is ReactElement<DataTableTableProps> {
  return isValidElement(node) && node.type === DataTableTable;
}

function isDataTableHeaderElement(
  node: ReactNode,
): node is ReactElement<DataTableHeaderProps> {
  return isValidElement(node) && node.type === DataTableHeader;
}

function splitTableForDetachedHeader(
  node: ReactElement<DataTableTableProps>,
): {
  bodyTable: ReactElement<DataTableTableProps>;
  headerTable: ReactElement<DataTableTableProps>;
  railStyle?: CSSProperties;
} | null {
  const tableChildren = Children.toArray(node.props.children);
  const headerIndex = tableChildren.findIndex(isDataTableHeaderElement);
  if (headerIndex === -1) return null;

  const headerNode = tableChildren[headerIndex] as ReactElement<DataTableHeaderProps>;
  const bodyChildren = tableChildren.filter((_, index) => index !== headerIndex);

  const railStyle =
    headerNode.props.stickyOffset === undefined && headerNode.props.style === undefined
      ? undefined
      : ({
          ...(headerNode.props.stickyOffset !== undefined
            ? { ["--vds-sticky-offset-top" as string]: headerNode.props.stickyOffset }
            : null),
          ...headerNode.props.style,
        } as CSSProperties);

  return {
    bodyTable: cloneElement(node, {
      __vdsRenderMode: "body" satisfies DataTableTableRenderMode,
    }, bodyChildren),
    headerTable: cloneElement(
      node,
      {
        __vdsRenderMode: "header" satisfies DataTableTableRenderMode,
        className: cn(node.props.className, "vds-data-table-sticky-header-table"),
      },
      cloneElement(headerNode, {
        __vdsDetachedHeader: true,
      }),
    ),
    railStyle,
  };
}

function DataTableColGroup() {
  const { table } = useDataTableContext();
  const leafColumns = table.getVisibleLeafColumns();

  return (
    <colgroup className="vds-data-table-colgroup">
      {leafColumns.map((column) => (
        <col
          key={column.id}
          data-column-id={column.id}
          style={{ width: columnVar(column.id) }}
        />
      ))}
    </colgroup>
  );
}

export const DataTableScrollArea = forwardRef<
  HTMLDivElement,
  DataTableScrollAreaProps
>(function DataTableScrollArea(
  { className, children, scrollDrag = true, ...props },
  ref,
) {
  const { scrollRef, stickyHeader, interactionMode } = useDataTableContext();
  useKeyboardGridNav(interactionMode === "grid", scrollRef);
  const headerScrollRef = useRef<HTMLDivElement | null>(null);
  useScrollDrag(scrollRef, scrollDrag);
  /* A stable ref: the virtualizer reads it while children commit. */
  const viewportRef = useComposedRefs(scrollRef, ref);

  const childArray = Children.toArray(children);
  const tableIndex = childArray.findIndex(isDataTableTableElement);
  const detached =
    stickyHeader && tableIndex !== -1
      ? splitTableForDetachedHeader(
          childArray[tableIndex] as ReactElement<DataTableTableProps>,
        )
      : null;

  const viewportChildren =
    detached && tableIndex !== -1
      ? childArray.map((child, index) =>
          index === tableIndex ? detached.bodyTable : child,
        )
      : children;

  useEffect(() => {
    const viewport = scrollRef.current;
    const header = headerScrollRef.current;
    if (!detached || !viewport || !header) return;

    let syncingFromViewport = false;
    let syncingFromHeader = false;
    let releaseFrame = 0;

    const release = () => {
      releaseFrame = 0;
      syncingFromViewport = false;
      syncingFromHeader = false;
    };

    const syncGeometry = () => {
      if (viewport.clientWidth > 0) {
        header.style.inlineSize = `${viewport.clientWidth}px`;
      } else {
        header.style.removeProperty("inline-size");
      }
    };

    const syncHeader = () => {
      if (syncingFromHeader) return;
      syncingFromViewport = true;
      header.scrollLeft = viewport.scrollLeft;
      if (!releaseFrame) releaseFrame = window.requestAnimationFrame(release);
    };

    const syncViewport = () => {
      if (syncingFromViewport) return;
      syncingFromHeader = true;
      viewport.scrollLeft = header.scrollLeft;
      if (!releaseFrame) releaseFrame = window.requestAnimationFrame(release);
    };

    syncGeometry();
    syncHeader();
    viewport.addEventListener("scroll", syncHeader, { passive: true });
    header.addEventListener("scroll", syncViewport, { passive: true });

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            syncGeometry();
            syncHeader();
          });
    resizeObserver?.observe(viewport);
    if (viewport.firstElementChild instanceof HTMLElement) {
      resizeObserver?.observe(viewport.firstElementChild);
    }
    if (header.firstElementChild instanceof HTMLElement) {
      resizeObserver?.observe(header.firstElementChild);
    }

    return () => {
      viewport.removeEventListener("scroll", syncHeader);
      header.removeEventListener("scroll", syncViewport);
      resizeObserver?.disconnect();
      if (releaseFrame) window.cancelAnimationFrame(releaseFrame);
      header.style.removeProperty("inline-size");
    };
  }, [detached, scrollRef]);

  return (
    <div className="vds-data-table-scroll-shell">
      {detached && (
        <div
          data-sticky={boolAttr(stickyHeader)}
          data-sticky-axis="top"
          className="vds-data-table-sticky-header-rail"
          style={detached.railStyle}
        >
          <div
            ref={headerScrollRef}
            className="vds-data-table-sticky-header-scroll"
          >
            {detached.headerTable}
          </div>
        </div>
      )}
      <div
        ref={viewportRef}
        data-scroll-drag={scrollDrag ? "" : undefined}
        className={cn("vds-data-table-scroll-area", className)}
        {...props}
      >
        {viewportChildren}
      </div>
    </div>
  );
});

/* ────────────────────────────────────────────────────────────
 * Table — the actual <table> element, sets per-column CSS vars
 * ──────────────────────────────────────────────────────────── */

export interface DataTableTableProps
  extends TableHTMLAttributes<HTMLTableElement> {
  /** Internal render split used by ScrollArea when the header is detached. */
  __vdsRenderMode?: DataTableTableRenderMode;
}

export const DataTableTable = forwardRef<HTMLTableElement, DataTableTableProps>(
  function DataTableTable(
    { className, style, children, __vdsRenderMode = "full", ...props },
    ref,
  ) {
    const { table, interactionMode, tableId, mode, rowCount } =
      useDataTableContext();
    const sizeVars = useMemo(() => buildColumnSizeVars(table), [
      table,
      table.options.columns,
      // Re-evaluate when any column size changes
      table.getState().columnSizing,
      table.getState().columnOrder,
      table.getState().columnPinning,
      table.getState().columnVisibility,
    ]);

    return (
      <table
        ref={ref}
        id={__vdsRenderMode === "header" ? undefined : tableId}
        role={
          __vdsRenderMode === "header"
            ? undefined
            : interactionMode === "grid"
              ? "grid"
              : undefined
        }
        aria-rowcount={
          __vdsRenderMode === "header"
            ? undefined
            : mode === "server" &&
                (rowCount ?? table.options.rowCount) === undefined
              ? -1
              : table.getHeaderGroups().length +
                totalRowCount(table, mode, rowCount)
        }
        className={cn("vds-data-table-table", className)}
        style={{ ...sizeVars, ...style }}
        {...props}
      >
        <DataTableColGroup />
        {__vdsRenderMode === "body" && <DataTableAssistiveHeader />}
        {children}
      </table>
    );
  },
);

/* The sticky header is a separate <table>, so the body table repeats the column
 * names for assistive technology. */
function DataTableAssistiveHeader() {
  const { table } = useDataTableContext();
  return (
    <thead role="rowgroup" className="vds-data-table-assistive-header">
      <tr role="row" aria-rowindex={table.getHeaderGroups().length}>
        {table.getVisibleLeafColumns().map((column) => {
          const sort = column.getIsSorted();
          const label = columnLabel(column);
          return (
            <th
              key={column.id}
              role="columnheader"
              scope="col"
              aria-sort={
                sort === "asc"
                  ? "ascending"
                  : sort === "desc"
                    ? "descending"
                    : undefined
              }
            >
              <span className="vds-data-table-sr-only">
                {label.startsWith("_") ? null : label}
              </span>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

/* ────────────────────────────────────────────────────────────
 * Header — auto-renders rows by default; render-prop override supported
 * ──────────────────────────────────────────────────────────── */

export interface DataTableHeaderProps
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, "children"> {
  stickyOffset?: CSSProperties["top"];
  /** Internal flag used when ScrollArea renders the header in a detached rail. */
  __vdsDetachedHeader?: boolean;
  children?:
    | ReactNode
    | ((headerGroups: HeaderGroup<unknown>[]) => ReactNode);
}

export const DataTableHeader = forwardRef<
  HTMLTableSectionElement,
  DataTableHeaderProps
>(function DataTableHeader(
  {
    className,
    children,
    stickyOffset,
    style,
    __vdsDetachedHeader = false,
    ...props
  },
  ref,
) {
  const { table, stickyHeader } = useDataTableContext();
  const groups = table.getHeaderGroups() as HeaderGroup<unknown>[];
  const stickyStyle =
    stickyOffset === undefined
      ? style
      : ({
          ["--vds-sticky-offset-top" as string]: stickyOffset,
          ...style,
        } as CSSProperties);

  const content =
    typeof children === "function"
      ? (children as (g: HeaderGroup<unknown>[]) => ReactNode)(groups)
      : (children ??
          groups.map((group) => (
            <DataTableHeaderGroup
              key={group.id}
              headerGroup={group as HeaderGroup<unknown>}
            />
          )));

  return (
    <thead
      ref={ref}
      role="rowgroup"
      data-sticky={boolAttr(stickyHeader)}
      data-sticky-axis="top"
      data-vds-detached-header={boolAttr(__vdsDetachedHeader)}
      className={cn("vds-data-table-header", className)}
      style={stickyStyle}
      {...props}
    >
      {content}
    </thead>
  );
});

/* ────────────────────────────────────────────────────────────
 * HeaderGroup — <tr> wrapping a set of HeaderCells
 * ──────────────────────────────────────────────────────────── */

export interface DataTableHeaderGroupProps<TData = unknown>
  extends Omit<HTMLAttributes<HTMLTableRowElement>, "children"> {
  headerGroup: HeaderGroup<TData>;
  children?:
    | ReactNode
    | ((headers: Header<TData, unknown>[]) => ReactNode);
}

export const DataTableHeaderGroup = forwardRef<
  HTMLTableRowElement,
  DataTableHeaderGroupProps
>(function DataTableHeaderGroup(
  { headerGroup, className, children, ...props },
  ref,
) {
  const drag = useDataTableDrag();
  const headers = headerGroup.headers as Header<unknown, unknown>[];
  const content =
    typeof children === "function"
      ? (children as (h: Header<unknown, unknown>[]) => ReactNode)(headers)
      : (children ??
          headers.map((header) => {
            const Cell =
              drag?.columns && header.subHeaders.length === 0 && isReorderable(header.column)
                ? drag.HeaderCell
                : DataTableHeaderCell;
            return <Cell key={header.id} header={header} />;
          }));
  return (
    <tr
      ref={ref}
      role="row"
      className={cn("vds-data-table-header-row", className)}
      {...props}
    >
      {content}
    </tr>
  );
});

/* ────────────────────────────────────────────────────────────
 * HeaderCell — <th> with data-sorted / data-pinned / data-can-resize
 * ──────────────────────────────────────────────────────────── */

export interface DataTableHeaderCellProps<TData = unknown, TValue = unknown>
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "children"> {
  header: Header<TData, TValue>;
  children?: ReactNode;
}

export const DataTableHeaderCell = forwardRef<
  HTMLTableCellElement,
  DataTableHeaderCellProps
>(function DataTableHeaderCell(
  { header, className, style, children, ...props },
  ref,
) {
  const { columnMenu } = useDataTableContext();
  const column = header.column;
  const sort = sortedAttr(header);
  const pin = pinnedAttr(column);
  const canSort = column.getCanSort();
  const canResize = column.getCanResize();
  const headerSizeStyle =
    header.colSpan > 1
      ? ({
          inlineSize: `${header.getSize()}px`,
          minInlineSize: `${header.getSize()}px`,
        } as CSSProperties)
      : ({
          ["--col-size" as string]: columnVar(column.id),
        } as CSSProperties);
  const ariaSort: ThHTMLAttributes<HTMLTableCellElement>["aria-sort"] =
    sort === "asc" ? "ascending" : sort === "desc" ? "descending" : canSort ? "none" : undefined;

  return (
    <th
      ref={ref}
      role="columnheader"
      colSpan={header.colSpan}
      scope="col"
      aria-sort={ariaSort}
      data-sorted={sort}
      data-pinned={pin}
      data-pinned-last={
        pin === "left" && column.getIsLastColumn("left") ? "" : undefined
      }
      data-pinned-first={
        pin === "right" && column.getIsFirstColumn("right") ? "" : undefined
      }
      data-can-sort={boolAttr(canSort)}
      data-can-resize={boolAttr(canResize)}
      data-resizing={boolAttr(column.getIsResizing())}
      data-column-id={column.id}
      className={cn("vds-data-table-header-cell", className)}
      style={{
        ...headerSizeStyle,
        ...pinOffsetStyle(column as Column<unknown, unknown>),
        ...style,
      }}
      {...props}
    >
      {header.isPlaceholder ? null : (
        <>
          <span className="vds-data-table-header-cell-content">
            {controlText(children ?? (
              canSort ? (
                <DataTableSortTrigger header={header}>
                  {flexRender(column.columnDef.header, header.getContext())}
                </DataTableSortTrigger>
              ) : (
                flexRender(column.columnDef.header, header.getContext())
              )
            ), "vds-bidi", props.dir)}
          </span>
          {columnMenu && column.accessorFn && header.subHeaders.length === 0 && (
            <DataTableColumnMenu column={column} />
          )}
          {canResize && <DataTableResizeHandle header={header} />}
        </>
      )}
    </th>
  );
});

/* ────────────────────────────────────────────────────────────
 * Body — auto-renders rows; render-prop override supported
 * ──────────────────────────────────────────────────────────── */

export interface DataTableBodyProps<TData = unknown>
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, "children"> {
  children?: ReactNode | ((rows: Row<TData>[]) => ReactNode);
  emptyMessage?: ReactNode;
}

/* Inner body that takes `rows` directly. During an active resize it sees the
 * same `rows` reference and skips re-rendering, while only the `<table style>`
 * inline vars (the widths) change. The component type stays the same so that
 * starting or ending a resize never remounts the rows. */
interface InnerBodyProps {
  rows: Row<unknown>[];
  frozen: boolean;
  children?:
    | ReactNode
    | ((rows: Row<unknown>[]) => ReactNode);
}

function DataTableBodyInner({ rows, children }: InnerBodyProps) {
  if (typeof children === "function") {
    return <>{(children as (rs: Row<unknown>[]) => ReactNode)(rows)}</>;
  }
  if (children !== undefined) return <>{children}</>;
  return (
    <>
      {rows.map((row) =>
        row.getIsGrouped() ? (
          <DataTableGroupHeaderRow key={row.id} row={row} />
        ) : (
          <DataTableRow key={row.id} row={row} />
        ),
      )}
    </>
  );
}

const DataTableBodyInnerMemo = memo(
  DataTableBodyInner,
  (prev, next) =>
    next.frozen && prev.rows === next.rows && prev.children === next.children,
);

export const DataTableBody = forwardRef<
  HTMLTableSectionElement,
  DataTableBodyProps
>(function DataTableBody({ className, children, emptyMessage, ...props }, ref) {
  const { table, virtualization } = useDataTableContext();
  const rows = table.getRowModel().rows as Row<unknown>[];
  const isResizing = Boolean(
    table.getState().columnSizingInfo.isResizingColumn,
  );

  if (rows.length === 0 && emptyMessage) {
    const colCount = table.getVisibleFlatColumns().length || 1;
    return (
      <tbody
        ref={ref}
        role="rowgroup"
        data-empty=""
        className={cn("vds-data-table-body", className)}
        {...props}
      >
        <tr className="vds-data-table-row">
          <td
            colSpan={colCount}
            className="vds-data-table-cell vds-data-table-empty-cell"
          >
            {emptyMessage}
          </td>
        </tr>
      </tbody>
    );
  }

  if (virtualization !== false) {
    /* Render-prop mode is not compatible with virtualization — the consumer
     * would get ALL rows, not the virtualized window. We render our own
     * internal virtualized body and ignore `children` in that case. */
    return (
      <DataTableBodyVirtualized
        ref={ref}
        className={className}
        rows={rows}
        virtualizationOptions={virtualization}
        {...props}
      />
    );
  }

  return (
    <tbody
      ref={ref}
      role="rowgroup"
      className={cn("vds-data-table-body", className)}
      {...props}
    >
      <DataTableBodyInnerMemo
        rows={rows}
        frozen={isResizing}
        children={children as InnerBodyProps["children"]}
      />
    </tbody>
  );
});

/* ────────────────────────────────────────────────────────────
 * BodyVirtualized — render window of rows with top/bottom spacer <tr>s.
 * Uses @tanstack/react-virtual via the isolated virtualizer.ts module.
 * NOTE: transforms on <tr> break table layout in some browsers —
 * the spacer-row approach is the portable way to absolutely position
 * a virtualized window inside a `table-layout: fixed` <table>.
 * ──────────────────────────────────────────────────────────── */

interface DataTableBodyVirtualizedProps
  extends HTMLAttributes<HTMLTableSectionElement> {
  rows: Row<unknown>[];
  virtualizationOptions: DataTableVirtualizationOptions;
}

const DataTableBodyVirtualized = forwardRef<
  HTMLTableSectionElement,
  DataTableBodyVirtualizedProps
>(function DataTableBodyVirtualized(
  { rows, virtualizationOptions, className, ...props },
  ref,
) {
  const { scrollRef, interactionMode } = useDataTableContext();
  const virt = useDataTableVirtualizer({
    count: rows.length,
    scrollRef,
    estimateSize: virtualizationOptions.estimateRowSize ?? 40,
    overscan: virtualizationOptions.overscan ?? 8,
  });
  const items = virt.getVirtualItems();
  const totalSize = virt.getTotalSize();
  const paddingTop = items[0]?.start ?? 0;
  const paddingBottom =
    items.length > 0 ? totalSize - (items[items.length - 1]!.end ?? 0) : 0;
  const { table } = useDataTableContext();
  const colCount = table.getVisibleFlatColumns().length || 1;
  useEffect(() => {
    if (interactionMode === "grid") ensureGridTabStop(scrollRef.current);
  });

  return (
    <tbody
      ref={ref}
      role="rowgroup"
      className={cn("vds-data-table-body", className)}
      {...props}
    >
      {paddingTop > 0 && (
        <tr
          aria-hidden="true"
          className="vds-data-table-virtual-spacer"
          style={{ blockSize: paddingTop }}
        >
          <td colSpan={colCount} style={{ padding: 0, border: 0 }} />
        </tr>
      )}
      {items.map((vi) => {
        const row = rows[vi.index];
        if (!row) return null;
        const RowComponent = row.getIsGrouped()
          ? DataTableGroupHeaderRow
          : DataTableRow;
        return (
          <RowComponent
            key={row.id}
            row={row}
            data-index={vi.index}
            ref={virt.measureElement as unknown as React.Ref<HTMLTableRowElement>}
          />
        );
      })}
      {paddingBottom > 0 && (
        <tr
          aria-hidden="true"
          className="vds-data-table-virtual-spacer"
          style={{ blockSize: paddingBottom }}
        >
          <td colSpan={colCount} style={{ padding: 0, border: 0 }} />
        </tr>
      )}
    </tbody>
  );
});

/* ────────────────────────────────────────────────────────────
 * Row
 * ──────────────────────────────────────────────────────────── */

export interface DataTableRowProps<TData = unknown>
  extends Omit<HTMLAttributes<HTMLTableRowElement>, "children"> {
  row: Row<TData>;
  children?: ReactNode | ((cells: Cell<TData, unknown>[]) => ReactNode);
}

export const DataTableRow = forwardRef<HTMLTableRowElement, DataTableRowProps>(
  function DataTableRow({ row, className, children, ...props }, ref) {
    const { table } = useDataTableContext();
    const position = rowPosition(table, row);
    const selected = row.getIsSelected();
    const expanded = row.getIsExpanded();
    const pinned = rowPinnedAttr(row as Row<unknown>);
    const state = table.getState();

    return (
      <tr
        ref={ref}
        role="row"
        aria-selected={selected || undefined}
        aria-rowindex={
          position < 0
            ? undefined
            : table.getHeaderGroups().length + pageOffset(table) + position + 1
        }
        data-expanded={boolAttr(expanded)}
        data-pinned={pinned}
        data-index={row.index}
        data-row-id={row.id}
        className={cn("vds-data-table-row", className)}
        {...props}
      >
        {typeof children === "function" ? (
          (children as (cells: Cell<unknown, unknown>[]) => ReactNode)(
            row.getVisibleCells() as Cell<unknown, unknown>[],
          )
        ) : (
          children ?? (
            <DataTableRowCells
              row={row as Row<unknown>}
              watch={[
                selected,
                expanded,
                pinned,
                position,
                row.getCanSelect(),
                table.options.columns,
                table.options.meta,
                state.sorting,
                state.columnFilters,
                state.globalFilter,
                state.columnOrder,
                state.columnPinning,
                state.columnVisibility,
                state.grouping,
                /* A parent row also shows what is selected below it. */
                row.subRows.length > 0 ? state.rowSelection : null,
              ]}
            />
          )
        )}
      </tr>
    );
  },
);

/* Cells are the costly part of a row. They render again only when something a
 * cell can show has changed, so selecting one row leaves the others alone. */
const DataTableRowCells = memo(
  function DataTableRowCells({ row }: { row: Row<unknown>; watch: unknown[] }) {
    return (
      <>
        {row.getVisibleCells().map((cell) => (
          <DataTableCell key={cell.id} cell={cell} />
        ))}
      </>
    );
  },
  (previous, next) =>
    previous.row === next.row &&
    previous.watch.every((value, index) => Object.is(value, next.watch[index])),
);

/* ────────────────────────────────────────────────────────────
 * Cell
 * ──────────────────────────────────────────────────────────── */

export interface DataTableCellProps<TData = unknown, TValue = unknown>
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "children"> {
  cell: Cell<TData, TValue>;
  children?: ReactNode;
}

export const DataTableCell = forwardRef<
  HTMLTableCellElement,
  DataTableCellProps
>(function DataTableCell({ cell, className, style, children, ...props }, ref) {
  const { interactionMode } = useDataTableStatic();
  const { table } = cell.getContext();
  const column = cell.column;
  const pin = pinnedAttr(column);
  /* Grid mode uses roving tabindex — the first cell gets tabIndex=0 and
   * the rest get -1; arrow-key handler swaps which cell is tabbable. */
  const content = children ?? (column.columnDef.cell === table.options.defaultColumn?.cell
    ? cell.renderValue()?.toString() : flexRender(column.columnDef.cell, cell.getContext()));
  const isFirstGridCell =
    interactionMode === "grid" &&
    rowPosition(table, cell.row) === 0 &&
    column.getIndex() === 0;
  return (
    <td
      ref={ref}
      role={interactionMode === "grid" ? "gridcell" : "cell"}
      tabIndex={
        interactionMode === "grid" ? (isFirstGridCell ? 0 : -1) : undefined
      }
      data-pinned={pin}
      data-pinned-last={
        pin === "left" && column.getIsLastColumn("left") ? "" : undefined
      }
      data-pinned-first={
        pin === "right" && column.getIsFirstColumn("right") ? "" : undefined
      }
      data-column-id={column.id}
      className={cn("vds-data-table-cell", className)}
      style={{
        ["--col-size" as string]: columnVar(column.id),
        ...pinOffsetStyle(column as Column<unknown, unknown>),
        ...style,
      }}
      {...props}
    >
      <span className="vds-data-table-cell-content">
        {controlText(bidiText(content, "vds-bidi", props.dir), "vds-bidi", props.dir)}
      </span>
    </td>
  );
});

/* ────────────────────────────────────────────────────────────
 * Footer — auto-renders footer groups
 * ──────────────────────────────────────────────────────────── */

export interface DataTableFooterProps
  extends HTMLAttributes<HTMLTableSectionElement> {
  sticky?: DataTableStickyMode;
  stickyOffset?: CSSProperties["bottom"];
}

export const DataTableFooter = forwardRef<
  HTMLTableSectionElement,
  DataTableFooterProps
>(function DataTableFooter(
  { className, children, sticky = false, stickyOffset, style, ...props },
  ref,
) {
  const { table } = useDataTableContext();
  const groups = table.getFooterGroups() as HeaderGroup<unknown>[];
  const hasFooter = groups.some((g) =>
    g.headers.some((h) => h.column.columnDef.footer),
  );
  if (!hasFooter && !children) return null;
  const stickyStyle =
    stickyOffset === undefined
      ? style
      : ({
          ["--vds-sticky-offset-bottom" as string]: stickyOffset,
          ...style,
        } as CSSProperties);
  return (
    <tfoot
      ref={ref}
      role="rowgroup"
      data-sticky={stickyAttr(sticky)}
      data-sticky-axis="bottom"
      className={cn("vds-data-table-footer", className)}
      style={stickyStyle}
      {...props}
    >
      {children ??
        groups.map((group) => (
          <DataTableFooterRow key={group.id} footerGroup={group} />
        ))}
    </tfoot>
  );
});

export interface DataTableFooterRowProps<TData = unknown>
  extends HTMLAttributes<HTMLTableRowElement> {
  footerGroup: HeaderGroup<TData>;
}

export const DataTableFooterRow = forwardRef<
  HTMLTableRowElement,
  DataTableFooterRowProps
>(function DataTableFooterRow(
  { footerGroup, className, children, ...props },
  ref,
) {
  return (
    <tr
      ref={ref}
      role="row"
      className={cn("vds-data-table-footer-row", className)}
      {...props}
    >
      {children ??
        footerGroup.headers.map((header) => (
          <DataTableFooterCell key={header.id} header={header} />
        ))}
    </tr>
  );
});

export interface DataTableFooterCellProps<TData = unknown, TValue = unknown>
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "children"> {
  header: Header<TData, TValue>;
  children?: ReactNode;
}

export const DataTableFooterCell = forwardRef<
  HTMLTableCellElement,
  DataTableFooterCellProps
>(function DataTableFooterCell(
  { header, className, style, children, ...props },
  ref,
) {
  const column = header.column;
  const pin = pinnedAttr(column);
  const footerSizeStyle =
    header.colSpan > 1
      ? ({
          inlineSize: `${header.getSize()}px`,
          minInlineSize: `${header.getSize()}px`,
        } as CSSProperties)
      : ({
          ["--col-size" as string]: columnVar(column.id),
        } as CSSProperties);
  return (
    <td
      ref={ref}
      role="cell"
      data-pinned={pin}
      data-pinned-last={
        pin === "left" && column.getIsLastColumn("left") ? "" : undefined
      }
      data-pinned-first={
        pin === "right" && column.getIsFirstColumn("right") ? "" : undefined
      }
      data-column-id={column.id}
      className={cn("vds-data-table-footer-cell", className)}
      style={{
        ...footerSizeStyle,
        ...pinOffsetStyle(column as Column<unknown, unknown>),
        ...style,
      }}
      {...props}
    >
      {header.isPlaceholder ? null : controlText(bidiText(children ?? flexRender(column.columnDef.footer, header.getContext()), "vds-bidi", props.dir), "vds-bidi", props.dir)}
    </td>
  );
});

/* ────────────────────────────────────────────────────────────
 * Empty / LoadingOverlay — minimal for Stage 2
 * ──────────────────────────────────────────────────────────── */

export interface DataTableEmptyProps
  extends HTMLAttributes<HTMLDivElement> {}

export const DataTableEmpty = forwardRef<HTMLDivElement, DataTableEmptyProps>(
  function DataTableEmpty({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        role="status"
        className={cn("vds-data-table-empty", className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export interface DataTableLoadingOverlayProps
  extends HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  label?: ReactNode;
}

export const DataTableLoadingOverlay = forwardRef<
  HTMLDivElement,
  DataTableLoadingOverlayProps
>(function DataTableLoadingOverlay(
  { open = true, label, className, children, ...props },
  ref,
) {
  const { labels } = useDataTableStatic();
  if (!open) return null;
  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-state="open"
      className={cn("vds-data-table-loading", className)}
      {...props}
    >
      {children ?? (
        <span className="vds-data-table-loading-label">
          <Spinner size="sm" aria-hidden role="presentation" />
          <span dir={props.dir ?? "auto"} className="vds-bidi">{label ?? labels.loading}</span>
        </span>
      )}
    </div>
  );
});

/* ────────────────────────────────────────────────────────────
 * SortTrigger — button inside HeaderCell; toggles sort on click,
 * respects shift-click multi-sort (TanStack handles the state).
 * ──────────────────────────────────────────────────────────── */

export interface DataTableSortTriggerProps<TData = unknown, TValue = unknown>
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  header: Header<TData, TValue>;
  children?: ReactNode;
}

export const DataTableSortTrigger = forwardRef<
  HTMLButtonElement,
  DataTableSortTriggerProps
>(function DataTableSortTrigger(
  { header, className, children, onClick, ...props },
  ref,
) {
  const column = header.column;
  const sort = sortedAttr(header);
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      column.getToggleSortingHandler()?.(e);
    },
    [column, onClick],
  );
  const { labels } = useDataTableStatic();
  return (
    <button
      ref={ref}
      type="button"
      data-sorted={sort}
      aria-description={labels.sortHint(column.getNextSortingOrder())}
      className={cn("vds-data-table-sort-trigger", className)}
      onClick={handleClick}
      {...props}
    >
      <span dir={props.dir ?? "auto"} className="vds-data-table-sort-label vds-bidi">{bidiText(children)}</span>
      <DataTableSortIcon sort={sort} />
    </button>
  );
});

/* Visual sort glyph — simple chevron; rotates based on data-direction. */

interface DataTableSortIconProps {
  sort: "asc" | "desc" | undefined;
}

function DataTableSortIcon({ sort }: DataTableSortIconProps) {
  if (sort === undefined) {
    return (
      <IconArrowsSort
        className="vds-data-table-sort-icon"
        data-direction="none"
        size={12}
        stroke={1.75}
        aria-hidden
        focusable={false}
      />
    );
  }
  return (
    <IconChevronUp
      className="vds-data-table-sort-icon"
      data-direction={sort}
      size={12}
      stroke={2}
      aria-hidden
      focusable={false}
    />
  );
}

/* ────────────────────────────────────────────────────────────
 * GlobalFilter — search input that writes to table.globalFilter state.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableGlobalFilterProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "size"
  > {
  /** Debounce in ms before committing to table state. Default 150. */
  debounceMs?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export const DataTableGlobalFilter = forwardRef<
  HTMLInputElement,
  DataTableGlobalFilterProps
>(function DataTableGlobalFilter(
  {
    debounceMs = 150,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    className,
    ...props
  },
  ref,
) {
  const { table, labels } = useDataTableContext();
  const currentTableValue =
    (table.getState().globalFilter as string | undefined) ?? "";
  const [local, setLocal] = useState<string>(
    value ?? defaultValue ?? currentTableValue,
  );
  const lastTableValue = useRef(currentTableValue);

  /* Keep local state in sync with a controlled `value` prop. */
  useEffect(() => {
    if (value !== undefined) setLocal(value);
  }, [value]);

  /* Follow resets made outside this input, but not its own commits. */
  useEffect(() => {
    if (currentTableValue === lastTableValue.current) return;
    lastTableValue.current = currentTableValue;
    if (value === undefined) setLocal(currentTableValue);
  }, [currentTableValue, value]);

  /* Debounced commit to the table + consumer. */
  useEffect(() => {
    if (local === currentTableValue) return;
    const id = window.setTimeout(() => {
      lastTableValue.current = local;
      table.setGlobalFilter(local);
      onValueChange?.(local);
    }, debounceMs);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local, debounceMs]);

  return (
    <InputField
      size="sm"
      aria-label={labels.searchTable}
      {...props}
      ref={ref}
      type="search"
      placeholder={placeholder ?? labels.search}
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      className={cn("vds-data-table-global-filter", className)}
      leftSection={
        <InputIcon side="start">
          <IconSearch stroke={1.75} focusable={false} />
        </InputIcon>
      }
      clearable
      clearLabel={labels.clearSearch}
    />
  );
});

/* ────────────────────────────────────────────────────────────
 * Row / header selection checkboxes — uses Virtari Checkbox
 * (which wraps the Checkbox primitive and handles indeterminate).
 * ──────────────────────────────────────────────────────────── */

export interface DataTableSelectAllCheckboxProps {
  className?: string;
  /** Scope: all rows vs current page. Default "page". */
  scope?: "page" | "all";
}

export function DataTableSelectAllCheckbox({
  className,
  scope = "page",
}: DataTableSelectAllCheckboxProps) {
  const { table, labels } = useDataTableContext();
  const allSelected =
    scope === "all"
      ? table.getIsAllRowsSelected()
      : table.getIsAllPageRowsSelected();
  const someSelected =
    scope === "all"
      ? table.getIsSomeRowsSelected()
      : table.getIsSomePageRowsSelected();
  const handler =
    scope === "all"
      ? table.getToggleAllRowsSelectedHandler()
      : table.getToggleAllPageRowsSelectedHandler();
  const checked = allSelected
    ? true
    : someSelected
      ? "indeterminate"
      : false;
  return (
    <Checkbox
      className={cn("vds-data-table-select-all", className)}
      checked={checked}
      aria-label={
        scope === "all" ? labels.selectAllPages : labels.selectPage
      }
      onCheckedChange={() =>
        handler({
          target: { checked: !allSelected },
        } as unknown as React.ChangeEvent<HTMLInputElement>)
      }
    />
  );
}

export interface DataTableRowSelectCheckboxProps<TData = unknown> {
  row: Row<TData>;
  className?: string;
}

export function DataTableRowSelectCheckbox<TData>({
  row,
  className,
}: DataTableRowSelectCheckboxProps<TData>) {
  const { labels, selectionAnchor } = useDataTableStatic();
  const { table } = row.getAllCells()[0]?.getContext() ?? {};
  const shift = useRef(false);
  const selected = row.getIsSelected();
  const canSelect = row.getCanSelect();
  const toggle = () => {
    const rows = table?.getRowModel().rows ?? [];
    const from = shift.current
      ? rows.findIndex((other) => other.id === selectionAnchor.current)
      : -1;
    const to = rows.findIndex((other) => other.id === row.id);
    selectionAnchor.current = row.id;
    shift.current = false;
    if (from < 0 || to < 0) {
      row.toggleSelected(!selected);
      return;
    }
    /* Shift selects everything between the last row used and this one. */
    for (const other of rows.slice(Math.min(from, to), Math.max(from, to) + 1)) {
      if (other.getCanSelect()) other.toggleSelected(!selected);
    }
  };
  return (
    <Checkbox
      className={cn("vds-data-table-row-select", className)}
      checked={selected}
      disabled={!canSelect}
      aria-label={labels.selectRow}
      onClick={(event) => {
        shift.current = event.shiftKey;
      }}
      onCheckedChange={toggle}
    />
  );
}

/* ────────────────────────────────────────────────────────────
 * ResizeHandle — 8px hit zone on the header cell's trailing edge.
 * Pointer drag delegates to TanStack. Keyboard arrows adjust width.
 * Double-click triggers auto-fit to max visible content.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableResizeHandleProps<TData = unknown, TValue = unknown>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onKeyDown"> {
  header: Header<TData, TValue>;
}

export const DataTableResizeHandle = forwardRef<
  HTMLDivElement,
  DataTableResizeHandleProps
>(function DataTableResizeHandle({ header, className, ...props }, ref) {
  const { isResizing, onKeyDownAdjust, currentSize, minSize, maxSize } =
    useColumnResize(header);
  const { fit } = useAutoFitColumn(header.column.id);
  const { labels } = useDataTableStatic();
  /* A drag toward the inline end widens the column in both directions. */
  const syncResizeDirection = (handle: HTMLElement) => {
    const { table } = header.getContext();
    const direction =
      getComputedStyle(handle).direction === "rtl" ? "rtl" : "ltr";
    if (table.options.columnResizeDirection === direction) return;
    table.setOptions((prev) => ({ ...prev, columnResizeDirection: direction }));
  };

  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="vertical"
      aria-label={labels.resizeColumn(columnLabel(header.column))}
      aria-valuenow={Math.round(currentSize)}
      aria-valuemin={minSize}
      aria-valuemax={maxSize === Number.POSITIVE_INFINITY ? undefined : maxSize}
      tabIndex={0}
      data-resizing={boolAttr(isResizing)}
      className={cn("vds-data-table-resize-handle", className)}
      onPointerDown={(e) => {
        /* Stop the pointerdown from reaching the header cell — otherwise
         * dnd-kit's column-reorder listeners on the cell would steal the
         * gesture. Resize must always win on the resize handle. */
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        syncResizeDirection(e.currentTarget);
        header.getResizeHandler()(e);
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
        syncResizeDirection(e.currentTarget);
        header.getResizeHandler()(e);
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        fit();
      }}
      onKeyDown={onKeyDownAdjust}
      onClick={(e) => e.stopPropagation()}
      {...props}
    >
      <span
        className="vds-data-table-resize-handle-line"
        aria-hidden="true"
      />
    </div>
  );
});

/* ────────────────────────────────────────────────────────────
 * ColumnGuide — full-height guideline overlay shown during drag.
 * Positioned absolutely relative to the .vds-data-table root.
 * ──────────────────────────────────────────────────────────── */

export function DataTableColumnGuide() {
  const { table, scrollRef } = useDataTableContext();
  const metricsRef = useRef<{
    resizingId: string;
    rootLeft: number;
    rootTop: number;
    scrollTop: number;
    scrollHeight: number;
    scrollEl: HTMLElement;
    rootEl: HTMLElement;
  } | null>(null);
  const info = table.getState().columnSizingInfo;
  const resizingId = info.isResizingColumn as string | false;
  if (!resizingId) {
    metricsRef.current = null;
    return null;
  }
  const resizeDirection =
    table.options.columnResizeDirection === "rtl" ? -1 : 1;
  const pointerClientX =
    (info.startOffset ?? 0) + (info.deltaOffset ?? 0) * resizeDirection;
  const scrollEl = scrollRef.current;
  const rootEl = scrollEl?.closest<HTMLElement>(".vds-data-table");

  let guideStyle = {
    ["--data-table-guideline-offset" as string]: `${pointerClientX}px`,
  } as CSSProperties;

  if (scrollEl && rootEl) {
    let metrics = metricsRef.current;
    if (
      !metrics ||
      metrics.resizingId !== resizingId ||
      metrics.scrollEl !== scrollEl ||
      metrics.rootEl !== rootEl
    ) {
      const rootRect = rootEl.getBoundingClientRect();
      const scrollRect = scrollEl.getBoundingClientRect();
      metrics = {
        resizingId,
        rootLeft: rootRect.left + rootEl.clientLeft,
        rootTop: rootRect.top + rootEl.clientTop,
        scrollTop: scrollRect.top,
        scrollHeight: scrollEl.clientHeight,
        scrollEl,
        rootEl,
      };
      metricsRef.current = metrics;
    }

    guideStyle = {
      ["--data-table-guideline-offset" as string]: `${
        pointerClientX - metrics.rootLeft
      }px`,
      ["--data-table-guideline-top" as string]: `${
        metrics.scrollTop - metrics.rootTop
      }px`,
      ["--data-table-guideline-height" as string]: `${
        metrics.scrollHeight
      }px`,
    } as CSSProperties;
  }

  return (
    <div
      className="vds-data-table-resize-guideline"
      aria-hidden="true"
      style={guideStyle}
    />
  );
}

/* ────────────────────────────────────────────────────────────
 * PinColumnTrigger — cycles a column's pin state: none → side → none.
 * When `side` prop is set, pressing pins to that side (or unpins).
 * ──────────────────────────────────────────────────────────── */

export interface DataTablePinColumnTriggerProps<TData = unknown, TValue = unknown>
  extends Omit<ButtonProps, "children"> {
  column: Column<TData, TValue>;
  side: "left" | "right";
  children?: ReactNode;
}

export const DataTablePinColumnTrigger = forwardRef<
  HTMLButtonElement,
  DataTablePinColumnTriggerProps
>(function DataTablePinColumnTrigger(
  { column, side, className, children, onClick, ...props },
  ref,
) {
  const { labels } = useDataTableStatic();
  const pressed = column.getIsPinned() === side;
  return (
    <PinButton
      ref={ref}
      pressed={pressed}
      side={side}
      aria-label={side === "left" ? labels.pinStart : labels.pinEnd}
      className={cn("vds-data-table-pin-trigger", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) column.pin(pressed ? false : side);
      }}
      {...props}
    >
      {children}
    </PinButton>
  );
});

const PinButton = forwardRef<
  HTMLButtonElement,
  ButtonProps & { pressed: boolean; side: string }
>(function PinButton({ pressed, side, children, ...props }, ref) {
  const Icon = pressed ? IconPinnedOff : IconPin;
  return (
    <Button
      ref={ref}
      type="button"
      size="2xs"
      variant={pressed ? "soft" : "ghost"}
      color={pressed ? "primary" : "contrast"}
      iconOnly={children === undefined}
      aria-pressed={pressed}
      data-pinned={pressed ? side : undefined}
      {...props}
    >
      {children ?? <Icon size={14} stroke={1.75} aria-hidden focusable={false} />}
    </Button>
  );
});

/* ────────────────────────────────────────────────────────────
 * RowExpandTrigger — toggles `row.getIsExpanded()` when row has subRows
 * or expansion is enabled. Renders a chevron that rotates 90° when open.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableRowExpandTriggerProps<TData = unknown>
  extends Omit<ButtonProps, "children"> {
  row: Row<TData>;
  children?: ReactNode;
}

export const DataTableRowExpandTrigger = forwardRef<
  HTMLButtonElement,
  DataTableRowExpandTriggerProps
>(function DataTableRowExpandTrigger(
  { row, className, children, onClick, ...props },
  ref,
) {
  const { labels } = useDataTableStatic();
  const canExpand = row.getCanExpand();
  const expanded = row.getIsExpanded();
  return (
    <Button
      ref={ref}
      type="button"
      size="2xs"
      variant="ghost"
      color="contrast"
      iconOnly={children === undefined}
      aria-expanded={expanded}
      aria-label={expanded ? labels.collapseRow : labels.expandRow}
      disabled={!canExpand}
      data-expanded={expanded ? "" : undefined}
      className={cn("vds-data-table-row-expand-trigger", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) row.toggleExpanded();
      }}
      {...props}
    >
      {children ?? (
        <IconChevronRight
          className="vds-data-table-row-expand-icon"
          size={14}
          stroke={1.75}
          aria-hidden
          focusable={false}
        />
      )}
    </Button>
  );
});

/* ────────────────────────────────────────────────────────────
 * RowPinTrigger — toggle row pin to top/bottom.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableRowPinTriggerProps<TData = unknown>
  extends Omit<ButtonProps, "children"> {
  row: Row<TData>;
  side: "top" | "bottom";
  children?: ReactNode;
}

export const DataTableRowPinTrigger = forwardRef<
  HTMLButtonElement,
  DataTableRowPinTriggerProps
>(function DataTableRowPinTrigger(
  { row, side, className, children, onClick, ...props },
  ref,
) {
  const { labels } = useDataTableStatic();
  const pressed = row.getIsPinned() === side;
  return (
    <PinButton
      ref={ref}
      pressed={pressed}
      side={side}
      aria-label={side === "top" ? labels.pinRowTop : labels.pinRowBottom}
      className={cn("vds-data-table-row-pin-trigger", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) row.pin(pressed ? false : side);
      }}
      {...props}
    >
      {children}
    </PinButton>
  );
});

/* ────────────────────────────────────────────────────────────
 * ColumnVisibility — checkbox list of visible columns inside a popover.
 * Consumer passes the Popover wrapper; this component renders only
 * the inner list of toggle items. For a complete popover UI, compose
 * with @virtari-packages/react-popover (or use DataTable.ColumnMenu).
 * ──────────────────────────────────────────────────────────── */

export interface DataTableColumnVisibilityProps {
  className?: string;
  /** Include only columns matching this predicate; default: all that support hiding. */
  filter?: (column: Column<unknown, unknown>) => boolean;
}

export function DataTableColumnVisibility({
  className,
  filter,
}: DataTableColumnVisibilityProps) {
  const { table, labels } = useDataTableContext();
  const columns = table
    .getAllLeafColumns()
    .filter((c) => c.getCanHide() && (filter ? filter(c as Column<unknown, unknown>) : true));
  return (
    <ul
      role="group"
      aria-label={labels.columnVisibility}
      className={cn("vds-data-table-column-visibility", className)}
    >
      {columns.map((col) => {
        const visible = col.getIsVisible();
        const label = columnLabel(col);
        return (
          <li key={col.id}>
            <label className="vds-data-table-column-visibility-item">
              <Checkbox
                checked={visible}
                onCheckedChange={(checked) => col.toggleVisibility(checked === true)}
              />
              <span>{label}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

/* ────────────────────────────────────────────────────────────
 * GroupHeaderRow — renders a header row for an aggregated group.
 * Uses `row.groupingColumnId` + `row.subRows.length` + `row.getValue`.
 * ──────────────────────────────────────────────────────────── */

export interface DataTableGroupHeaderRowProps<TData = unknown>
  extends Omit<HTMLAttributes<HTMLTableRowElement>, "children"> {
  row: Row<TData>;
}

export const DataTableGroupHeaderRow = forwardRef<
  HTMLTableRowElement,
  DataTableGroupHeaderRowProps
>(function DataTableGroupHeaderRow({ row, className, ...props }, ref) {
  const { table } = useDataTableContext();
  const colCount = table.getVisibleFlatColumns().length || 1;
  const groupColId = row.groupingColumnId;
  const groupValue = groupColId ? row.getValue(groupColId) : "Group";
  return (
    <tr
      ref={ref}
      role="row"
      data-group-row=""
      data-depth={row.depth}
      className={cn("vds-data-table-group-header-row", className)}
      {...props}
    >
      <td
        colSpan={colCount}
        className="vds-data-table-group-header-cell"
        style={{ paddingInlineStart: `${row.depth * 16 + 8}px` }}
      >
        <DataTableRowExpandTrigger row={row} />
        <span className="vds-data-table-group-label">
          <span dir={props.dir ?? "auto"} className="vds-bidi">{String(groupValue ?? "—")}</span>
          <span className="vds-data-table-group-count">
            ({row.subRows.length})
          </span>
        </span>
      </td>
    </tr>
  );
});
