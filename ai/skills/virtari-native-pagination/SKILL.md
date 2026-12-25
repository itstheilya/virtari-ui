---
name: virtari-native-pagination
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-pagination in a React Native or Expo app. Page controls for a list or table: previous and next, page numbers with a highlight that can be dragged, a range, and rows per page."
---

# @virtari-packages/native-pagination

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-pagination`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-pagination`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-pagination`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pagination.Default is the whole control: give it page (from 0), pageSize, total and onPageChange. Add onPageSizeChange to show rows per page. hidePageSize, hidePageNumbers and hideInfo drop parts.
- Compose it yourself with Pagination.Root and Prev, Pages, Next, Info and PageSize inside any layout.
- The highlight springs to the current page and can be picked up and dropped on another number. Turn that off with draggable={false} on Pagination.Pages.
- Prev and Next are chevrons that mirror in right-to-left. Give them children for buttons with words.
- Rows per page is a segmented control of pageSizeOptions, because a few sizes are better seen at once on a phone than opened from a menu. Reset page to 0 when the size changes.
- Pass labels to translate every built-in word: navigation, previous, next, page(number), rowsPerPage and range({ start, end, total }).
- siblingCount is how many numbers show in the middle window. Left out, it is 3 on a phone and 5 or 7 where the control's own width has room for full-size cells, so it also fits a narrow column on a tablet. The window keeps its size at both ends.
- With liquidGlass or crystalGlass the current page is filled with the primary color, and the highlight lifts into a drop of clear glass while held, dragged or on its way, and resting a finger on another number draws it over.

## Known limits and mistakes to avoid

- page is 0-based, the numbers shown are 1-based.
- At the first and last page Prev and Next stay focusable, are announced as disabled and do nothing.
- Page numbers follow the reading direction, so page 1 is on the right in right-to-left. The web package keeps them left-to-right.
- Numbers do not glide when the window shifts, as they do on the web. Only the highlight travels.
- The default size is sm, 40 points high, as on the web. Page numbers narrow down to 28 points wide to fit, so prefer md or lg where there is room.

Related package IDs: `native-table`, `native-data-table`, `native-segmented-control`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
