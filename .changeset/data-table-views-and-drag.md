---
"@virtari-packages/react-data-table": minor
---

DataTable draws the same columns as a table, cards, a list or a board. `DataTable.Cards`, `DataTable.List` and `DataTable.Board` need no renderer of their own: `meta.card` on a column says where it goes. The `auto` view turns to cards when the table gets narrow.

Rows, cards and columns can be dragged with a mouse, a finger or the keyboard. `DataTableDndProvider` takes `onRowReorder`, `rowDragColumn()` adds a grip, and cards on the board can change their lane. Every move is also in a menu. `columnMenu` adds sorting, moving, pinning, fitting and hiding to each heading.

Selecting a row draws that row again instead of every row, and changing a width draws no cells. Shift with a click selects the rows between. `labels` translates every built-in word. Search, filters, menus and badges inside the table are now the Virtari components.
