import type { DataTableViewMode } from "./types";

/** Every word the table writes itself. Pass your own in `labels` on the root. */
export const DEFAULT_DATA_TABLE_LABELS = {
  search: "Search",
  searchTable: "Search table",
  clearSearch: "Clear search",
  selectRow: "Select row",
  selectPage: "Select all rows on this page",
  selectAllPages: "Select all rows across pages",
  selected: (count: number): string => `${count} selected`,
  bulkActions: (count: number): string => `Bulk actions, ${count} selected`,
  clearSelection: "Clear",
  allSelected: (count: number): string =>
    `All ${count.toLocaleString()} entries are selected.`,
  allOnPageSelected: (count: number): string =>
    `All ${count} items on this page are selected.`,
  selectEntries: (count: number): string =>
    `Select all ${count.toLocaleString()} entries`,
  loading: "Loading",
  rowActions: "Row actions",
  expandRow: "Expand row",
  collapseRow: "Collapse row",
  pinRowTop: "Pin row to top",
  pinRowBottom: "Pin row to bottom",
  noValue: "—",

  /* Views */
  viewMode: "View mode",
  tableView: "Table",
  cardsView: "Cards",
  listView: "List",
  boardView: "Board",
  noLane: "No value",
  emptyLane: "Nothing here",
  laneCount: (count: number): string => count.toLocaleString(),

  /* Columns */
  sortHint: (next: "asc" | "desc" | false): string =>
    `Activate to sort: ${next === "asc" ? "ascending" : next === "desc" ? "descending" : "no sort"}`,
  resizeColumn: (name: string): string => `Resize ${name} column`,
  columnMenu: (name: string): string => `${name} column options`,
  columnVisibility: "Toggle column visibility",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  clearSort: "Clear sort",
  pinStart: "Pin to start",
  pinEnd: "Pin to end",
  unpin: "Unpin",
  moveToStart: "Move to start",
  moveToEnd: "Move to end",
  fitColumn: "Fit to content",
  hideColumn: "Hide column",
  filterColumn: (name: string): string => `Filter ${name}`,
  clearFilter: "Clear filter",
  allOptions: "All",

  /* Announcements */
  sortCleared: "Sorting cleared.",
  sortedBy: (name: string, direction: "asc" | "desc", more: number): string =>
    `Sorted by ${name}, ${direction === "desc" ? "descending" : "ascending"}${more ? `, plus ${more} more` : ""}.`,
  filtersCleared: "Filters cleared.",
  filtersActive: (count: number, results: number): string =>
    `${count} filter${count === 1 ? "" : "s"} active. ${results} result${results === 1 ? "" : "s"}.`,
  selectionCleared: "Selection cleared.",
  rowsSelected: (count: number): string => `${count} row${count === 1 ? "" : "s"} selected.`,

  /* Moving */
  dragHint: "Drag to move, or press Alt with an arrow key.",
  moveRow: (name: string): string => `Move ${name}`,
  moveUp: "Move up",
  moveDown: "Move down",
  moveToTop: "Move to top",
  moveToBottom: "Move to bottom",
  moveToLane: "Move to",
  sortedRowsStay: "Clear sorting and grouping to move rows",
  picked: (name: string): string => `Moving ${name}.`,
  moved: (name: string, position: number, total: number): string =>
    `${name} moved to position ${position} of ${total}.`,
  movedToLane: (name: string, lane: string): string => `${name} moved to ${lane}.`,
  moveCancelled: (name: string): string => `${name} was not moved.`,
};

export type DataTableLabels = typeof DEFAULT_DATA_TABLE_LABELS;

export function viewLabel(labels: DataTableLabels, mode: DataTableViewMode): string {
  return labels[`${mode}View`];
}
