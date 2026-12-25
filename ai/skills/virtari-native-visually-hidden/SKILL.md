---
name: virtari-native-visually-hidden
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-visually-hidden in a React Native or Expo app. Text that a screen reader speaks and nobody sees."
---

# @virtari-packages/native-visually-hidden

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-visually-hidden`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-visually-hidden`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-visually-hidden`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it for words that stand on their own beside a drawing, such as the sum behind a chart.
- To name a control, use accessibilityLabel on the control. It is simpler and VoiceOver gets one element, not two.
- It is drawn as one point of clipped text. Use asChild with one child when you need another element.

## Known limits and mistakes to avoid

- To announce a change, use AccessibilityInfo.announceForAccessibility or a toast. Hidden text that changes is only read when the reader reaches it.
- Do not put a control inside. A keyboard could focus something that cannot be seen.
- Inside a pressable, a reader joins all the text into one label, so hidden words there become part of the button's name.

Related package IDs: `native-icons`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
