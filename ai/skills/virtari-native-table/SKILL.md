---
name: virtari-native-table
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-table in a React Native or Expo app. Table parts for small, hand-written tables, with measured columns, sideways scrolling, pinned columns, density, striping and selected rows."
---

# @virtari-packages/native-table

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-table`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-table`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-table`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose TableCaption, TableHeader, TableBody, TableFooter, TableRow, TableHead and TableCell inside Table. variant, rows, size and density are independent, with the web's names and defaults.
- Columns line up by measuring the widest cell. Set width on a TableHead for an exact column, or layout="fixed" for equal shares. A wide table scrolls sideways by itself.
- Put sticky="start" or "end" on the TableHead only. Body cells of that column follow, and several pinned columns on one edge stack.
- On a tablet with a pointer, rows with onPress and sortable heads show a hover tint. density="comfortable" gives rows 56 points and wider padding there; do not use compact for touch.
- For a header that stays while the body scrolls, set stickyHeader and give the table a height or maxHeight in style.
- sortable on a TableHead makes its label a button. Sort the rows yourself in onSort and pass sortDirection.
- onPress on a TableRow makes the row one button for touch and for screen readers. A plain text cell is otherwise read together with its column name.
- Name the table with TableCaption or accessibilityLabel. Translate selectedLabel, sortLabels and loadingLabel.

## Known limits and mistakes to avoid

- Do not give a row onPress when its cells hold buttons or checkboxes: on a phone the row becomes a single element and hides them from screen readers. Use DataTable for that.
- Every row is drawn. For more than about 50 rows use native-data-table with virtualization.
- Measured columns grow with their content. Columns that were stretched to fill the table are measured afresh when it gets narrower, as after a rotation or a split, and all of them when size, density or the system text size changes.
- plain and ghost tables with a pinned column paint it in the canvas color. On another background, set backgroundColor in the table's style.
- sticky, colSpan and column places are read from the children of a row, so a custom cell that spans columns must take a colSpan prop itself.

Related package IDs: `native-data-table`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
