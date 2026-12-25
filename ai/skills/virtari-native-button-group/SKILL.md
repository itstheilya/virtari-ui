---
name: virtari-native-button-group
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-button-group in a React Native or Expo app. Related buttons in a row or column, separate or joined into one bar."
---

# @virtari-packages/native-button-group

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-button-group`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-button-group`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-button-group`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- color, variant, size and disabled are defaults for the buttons inside. A button's own props win, including disabled={false}.
- attached joins them: inner corners are square, outlines share one line, and filled buttons are parted by a hairline. The bar gives under a finger as one body.
- Without attached a row wraps when it runs out of room. fullWidth fills the width with equal shares; use it for a pair of answers at the bottom of a screen.
- Name the group with accessibilityLabel when the buttons alone do not say what they act on.
- fullWidth stacks the buttons in a column when their labels would not fit side by side in equal shares, and goes back to a row when they do. The fit is judged from the length of the labels, their size and the reader's text size, by the group's own width.
- An attached row that hugs its buttons becomes a joined column when the buttons drawn are wider than the room it was given. It is tried as a row again when the window changes size or the text size changes.
- On a tablet a fullWidth group fills its container like every other control. Put the screen's content in a Container or a column of limited width instead of capping the group.
- An attached group is one body: it gives or, in liquid glass, swells under a press on any button, follows a held finger a little way and swings back. The buttons still light where they were touched.

## Known limits and mistakes to avoid

- With attached or fullWidth the group passes style and press handlers to its direct children, so they must be Button or accept the same props. Fragments are fine.
- It has no selected value. Use SegmentedRadio for a choice.
- The fit of a fullWidth group is an estimate of the label width, not a measurement. A label a little longer than estimated wraps to two lines inside its button instead of stacking.
- An attached row draws once as a row before it turns into a column, and it goes back to a row only when the window or the text size changes, not when a parent alone grows.
- Buttons with custom children that are not text count as icon buttons when the fit is judged.

Related package IDs: `native-button`, `native-radio-group`, `native-toggle`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
