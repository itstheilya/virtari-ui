---
name: virtari-native-chip
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-chip in a React Native or Expo app. Compact label for a person, filter or selection, with icon, label and remove parts."
---

# @virtari-packages/native-chip

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-chip`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-chip`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-chip`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose ChipIcon, ChipLabel and ChipRemove inside Chip. A chip with only words can take a plain string.
- variant is the meaning (default, primary, success, warning, danger, info) and appearance is the fill (soft, solid, outline). The default is default, soft, md.
- Give it onPress to make the whole chip a button. For a filter, also pass accessibilityState={{ selected }}, and show a check so the state is not color alone.
- ChipRemove is named "Remove" and the chip's words. Pass accessibilityLabel in the app's language. In a pressable chip, screen readers find removal in the chip's actions, and Delete or Backspace works on web.
- For lists that change, set motion="enter", then motion="exit", and unmount the chip in onMotionEnd. It is called with reduced motion too.
- Sizes are 32, 36 and 44 points, one step below buttons, so a chip fits inside a field. The hit area is 44 points where the parent does not clip it.
- A picture in ChipIcon needs width and height of "100%".
- A chip has a minimum height, not a fixed one, so it grows with the reader's text size. Its label stays on one line and is cut with an ellipsis when the chip has no more room.

## Known limits and mistakes to avoid

- Chip does not keep selection or remove itself. Change your own state in onPress.
- variant means intent here, while on Badge it means appearance.
- ChipIcon is hidden from screen readers, so put the meaning in the label.
- The other chips do not slide into the gap of a removed one by themselves.
- It stretches in a column like any React Native view. Put it in a row, or give it alignSelf: "flex-start", to hug its words.

Related package IDs: `native-badge`, `native-avatar`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
