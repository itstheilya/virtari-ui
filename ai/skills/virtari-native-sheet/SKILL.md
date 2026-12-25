---
name: virtari-native-sheet
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-sheet in a React Native or Expo app. The panel for a choice: a bottom sheet on a phone, a popover at its trigger on a tablet and a centred panel in a low window."
---

# @virtari-packages/native-sheet

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-sheet`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-sheet`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use Select, Combobox, DatePicker or LanguagePicker where one fits. Use Sheet to build a picker that Virtari does not have. For free content that rises from an edge use Drawer.
- Sheet is the panel for a choice. In a compact window it is a bottom sheet that can be pulled down by its top, or by its list once that is at its start. In a medium or expanded window it opens as a popover at triggerRef, and as a centred panel when there is no trigger, when the window is short, or when there is too little room beside the trigger. Its content stays mounted through those changes, so typed text, scroll and selection survive a turn of the device.
- In a Sheet, give a list the props of useSheetScroll so a pull at its start moves the sheet. scroll wraps plain content in a scroll area, footer keeps actions in reach above the keyboard and replaces the close button, doneLabel turns the cross into a Done button, tall keeps one height while results change, width sets the popover and panel width, and presentation="sheet" keeps the bottom sheet in a wide window. useSheetMode tells content which of the three it is in.

## Known limits and mistakes to avoid

- It is a separate install from native-primitives, so an app without pickers does not carry it.
- Without a visible title it needs accessibilityLabel.

Related package IDs: `native-primitives`, `native-select`, `native-drawer`, `native-popover`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
