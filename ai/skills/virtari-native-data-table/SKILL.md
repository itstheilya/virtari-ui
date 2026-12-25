---
name: virtari-native-data-table
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-data-table in a React Native or Expo app. Data table with sorting, search, filters, selection, paging, endless loading, resizing, cell editing, swipe actions, cards, a compact list, and rows and columns that can be dragged."
---

# @virtari-packages/native-data-table

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-data-table`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-data-table`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-data-table`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it when people sort, search, filter, page, select, edit, reorder or switch the view of records, or when there can be more than about 50. Use native-table for a few fixed rows that are only read.
- Give DataTable.Root columns, data and getRowId, or a table from useDataTable. Without children it draws the view for viewMode. Add DataTable.Toolbar, SearchField, Filters.Select, ColumnVisibility, SortMenu, Views, Pagination and BulkActions as you need them.
- The state engine is part of the package and follows the TanStack names used on the web: columns with accessorKey, accessorFn, header, cell and footer, and controlled, default and on…Change props for each state. Keep columns and data references stable.
- Always pass getRowId when rows can be sorted, paged, deleted or reloaded. Selection is stored by that id.
- Pagination shows ten rows by default. With virtualization all rows are listed, unless pagination or defaultPagination is given. A virtualized view is 480 points high unless style gives it a height or flex: 1.
- For endless data set hasMore, loadingMore and onEndReached, with virtualization. onEndReached runs once for each new last row, a rejected promise allows another try, and a Load more button is always there too.
- Prefer viewMode="auto", which draws a card per row while the table's own width is under 480 points (narrowWidth on DataTable.Views), so it also turns to cards in a narrow column or split view on a tablet and back to a table after a rotation. "cards" always draws cards, side by side where there is room. "list" draws compact items on one surface, for long lists on a phone. DataTable.ViewModeToggle switches between them. Sorting, filters, selection and the page are kept. Cards and lists have no headings, so add DataTable.SortMenu.
- The first data column is the title of a card or item. Set card on a column to title, subtitle, badge, field, corner or hidden to say where it goes.
- For rows that can be dragged give onRowReorder and store move.data, and put rowDragColumn() first in columns. Dragging starts from the grip only, so scrolling stays free. Pressing the grip opens the same moves as a menu, and screen readers offer them as actions. A selected row takes the selection with it.
- columnReorder lets a heading be held and dragged to move its column; the order is kept in columnOrder. Held without moving it opens a menu with the moves and with sorting by a second column. Set enableReordering: false on a column that must stay.
- When the table is wider than its columns the spare room is shared among data columns without a set width. When it is narrower it scrolls sideways; pin the naming column with columnPinning={{ start: [id] }} so rows stay readable.
- swipeActions returns start and end actions for a row. Pulling only uncovers them. Holding the row opens the same actions as a menu, and screen readers offer them on the cell that names the row.
- For editing, use EditableCell as the column's cell, set interactive: true and save in onCellEdit. Reject the promise to keep the editor open with an error.
- Use selectColumn() for checkboxes. getRowLabel names a row for screen readers.
- Tap a heading to sort, hold it to sort by a second column (with columnReorder, from the menu that holding opens). Drag its edge to resize. With many columns use columnResizeMode="onEnd".
- With mode="server" pass the current page and rowCount and fetch in onDataRequest, which runs once at the start and 150 ms after a change. Drop stale answers yourself.
- Pass labels to translate every built-in word.

## Known limits and mistakes to avoid

- A table that scrolls sideways has no swipe, because both are the same movement. Holding the row still works.
- columnPinning takes start and end, not left and right.
- onCellEdit does not change your data. Update it yourself.
- A cell with its own controls needs interactive: true, or it may be read as the plain name of its row.
- A row is drawn again only when its data, selection or columns change. A cell renderer that reads other state must get it through columns or context.
- DataTable.Table draws its own header and rows. There are no Header, Body, Row or Cell parts to compose: use column definitions.
- There is no board view, grouping, row expanding, row pinning, filter drawer or stored preferences.
- A dragged row lands among the rows on the screen; the list does not scroll by itself while a finger holds a row. For a far place use Move to top or Move to bottom in the grip's menu.
- Rows cannot be dragged while the table is sorted. The grip is switched off then.
- viewMode="list" used to draw cards. That view is now called cards.

Related package IDs: `native-table`, `native-button`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
