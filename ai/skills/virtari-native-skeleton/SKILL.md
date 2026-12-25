---
name: virtari-native-skeleton
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-skeleton in a React Native or Expo app. Placeholder shapes while content loads, and a crossfade to the real content."
---

# @virtari-packages/native-skeleton

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-skeleton`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-skeleton`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-skeleton`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Lay skeletons out like the content they stand for, so nothing moves when it arrives. width and height take points or percentages. The default is a full-width line of 16 points.
- circle needs only one of width and height.
- Wrap both states in SkeletonSwap with loading and placeholder. The placeholder dissolves over the content while the content fades in.
- SkeletonSwap marks its region as busy. The shapes themselves are hidden from screen readers.
- The pulse is opacity only. Reduced motion makes it slower and shallower.

## Known limits and mistakes to avoid

- Outside SkeletonSwap, set accessibilityState={{ busy: true }} on the region yourself.
- Nothing is announced when loading ends. Announce it yourself when the user is waiting for it.
- Going back to loading shows the placeholder at once and unmounts the content.

Related package IDs: `native-spinner`, `native-avatar`, `native-card`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
