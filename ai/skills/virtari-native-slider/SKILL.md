---
name: virtari-native-slider
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-slider in a React Native or Expo app. Picks a number or a range by dragging, with marks, a value bubble and a vertical layout."
---

# @virtari-packages/native-slider

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-slider`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-slider`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-slider`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- value and defaultValue are arrays: one number for one thumb, two for a range. Without either, there is one thumb at min.
- onValueChange runs for every step while dragging. onValueCommit runs once on release, tap, key or screen-reader step, and only when the value changed. Save or fetch there.
- The thumb follows the finger one to one between steps and settles on the nearest step when let go. A tap on the track moves the nearest thumb. A drag that starts across the slider scrolls the page instead.
- Always give accessibilityLabel, or use a Field. A range speaks it with thumbLabels, which default to the English Minimum and Maximum: translate them.
- getValueText turns the value into words with its unit, for the screen reader and for showValue. showValue shows a bubble over a held or keyboard-focused thumb and may be a function.
- marks is true for a dot on every step, or a list of values and { value, label }. End labels stay inside the slider.
- orientation="vertical" is 200 points long unless style gives a height, and grows upward. inverted swaps the ends of either orientation. Right-to-left is mirrored by itself.
- Swipe up and down with VoiceOver or TalkBack moves it by accessibilityStep, which defaults to step. Raise it for long ranges.
- With liquidGlass the held thumb becomes a drop of clear glass, long along the track, that shows the track through it and stretches with its speed. A thumb moved by key is not one.

## Known limits and mistakes to avoid

- Do not pass a plain number as value.
- Thumbs cannot pass each other. minStepsBetweenThumbs keeps them apart, by default one step.
- marks={true} draws nothing above 50 steps. Pass the values worth marking.
- The bubble needs about 40 points of room above the slider and covers what is there. A vertical slider's bubble is at most 76 points wide.
- A vertical slider in a vertically scrolling page takes the drags that begin on it.
- The lens comes from native-primitives, which the slider now depends on.

Related package IDs: `native-switch`, `native-text`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
