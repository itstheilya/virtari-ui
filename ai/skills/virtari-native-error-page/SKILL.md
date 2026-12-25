---
name: virtari-native-error-page
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-error-page in a React Native or Expo app. A full-height, centered screen for a crash, a missing page, no access, no connection or maintenance, and the error boundary that shows it."
---

# @virtari-packages/native-error-page

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-error-page`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-error-page`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-error-page`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use ErrorPage when an error or a missing thing takes the place of a whole screen or a whole region. A failed part of a screen that still works is an Alert, and a list with nothing in it is an EmptyState.
- fill="screen" (the default) takes the whole window: it scrolls when the text is large, and it adds the safe area itself. Render it in place of the screen, not inside a ScrollView or a SafeAreaView.
- fill="region" fills what its parent has left, at least 384 points, and leaves headers and tabs in place. Its parent needs flex: 1, or a ScrollView with flexGrow: 1 on contentContainerStyle.
- The order is ErrorPageMedia, ErrorPageCode, ErrorPageTitle, ErrorPageDescription, ErrorPageActions. The message is in the exact middle. Do not add padding, margins or a Center around it.
- ErrorPageArt draws the kinds crash, not-found, forbidden, offline and maintenance in the theme's colors, and mirrors in right-to-left. Its parts move into place once, and stand still with reduced motion.
- Say what happened, whether anything was lost, and what to do. Give one solid Button size="lg" and at most one ghost one. On a phone they stand one above the other.
- Put ErrorPageDetails with a CodeBlock in footer. It stays closed at the bottom and does not move the message while there is room.
- Wrap the app in one ErrorBoundary with a screen, and each navigator screen in one with a region. fallback gets { error, reset }, onError is the place to report, and resetKeys={[route]} clears the error when the person moves on.
- Set focusOnMount when the page replaces something a person was using. The screen reader then moves to the title.

## Known limits and mistakes to avoid

- ErrorBoundary catches errors thrown while rendering. Errors in handlers, timers and promises do not reach it: catch them and set state.
- The outermost ErrorBoundary must be inside VirtariProvider, because ErrorPage reads the theme and the safe area. An error in the provider itself is not covered.
- ErrorPageTitle is a level 1 heading. Set level={2} in a region under a screen title.
- The picture is hidden from screen readers, so the title has to say what happened.
- Never show a stack trace, an address or a token of the person in the visible message. In production leave technical details out, or show only a reference number.

Related package IDs: `native-button`, `native-empty-state`, `native-alert`, `native-code`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
