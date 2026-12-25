import { useMemo, useRef } from "react";
import { readableText } from "@virtari-packages/native-core";
import { useControllableState } from "@virtari-packages/native-utils";
import type {
  Column, ColumnDef, ColumnFiltersState, ColumnOrderState, ColumnPinningState, ColumnSizingState, DataTableInstance, DataTableOptions,
  DataTableState, FilterFn, PaginationState, Row, RowSelectionState, SortingState, Updater, VisibilityState,
} from "./types";

export const DEFAULT_SIZE = 150;
export const DEFAULT_MIN_SIZE = 64;

/* eslint-disable @typescript-eslint/no-explicit-any */
const read = (source: any, path: string) => (source != null && path in Object(source) ? source[path] : path.split(".").reduce((value, key) => value?.[key], source));
const text = (value: unknown) => (value == null ? "" : String(value)).toLocaleLowerCase();
const isEmpty = (value: unknown) => value == null || value === "" || (typeof value === "number" && Number.isNaN(value));
const apply = <T,>(next: Updater<T>, now: T): T => (typeof next === "function" ? (next as (now: T) => T)(now) : next);

const FILTERS: Record<string, FilterFn<any>> = {
  includesString: (row, id, value) => text(row.getValue(id)).includes(text(value).trim()),
  equals: (row, id, value) => row.getValue(id) === value,
  arrIncludesSome: (row, id, value: unknown[]) => {
    const own = row.getValue(id);
    return value.some((item) => (Array.isArray(own) ? own.includes(item) : own === item || String(own) === item));
  },
  inNumberRange: (row, id, [min, max]: [number?, number?]) => {
    const own = row.getValue(id);
    return typeof own === "number" && own >= (min ?? -Infinity) && own <= (max ?? Infinity);
  },
};

/** A text searches, a list matches any of its items, and a pair of numbers on a number column is a range. */
function filterFor<TData>(def: ColumnDef<TData>, value: unknown, sample: unknown): FilterFn<TData> {
  if (typeof def.filterFn === "function") return def.filterFn;
  if (def.filterFn) return FILTERS[def.filterFn]!;
  if (Array.isArray(value)) return typeof sample === "number" && value.length === 2 && value.every((v) => v == null || typeof v === "number") ? FILTERS.inNumberRange! : FILTERS.arrIncludesSome!;
  return typeof value === "string" ? FILTERS.includesString! : FILTERS.equals!;
}
const filterIsEmpty = (value: unknown) => value == null || value === "" || (Array.isArray(value) && value.every((item) => item == null || item === ""));

function compare(a: any, b: any, collator: Intl.Collator): number {
  if (typeof a === "string" || typeof b === "string") return collator.compare(String(a), String(b));
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * State and rows of a table, without any drawing. It follows the parts of the
 * TanStack Table API that the web package exposes, so column definitions move
 * between platforms.
 */
export function useDataTable<TData>(options: DataTableOptions<TData>): DataTableInstance<TData> {
  const { columns, data, getRowId, mode = "client", rowCount, virtualization = false } = options;
  const [sorting, setSortingState] = useControllableState<SortingState>({ value: options.sorting, defaultValue: options.defaultSorting ?? [], onChange: options.onSortingChange });
  const [columnFilters, setFiltersState] = useControllableState<ColumnFiltersState>({ value: options.columnFilters, defaultValue: options.defaultColumnFilters ?? [], onChange: options.onColumnFiltersChange });
  const [globalFilter, setGlobalState] = useControllableState<string>({ value: options.globalFilter, defaultValue: options.defaultGlobalFilter ?? "", onChange: options.onGlobalFilterChange });
  const [rowSelection, setRowSelection] = useControllableState<RowSelectionState>({ value: options.rowSelection, defaultValue: options.defaultRowSelection ?? {}, onChange: options.onRowSelectionChange });
  const [columnSizing, setColumnSizing] = useControllableState<ColumnSizingState>({ value: options.columnSizing, defaultValue: options.defaultColumnSizing ?? {}, onChange: options.onColumnSizingChange });
  const [columnOrder, setColumnOrder] = useControllableState<ColumnOrderState>({ value: options.columnOrder, defaultValue: options.defaultColumnOrder ?? [], onChange: options.onColumnOrderChange });
  const [columnPinning, setColumnPinning] = useControllableState<ColumnPinningState>({ value: options.columnPinning, defaultValue: options.defaultColumnPinning ?? {}, onChange: options.onColumnPinningChange });
  const [columnVisibility, setColumnVisibility] = useControllableState<VisibilityState>({ value: options.columnVisibility, defaultValue: options.defaultColumnVisibility ?? {}, onChange: options.onColumnVisibilityChange });
  const [wantedPage, setPagination] = useControllableState<PaginationState>({ value: options.pagination, defaultValue: options.defaultPagination ?? { pageIndex: 0, pageSize: 10 }, onChange: options.onPaginationChange });

  const server = mode === "server";
  const paginated = virtualization === false || options.pagination !== undefined || options.defaultPagination !== undefined;

  // Rows and columns keep their identity while state changes, and read the current table through this.
  const live = useRef<DataTableInstance<TData>>(null as never);

  const rows = useMemo(() => {
    const defs = new Map(columns.map((def) => [def.id ?? def.accessorKey, def]));
    const seen = new Set<string>();
    return data.map((original, index): Row<TData> => {
      const id = getRowId ? getRowId(original, index) : String(index);
      if (process.env.NODE_ENV !== "production" && seen.has(id)) console.warn(`Virtari DataTable: two rows have the id "${id}". getRowId must be unique.`);
      seen.add(id);
      const values = new Map<string, unknown>();
      return {
        id, index, original,
        getValue: <T,>(columnId: string) => {
          if (!values.has(columnId)) {
            const def = defs.get(columnId);
            values.set(columnId, def?.accessorFn ? def.accessorFn(original, index) : def?.accessorKey ? read(original, def.accessorKey) : undefined);
          }
          return values.get(columnId) as T;
        },
        getIsSelected: () => !!live.current.getState().rowSelection[id],
        toggleSelected: (selected) => live.current.setRowSelection((now) => {
          const next = { ...now };
          if (selected ?? !now[id]) next[id] = true; else delete next[id];
          return next;
        }),
      };
    });
  }, [data, columns, getRowId]);

  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const allColumns = useMemo(() => columns.map((def): Column<TData> => {
    const id = def.id ?? def.accessorKey;
    if (!id) throw new Error("Virtari DataTable: a column needs an id or an accessorKey.");
    const hasValue = !!(def.accessorKey || def.accessorFn);
    const state = () => live.current.getState();
    const edgeOf = () => { const { start, end } = state().columnPinning; return start?.includes(id) ? "start" as const : end?.includes(id) ? "end" as const : false as const; };
    return {
      id, columnDef: def, hasValue,
      label: def.label ?? (typeof def.header === "function" ? id : readableText(def.header) || id),
      getSize: () => {
        const size = state().columnSizing[id] ?? def.size ?? DEFAULT_SIZE;
        return Math.min(def.maxSize ?? Infinity, Math.max(def.minSize ?? Math.min(DEFAULT_MIN_SIZE, def.size ?? Infinity), size));
      },
      getCanSort: () => hasValue && def.enableSorting !== false,
      getIsSorted: () => { const entry = state().sorting.find((item) => item.id === id); return entry ? (entry.desc ? "desc" : "asc") : false; },
      toggleSorting: (desc, multi = false) => live.current.setSorting((now) => {
        const entry = now.find((item) => item.id === id);
        const sample = rowsRef.current.find((row) => !isEmpty(row.getValue(id)))?.getValue(id);
        const first = def.sortDescFirst ?? (sample !== undefined && typeof sample !== "string");
        const next = desc !== undefined ? { id, desc } : !entry ? { id, desc: first } : entry.desc === first ? { id, desc: !first } : null;
        if (!multi) return next ? [next] : [];
        return entry ? now.flatMap((item) => (item.id === id ? (next ? [next] : []) : [item])) : next ? [...now, next] : now;
      }),
      clearSorting: () => live.current.setSorting((now) => now.filter((item) => item.id !== id)),
      getFilterValue: () => state().columnFilters.find((item) => item.id === id)?.value,
      setFilterValue: (value) => live.current.setColumnFilters((now) => {
        const others = now.filter((item) => item.id !== id);
        return filterIsEmpty(value) ? others : [...others, { id, value }];
      }),
      getIsFiltered: () => state().columnFilters.some((item) => item.id === id),
      getFacetedUniqueValues: () => {
        const counts = new Map<unknown, number>();
        for (const row of rowsRef.current) for (const value of [row.getValue(id)].flat()) counts.set(value, (counts.get(value) ?? 0) + 1);
        return counts;
      },
      getCanHide: () => def.enableHiding !== false,
      getIsVisible: () => state().columnVisibility[id] !== false,
      toggleVisibility: (visible) => live.current.setColumnVisibility((now) => ({ ...now, [id]: visible ?? now[id] === false })),
      getIsPinned: edgeOf,
      pin: (edge) => live.current.setColumnPinning((now) => {
        const without = (list: string[] = []) => list.filter((item) => item !== id);
        return { start: edge === "start" ? [...without(now.start), id] : without(now.start), end: edge === "end" ? [id, ...without(now.end)] : without(now.end) };
      }),
      getCanResize: () => def.enableResizing !== false,
      getCanReorder: () => def.enableReordering ?? hasValue,
      resetSize: () => live.current.setColumnSizing(({ [id]: _, ...rest }) => rest),
    };
  }), [columns]);

  const filtered = useMemo(() => {
    if (server) return rows;
    const search = text(globalFilter).trim();
    const active = columnFilters.flatMap(({ id, value }) => {
      const column = allColumns.find((item) => item.id === id);
      if (!column || column.columnDef.enableColumnFilter === false || filterIsEmpty(value)) return [];
      const sample = rows.find((row) => !isEmpty(row.getValue(id)))?.getValue(id);
      return [{ id, value, test: filterFor(column.columnDef, value, sample) }];
    });
    if (!search && !active.length) return rows;
    const searched = allColumns.filter((column) => column.hasValue && column.columnDef.enableGlobalFilter !== false);
    return rows.filter((row) => active.every(({ id, value, test }) => test(row, id, value))
      && (!search || searched.some((column) => text(row.getValue(column.id)).includes(search))));
  }, [server, rows, globalFilter, columnFilters, allColumns]);

  const sorted = useMemo(() => {
    if (server || !sorting.length) return filtered;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    const steps = sorting.flatMap(({ id, desc }) => {
      const def = allColumns.find((column) => column.id === id)?.columnDef;
      return def ? [{ id, sign: desc ? -1 : 1, custom: def.sortingFn }] : [];
    });
    return [...filtered].sort((a, b) => {
      for (const { id, sign, custom } of steps) {
        if (custom) { const order = custom(a, b, id); if (order) return order * sign; continue; }
        const x = a.getValue(id), y = b.getValue(id);
        // Empty values stay at the end in both directions.
        if (isEmpty(x) || isEmpty(y)) { if (isEmpty(x) !== isEmpty(y)) return isEmpty(x) ? 1 : -1; continue; }
        const order = compare(x, y, collator);
        if (order) return order * sign;
      }
      return 0;
    });
  }, [server, filtered, sorting, allColumns]);

  const total = server ? rowCount ?? rows.length : sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / Math.max(1, wantedPage.pageSize)));
  // Rows can disappear under the current page, by deleting them for example.
  const pageIndex = server && rowCount === undefined ? wantedPage.pageIndex : Math.min(wantedPage.pageIndex, pageCount - 1);
  const pagination = useMemo(() => (pageIndex === wantedPage.pageIndex ? wantedPage : { ...wantedPage, pageIndex }), [wantedPage, pageIndex]);
  const page = useMemo(
    () => (server || !paginated ? sorted : sorted.slice(pagination.pageIndex * pagination.pageSize, (pagination.pageIndex + 1) * pagination.pageSize)),
    [server, paginated, sorted, pagination],
  );

  const visible = useMemo(() => {
    const place = (id: string) => { const at = columnOrder.indexOf(id); return at < 0 ? Infinity : at; };
    const shown = allColumns.filter((column) => columnVisibility[column.id] !== false);
    const ordered = columnOrder.length ? [...shown].sort((a, b) => (place(a.id) === place(b.id) ? 0 : place(a.id) - place(b.id))) : shown;
    const { start = [], end = [] } = columnPinning;
    const pick = (ids: string[]) => ids.flatMap((id) => ordered.find((column) => column.id === id) ?? []);
    return [...pick(start), ...ordered.filter((column) => !start.includes(column.id) && !end.includes(column.id)), ...pick(end)];
  }, [allColumns, columnOrder, columnPinning, columnVisibility]);

  const table = useMemo<DataTableInstance<TData>>(() => {
    const state: DataTableState = { sorting, columnFilters, globalFilter, rowSelection, columnSizing, columnOrder, columnPinning, columnVisibility, pagination };
    const toFirstPage = () => setPagination((now) => (now.pageIndex === 0 ? now : { ...now, pageIndex: 0 }));
    const every = (list: Row<TData>[]) => list.length > 0 && list.every((row) => rowSelection[row.id]);
    const toggle = (list: Row<TData>[], selected: boolean) => setRowSelection((now) => {
      const next = { ...now };
      for (const row of list) if (selected) next[row.id] = true; else delete next[row.id];
      return next;
    });
    const goTo = (index: number) => setPagination((now) => {
      const next = Math.max(0, server && rowCount === undefined ? index : Math.min(index, pageCount - 1));
      return next === now.pageIndex ? now : { ...now, pageIndex: next };
    });
    const canNext = server && rowCount === undefined ? rows.length >= pagination.pageSize : pagination.pageIndex < pageCount - 1;
    return {
      getState: () => state,
      getAllLeafColumns: () => allColumns,
      getVisibleLeafColumns: () => visible,
      getColumn: (id) => allColumns.find((column) => column.id === id),
      getCoreRowModel: () => ({ rows }),
      getFilteredRowModel: () => ({ rows: filtered }),
      getPrePaginationRowModel: () => ({ rows: sorted }),
      getRowModel: () => ({ rows: page }),
      getSelectedRowModel: () => ({ rows: rows.filter((row) => rowSelection[row.id]) }),
      getSelectedCount: () => Object.values(rowSelection).filter(Boolean).length,
      getRowCount: () => total,
      getPageCount: () => pageCount,
      getIsPaginated: () => paginated,
      setSorting: (next) => { setSortingState(next); toFirstPage(); },
      setColumnFilters: (next) => { setFiltersState(next); toFirstPage(); },
      setGlobalFilter: (next) => { if (apply(next, globalFilter) === globalFilter) return; setGlobalState(next); toFirstPage(); },
      setRowSelection, setColumnSizing, setColumnOrder, setColumnPinning, setColumnVisibility, setPagination,
      setPageIndex: goTo,
      // The first row in view stays in view.
      setPageSize: (size) => setPagination((now) => ({ pageSize: size, pageIndex: Math.floor((now.pageIndex * now.pageSize) / size) })),
      getCanPreviousPage: () => pagination.pageIndex > 0,
      getCanNextPage: () => canNext,
      previousPage: () => goTo(pagination.pageIndex - 1),
      nextPage: () => { if (canNext) goTo(pagination.pageIndex + 1); },
      resetFilters: () => { setGlobalState(""); setFiltersState((now) => (now.length ? [] : now)); toFirstPage(); },
      resetRowSelection: () => setRowSelection({}),
      getIsAllPageRowsSelected: () => every(page),
      getIsSomePageRowsSelected: () => !every(page) && page.some((row) => rowSelection[row.id]),
      toggleAllPageRowsSelected: (selected) => toggle(page, selected ?? !every(page)),
      getIsAllRowsSelected: () => every(filtered),
      toggleAllRowsSelected: (selected) => toggle(filtered, selected ?? !every(filtered)),
    };
  }, [
    sorting, columnFilters, globalFilter, rowSelection, columnSizing, columnOrder, columnPinning, columnVisibility, pagination, allColumns, visible,
    rows, filtered, sorted, page, total, pageCount, paginated, server, rowCount, setSortingState, setFiltersState, setGlobalState, setRowSelection,
    setColumnSizing, setColumnOrder, setColumnPinning, setColumnVisibility, setPagination,
  ]);
  live.current = table;
  return table;
}
