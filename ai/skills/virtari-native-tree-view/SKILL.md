---
name: virtari-native-tree-view
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-tree-view in a React Native or Expo app. Nested rows that unfold in place, with optional single or multiple selection."
---

# @virtari-packages/native-tree-view

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-tree-view`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-tree-view`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-tree-view`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Nest TreeViewItem in TreeViewItem. Every id must be unique in the tree.
- With selectionMode single or multiple, the row selects and the arrow unfolds, so a folder can be selected while it stays closed. With none, the whole row unfolds.
- Control it with expandedIds and selectedIds, or start with defaultExpandedIds and defaultSelectedIds.
- Screen readers hear the level and state of a row and unfold it with an accessibility action. Translate labels (level, expand, collapse).
- On web the tree is one Tab stop with arrow keys, Home, End and typing to find a row.

## Known limits and mistakes to avoid

- All open rows are rendered. For thousands of rows, use a virtualized list.
- Selecting a parent does not select its children, and there is no half-selected state.
- Closed branches unmount, so state inside a label is lost.
- Every level moves in by 20 points. Beyond about five levels a phone has little room left for the label, which wraps to two lines.
- Phones have no tree role, so rows are announced as buttons with a level.
- Rows cannot be dragged to a new place.

Related package IDs: `native-accordion`, `native-nav`, `native-breadcrumb`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
