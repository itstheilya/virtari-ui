---
name: virtari-native-segmented-control
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-segmented-control in a React Native or Expo app. One choice out of two to five, all visible, on a track whose tile can be dragged."
---

# @virtari-packages/native-segmented-control

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-segmented-control`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-segmented-control`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-segmented-control`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- SegmentedControl owns value, defaultValue and onValueChange. Each SegmentedControlItem has a string value and its label as children; icon puts a glyph before the label.
- It is a radio group to assistive technology. Name it with accessibilityLabel, or put it in a Field, whose label, description, disabled and read-only state it picks up.
- The tile springs to the selected segment and can be picked up and dragged to another. Set draggable={false} inside something that itself pans sideways.
- size is sm, md or lg and is the height of the whole control: md is 44 points. fullWidth fills the row with equal segments, up to 640 points so it stays one control on a tablet; a width, maxWidth or flex in style lifts that limit. orientation="vertical" stacks them.
- disabled dims the whole control. disabled on one item dims only it, and a drag skips it. readOnly shows the selection and refuses to change it.

## Known limits and mistakes to avoid

- SegmentedControlItem must be a direct child of SegmentedControl, because the tile is placed from the measured box of each segment.
- It looks and moves exactly like Tabs with variant="segmented", because it is built on that list. Use Tabs when the choice swaps a panel.
- Without fullWidth, segments that do not fit scroll sideways. Keep to five short labels, or use a select.
- There is no arrow-key movement between segments. With a keyboard every segment is its own stop.

Related package IDs: `native-tabs`, `native-radio-group`, `native-toggle`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
