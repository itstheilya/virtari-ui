---
name: virtari-native-switch
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-switch in a React Native or Expo app. An on or off setting that takes effect at once, tapped or dragged."
---

# @virtari-packages/native-switch

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-switch`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-switch`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-switch`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use checked and onCheckedChange, or defaultChecked. The callback receives a boolean.
- The knob follows the finger, grows while held and gives a little past the end. On release it goes where its position and speed carry it. Taps always work; dragEnabled={false} turns only dragging off.
- A controlled switch may refuse a change: keep checked as it was and the knob glides back.
- Give it accessibilityLabel, or put it in a Field, which also supplies the hint, disabled, readOnly and invalid. Keep the label the same in both states.
- Sizes are sm, md and lg. On touch density they are 50x24, 58x28 and 66x32 points, a little larger than on the web, with a finger-sized hit area.
- The track is a plain color in every surface mode, and the knob a white pill 1.4 times as wide as it is tall. With liquidGlass and crystalGlass the held knob becomes a drop of clear glass, 1.6 times as large, that shows the whole track in it with the page around, and settles back into the white knob when let go. A knob crossing by itself is one too. Reduced motion keeps the plain knob.

## Known limits and mistakes to avoid

- It renders no label. Lay out the setting name beside it.
- Do not use it for something that needs a Save button. That is a checkbox.
- There are no on and off glyphs in the track. The knob's side carries the state.

Related package IDs: `native-checkbox`, `native-toggle`, `native-slider`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
