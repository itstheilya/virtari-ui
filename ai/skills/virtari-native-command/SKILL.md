---
name: virtari-native-command
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-command in a React Native or Expo app. Command palette with fuzzy search, groups and keywords, in a bottom sheet or on the page."
---

# @virtari-packages/native-command

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-command`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-command`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-command`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use CommandDialog with open and onOpenChange for a palette over the page. It is a bottom sheet in a compact window and a panel 512 wide in the middle of a medium or expanded one. It contains the root already, so put Command.Input and Command.List directly inside. The keyboard is up at once and each visit starts empty.
- Use Command.Root for a palette on the page. Limit its height with style.
- Put Command.Item in Command.Group with a heading. Items take leftSection, rightSection, keywords, disabled and onSelect. onSelect receives value, or the item's words when value is not set.
- While someone types, items are sorted by how well they match and groups by their best item. The keyboard's return key runs the tinted row, which is the best match.
- Close the dialog in onSelect yourself, because some commands lead to a next step in the same palette.
- For search on a server set shouldFilter={false}, control Command.Input with value and onValueChange, and render Command.Loading while fetching. The return key then does nothing by itself.
- Replace the score with filter(value, search, keywords), which returns 0 to hide and up to 1 for a perfect match.
- Translate title, cancelLabel, the placeholder and the words in Command.Empty.

## Known limits and mistakes to avoid

- There is no shortcut prop, useHotkey or formatCombo. React Native reports hardware keys only to the view that has focus, so an app-wide shortcut would not work. Open the palette from a visible button. Escape closes it while its field has focus.
- Every item is drawn. For thousands of results search on a server and render the first page.
- During a search the list draws the rows itself, so anything else between the items, such as a banner, does not move with them.
- Do not nest Command.Root in CommandDialog.

Related package IDs: `native-select`, `native-dropdown-menu`, `native-dialog`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
