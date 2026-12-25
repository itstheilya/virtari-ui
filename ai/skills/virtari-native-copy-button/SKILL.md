---
name: virtari-native-copy-button
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-copy-button in a React Native or Expo app. Copies text to the clipboard and shows the result in place."
---

# @virtari-packages/native-copy-button

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-copy-button`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-copy-button`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-copy-button`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass text. Add label for words beside the icon; without one the button is named by copyLabel, so say what is copied, such as Copy link.
- The icon turns into a check for feedbackMs, 2000 by default, and copiedLabel replaces the label. The button keeps room for both, so it does not jump.
- A failed copy shows an alert icon and announces errorLabel. onCopied and onCopyError report the real outcome.
- The size prop is `size`, not copyButtonSize as on the web: 2xs, xs, sm (default), md and lg. The small drawing keeps a finger-sized hit area.
- Translate copyLabel, copiedLabel and errorLabel. The result is announced once and the button's name does not change.

## Known limits and mistakes to avoid

- It needs expo-clipboard in the app, which is native code: rebuild after installing.
- onPress runs before copying and preventDefault cancels it. It does not mean the copy worked.
- The announcement uses the phone's screen reader service. In a browser the result is only shown.

Related package IDs: `native-button`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
