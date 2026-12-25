---
name: virtari-native-text
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-text in a React Native or Expo app. Text and Heading with the Virtari type scale, tones and direction-aware alignment."
---

# @virtari-packages/native-text

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-text`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-text`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-text`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- size is a string step from "1" to "9". Text defaults to "3", which is 16 points.
- tone picks readable ink: default, muted, subtle, the intents, or inherit to take the color of the surrounding control.
- Heading level sets the announced level and the size. Set size to change only the look. Do not skip levels.
- truncate keeps one line with an ellipsis. align takes start, center, end or justify and follows the direction.
- Phones start one step below the web, so a level 1 heading is 36 points.

## Known limits and mistakes to avoid

- Text in a row does not shrink by itself. Give it style={{ flexShrink: 1 }} or let the row wrap.
- Do not turn off font scaling.
- Heading drops its negative letter spacing in right-to-left, because it breaks joined letters.

Related package IDs: `native-core`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
