---
name: virtari-native-header
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-header in a React Native or Expo app. App bar with rows for actions, titles and filters, a large title that collapses on scroll, and rows that hide or stay."
---

# @virtari-packages/native-header

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-header`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-header`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-header`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Place HeaderMain with HeaderStart, HeaderCenter and HeaderEnd in a Header. Add center to keep the title in the middle however wide the ends are.
- Without scroll the header is an ordinary block above the content.
- To react to scrolling, call useHeaderScroll(), spread scrollProps on an Animated.ScrollView or Animated.FlatList, pass the result as scroll, and render the Header after the scroller. It then floats above it, which glass needs.
- With scroll, each row has a sticky mode: none scrolls away, always stays, smart returns on the way up, collapse folds past collapseAt.
- For the iOS pattern use HeaderMain sticky="always" with a HeaderTitle, and a HeaderLargeTitle with the same words. The small title fades in when the large one has left.
- transparent="at-top" keeps the header clear until the page moves under it.
- It pads the status bar by itself, and the sides when a notch or camera is there in landscape. Set safeArea={false} inside a safe area view.
- In a window under 480 points high, such as a phone on its side, a row without height is 48 points instead of 56. A height you set is kept.
- Rows are centred and at most 1280 points wide (width="xl"), so on a tablet the bar lines up with a Section of the same width. Set width or contained={false} to change it.

## Known limits and mistakes to avoid

- sticky defaults to none, as on the web, so with scroll a bar that should stay needs sticky="always".
- useHeaderScroll needs an animated scroller from Reanimated. The plain ScrollView does not accept its onScroll.
- scrollProps sets contentContainerStyle. If you have your own, add paddingTop: scroll.height to it. For pull to refresh, set progressViewOffset to scroll.height.
- The parent must fill the screen, because the floating header is positioned in it.
- Rows are clear and the Header paints the surface. background on a row paints over it.
- With transparent="at-top" on liquid glass, use default text and icons in the bar. Muted ink is not raised to full contrast there.
- Focus does not bring back a hidden row, but nothing in it can be focused or read.

Related package IDs: `native-sidebar`, `native-nav`, `native-button`, `native-bottom-nav`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
