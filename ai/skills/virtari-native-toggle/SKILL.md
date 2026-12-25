---
name: virtari-native-toggle
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-toggle in a React Native or Expo app. A button that stays pressed, such as Bold or Favorite."
---

# @virtari-packages/native-toggle

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-toggle`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-toggle`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-toggle`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use pressed and onPressedChange, or defaultPressed. The label must name the thing, not the state: Bold, not Turn bold on.
- variant is default or outline. Sizes run from 2xs to 2xl, and md is 44 points on touch.
- A lone icon makes it square and needs accessibilityLabel. Icons take the control's size and color.
- While on it has a tint and a solid edge in both variants, so the state does not rest on the tint alone.
- It is announced as a toggle button with a checked state on phones, and as a button with aria-pressed in a browser.
- In liquid glass a toggle is clear glass that swells under a press. On is filled with the primary color, with the label in onPrimary, also inside a card of glass.

## Known limits and mistakes to avoid

- For a setting use native-switch. For one choice of several use SegmentedRadio.
- Do not change the label or swap words between states: the pressed state is already spoken.
- In every mode on and off differ by color and fill, not by the words. Keep the same icon or label in both states, and never add a second fill of your own.

Related package IDs: `native-button`, `native-switch`, `native-radio-group`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
