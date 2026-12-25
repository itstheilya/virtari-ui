---
name: virtari-native-badge
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-badge in a React Native or Expo app. Short status, count, dot or removable tag with separate intent and appearance."
---

# @virtari-packages/native-badge

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-badge`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-badge`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-badge`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- color is the meaning (primary, success, warning, danger, info, accent, neutral) and variant is the loudness (soft, solid, outline, soft-outline, subtle). The default is primary, soft, md.
- With onPress it becomes a button by itself. There is no asChild; the web needs that for semantics, native does not.
- dot replaces leftSection, and onRemove replaces rightSection. Icons take the badge's color and size.
- A label that is only a number rolls to its next value, up when it grows and down when it shrinks. Pass accessibilityLabel for the full meaning, such as "8 unread".
- The remove button is named "Remove" and the label. Pass removeLabel in the app's language. When the badge is also pressable, screen readers find removal in the badge's actions, and Delete or Backspace works on web.
- shape="square" takes the theme's small item radius, so it is not always square.
- A badge has a minimum height, not a fixed one, so it grows with the reader's text size.

## Known limits and mistakes to avoid

- dotOnly is hidden from screen readers unless it has accessibilityLabel. Put the status in words next to it.
- It stretches in a column like any React Native view. Put it in a row, or give it alignSelf: "flex-start", to hug its words.
- The deprecated web variants default, secondary and destructive do not exist here.

Related package IDs: `native-chip`, `native-button`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
