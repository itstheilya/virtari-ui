---
name: virtari-native-textarea
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-textarea in a React Native or Expo app. Multi-line text field that grows with its text between minRows and maxRows."
---

# @virtari-packages/native-textarea

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-textarea`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-textarea`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-textarea`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- It grows from minRows (3) to maxRows (8) and then scrolls inside. maxRows={Infinity} never scrolls, autoGrow={false} keeps it at minRows.
- One row is as tall as an Input of the same size, so minRows={1} lines up with inputs in a row.
- TextareaField adds label, description, error and a counter (showCounter with maxLength). Its ref is the TextInput.
- Sizes, the 16 point text floor on touch, field wiring and the failed-check shake are the same as Input's.
- Inside a Form a textarea is a stop on the way: the field before it moves to it, and return adds a line instead of moving on or submitting.
- Rows are counted in the reader's text size on iOS and Android: with text enlarged twice, minRows 3 still shows three lines, and the frame is that much taller.
- Inside a ScrollView it scrolls its own text once it has reached maxRows, on iOS and on Android, where the input takes the drag while it can still scroll and hands it to the page at its ends.

## Known limits and mistakes to avoid

- There is no resize handle and no rows prop. Use minRows and maxRows.
- style lays out the frame. A fixed height on inputStyle turns growing off; change minRows instead.
- In a browser the height is measured after each change; on iOS and Android the platform grows the input itself.
- maxRows={Infinity} turns inner scrolling off, so the page must scroll. Use FormScrollView so the line being typed stays above the keyboard.
- Inner scrolling on Android was reasoned from React Native's text input, not seen: the web preview cannot show it.

Related package IDs: `native-input`, `native-fieldset`, `native-form`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
