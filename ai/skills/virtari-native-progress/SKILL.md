---
name: virtari-native-progress
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-progress in a React Native or Expo app. How much is done, as a bar or a ring, or that work goes on when the amount is unknown."
---

# @virtari-packages/native-progress

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-progress`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-progress`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-progress`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass value, and max when it is not 100. Leave value out while the amount is unknown.
- shape="linear" fills in reading direction. shape="circular" fills clockwise from the top in every language. The web has no circular shape yet.
- Always say what is progressing with accessibilityLabel. It warns in development without one.
- showLabel puts the value after a bar, or inside a ring from md up. getValueLabel changes the words, shown and read, such as "12 of 20 GB". Use it for other digits too.
- size is the thickness of a bar (4, 6, 8, 12, 16) and the width of a ring (24, 32, 56, 80, 120).
- color takes an intent, contrast, or any color string. Values move without overshoot.
- animated="pulse" or "glow" shows that work goes on while the value stands still. It stops when done.
- Reaching the end is announced once on iOS and Android, as the accessibilityLabel and the value. Steps on the way are not, because they would never stop talking; a reader hears the current value when it reaches the bar.

## Known limits and mistakes to avoid

- striped only shows on a bar. A ring stays solid.
- With reduced motion an unknown amount is a full bar or ring that breathes.
- The number inside a ring grows only a little with the text size, because the ring does not. The full value is in accessibilityValue, and showLabel on a bar grows freely.

Related package IDs: `native-spinner`, `native-skeleton`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
