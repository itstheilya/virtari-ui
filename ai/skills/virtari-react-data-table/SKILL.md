---
name: virtari-react-data-table
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-data-table. Data table with sorting, filters, selection, paging, server requests, virtualization and editing, drawn as a table, cards, a list or a board, with optional row, card and column dragging."
---

# @virtari-packages/react-data-table

Use the existing package and its composition API. Verify the installed version against this snapshot (0.6.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-data-table`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use it when people sort, search, filter, page, select, edit, reorder or switch the view of records, or when there can be more than about 50. Use react-table for a few fixed rows that are only read, and cards in a Grid for a small set that is browsed by picture. Do not rebuild any of its features around react-table or a loop of cards.
- DataTable is a namespace, not a renderable root component: use DataTable.Root, ScrollArea, Table, Header and Body, or their individually exported equivalents. Root accepts either columns plus data, or an external TanStack table instance; these branches are mutually exclusive.
- Keep columns and data references stable when they have not changed. Import ColumnDef, createColumnHelper and flexRender from the package. Customize the actual column definitions and cell renderers instead of rebuilding table infrastructure around untyped rows.
- Each managed state has controlled, default and onChange forms, including sorting, filters, selection, sizing, visibility, pagination and grouping. In the external-table branch configure those states on the external table; root state props do not rebuild that table.
- For mode='server', supply the current page data and total rowCount and handle onDataRequest. Root emits request state after a 150 ms debounce; fetching, stale-response cancellation and errors remain application responsibilities. The simple hook turns off client sorting, filtering, pagination and grouping in this mode; an external table must be configured accordingly.
- Use DataTable.ScrollArea for its shared scroll ref, sticky bands and virtualizer. virtualization={{estimateRowSize, overscan}} uses the current row model, so it does not automatically disable client pagination. Give the scroll area a bounded viewport.
- onCellEdit receives a TanStack Row, column ID and next value, and may return a promise. Update the application's data or backend explicitly; use row.original to access the domain record. The editing helper tracks pending state but does not mutate source data.
- useDataTablePreferences exposes statePairs for composition with Root, with controlled value/onValueChange, an adapter or a localStorage storageKey. Use a key scoped to the actual user and table; this is UI preference storage, not data persistence.
- Views: put DataTable.ViewModeToggle in the toolbar and give DataTable.Views the table, cards, list and board, for example cards={<DataTable.Cards />} list={<DataTable.List />} board={<DataTable.Board groupBy="status" />}. All four read the same columns and state. With viewMode or defaultViewMode "auto" the table turns to cards when it is narrower than narrowWidth (640 pixels) of its own width.
- Say where a column goes on a card, in the list and on the board with meta: { card: "title" | "subtitle" | "badge" | "field" | "corner" | "hidden" }. Without it the first data column is the title, columns without data go to the corner, and the others are label and value. meta.label names a column whose header is not text. Write renderCard or renderItem only for a different shape; the frame, selection and dragging stay.
- Board: groupBy is the column whose value decides the lane. Name lanes in order with lanes={[{ value, label, color }]} so that an empty lane is shown from the start. Use it for a column with a few fixed values.
- Dragging: wrap the content of Root in DataTableDndProvider from /dnd. Columns can then be dragged by their heading and the order is kept in columnOrder. Rows, cards and lanes can be dragged when onRowReorder is given: store move.data to finish the move, and read move.lane when a card changed its lane. Put rowDragColumn() first in columns for the grip in the table view. A selected row takes the rest of the selection with it.
- Every drag has another way: the grip opens a menu, Alt with an arrow key moves a row, a card or a heading, and columnMenu on Root adds a menu to each heading with sorting, moving, pinning, fitting and hiding. Keep at least one of them visible.
- Import /styles for styles and embedded tokens. The /dnd entry and DataTableCustomizeDrawer need the optional @dnd-kit peers; without dragging do not import them. DataTablePagination is an adapter to react-pagination.
- Pass labels on Root to translate every built-in word, and getRowId for an identity that survives sorting, paging and reloads. Shift with a click on a row's checkbox selects the rows between.

## Known limits and mistakes to avoid

- The simple useDataTable options do not expose getSubRows. For hierarchical data build an external TanStack table and pass table to Root. Without getRowId the place in data is used, which is not a lasting identity.
- Rows cannot be dragged while the table is sorted or grouped, because the sort decides the order. The grip is switched off and says why. On a board a card can still change its lane.
- onRowReorder does not change your data. Without storing move.data the row goes back to its place. With pages from a server, data holds the current page only, so send the row and its neighbor to the server instead of the whole order.
- A row is drawn again only when its data, selection, columns or widths change. A cell renderer that reads other state must get it through columns.
- When virtualization is enabled, DataTable.Body ignores its render-prop children and renders the internal virtual body. Grid keyboard navigation only sees mounted rows, so virtualized navigation needs explicit verification.
- Column pinning follows physical left/right TanStack offsets. Do not assume these offsets behave like the logical start/end API of react-table.
- DataTableRoot's accepted props are explicitly enumerated rather than generic div attributes. Put table labels and table ARIA attributes on DataTable.Table, and toolbar labels on Toolbar; do not assume arbitrary Root attributes are forwarded.
- A rejected asynchronous cell edit exits through the rejection before closing the editor. Provide error handling and user feedback in the application's mutation flow; no built-in error message is promised.

Related package IDs: `react-table`, `react-pagination`, `react-checkbox`, `react-input`, `react-drawer`, `react-tabs`, `react-card`, `react-dropdown-menu`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
