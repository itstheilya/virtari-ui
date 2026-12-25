---
name: virtari-native-icons
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-icons in a React Native or Expo app. Icon wrapper that takes any Tabler icon and follows the control it sits in."
---

# @virtari-packages/native-icons

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-icons`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-icons`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-icons`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Import each icon by itself: import IconCheck from "@tabler/icons-react-native/IconCheck", then <Icon icon={IconCheck} />.
- Inside a Virtari control, leave out size and color. The icon follows the control's label.
- Sizes are xs 12, sm 16, md 20, lg 24 and xl 32. Colors are default, muted, subtle, disabled and the intents.
- Give label when the icon carries meaning by itself. Without it, it is hidden from screen readers.
- Give directional to arrows and chevrons that point along the reading direction. They mirror in right-to-left.
- The icons are Tabler Icons by Paweł Kuna (MIT). Credit them as such, never as icons drawn by Virtari, and keep THIRD_PARTY_NOTICES.md in an app that ships them.
- Your own SVG component works when it takes size, color and strokeWidth.

## Known limits and mistakes to avoid

- Do not import from the package index. It loads thousands of icons.
- An icon without a pressable around it is not a button. Use Button with accessibilityLabel.

Related package IDs: `native-button`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
