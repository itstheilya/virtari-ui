---
name: virtari-native-popover
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-popover in a React Native or Expo app. Small interactive panel that grows out of its trigger and stays on screen."
---

# @virtari-packages/native-popover

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-popover`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-popover`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-popover`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Popover, PopoverTrigger asChild and PopoverContent. PopoverClose closes it from inside. PopoverAnchor places it next to something other than the trigger.
- side is top, bottom, start or end, and align is start, center or end. Defaults are bottom and center, 4 points away. It flips when there is no room, and start or end becomes above or below when neither side fits, as is common on a phone.
- size is the widest it may grow: sm 256, md 320, lg 384, xl 512. Tall content scrolls. matchWidth makes it at least as wide as the trigger.
- contentStyle styles the inside. Use it for gap, or padding 0 for content that runs to the edge.
- Give content without a visible title an accessibilityLabel.
- A tap outside, back and Escape close it. While it is open screen readers stay inside. Set modal false only for suggestions under a field that keeps focus.

## Known limits and mistakes to avoid

- Close the popover before opening a Dialog or Drawer from it. Those are drawn on a lower layer.
- Use Tooltip for a short label, DropdownMenu for a list of actions, and a bottom Drawer for a form with more than a couple of fields.

Related package IDs: `native-tooltip`, `native-dropdown-menu`, `native-drawer`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
