---
name: virtari-native-empty-state
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-empty-state in a React Native or Expo app. What to show when there is nothing: a picture, a reason and a next step."
---

# @virtari-packages/native-empty-state

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-empty-state`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-empty-state`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-empty-state`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose EmptyStateIcon, EmptyStateTitle, EmptyStateDescription and EmptyStateActions. Say why it is empty and offer one main action.
- The icon takes its size and color from the empty state.
- orientation="horizontal" puts the icon beside the words, for a band inside a page.
- EmptyStateTitle is a level 3 heading. Set level to fit the screen.
- The parts follow one another in once, when it appears. Reduced motion shows them at once.
- It is at most 320, 448 or 576 points wide by size and centres itself, so it reads the same on a phone and in the middle of a tablet. Set maxWidth in style to change that.

## Known limits and mistakes to avoid

- The icon is hidden from screen readers.
- The parts must be direct children, or inside a fragment, for the spacing and the horizontal layout.
- It is not announced. When a search turns up nothing, set accessibilityLiveRegion for Android and announce it on iOS.

Related package IDs: `native-button`, `native-icons`, `native-card`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
