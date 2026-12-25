---
name: virtari-native-color-ring
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-color-ring in a React Native or Expo app. Picks a hue by turning a liquid bead around a ring, with the same motion as on the web."
---

# @virtari-packages/native-color-ring

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-color-ring`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-color-ring`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-color-ring`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- value and defaultValue are one hue in whole degrees, 0 to 359. hueColor(hue) gives the sRGB hex of the color it stands for. Every such color has the same lightness and carries white text at 4.5:1.
- onValueChange runs for every degree while it is turned. onValueCommit runs once, on release, key or screen-reader step. Save or fetch there. After a throw both already hold the hue where the bead will rest; onTurnEnd runs when it is there.
- To recolor something while the bead moves, pass a shared value as turn and read it in useAnimatedStyle. hueColor is a worklet, so it can be used there. Nothing renders on the way.
- A finger takes the bead from where it is, also while it glides. A finger anywhere else on the ring calls the bead over. A quick drag throws it, at most 150 degrees.
- A touch that begins on the middle belongs to the page, so a scrolling screen still scrolls there. The rest of the ring takes the touch at once.
- marks draws dots on hues worth stopping at. A bead let go within 7 degrees of one rests on it. Keys and screen readers still reach every degree.
- size is sm (192), md (256), lg (340) or full, and never wider than the parent. Use md or larger where people turn it by thumb.
- label is written under the degree and names the ring. formatValue writes the degree in the app's digits, on screen and for the screen reader. children take the place of both, and a function gets the hue as it turns.

## Known limits and mistakes to avoid

- It picks a hue only. For lightness, saturation, alpha or gradients use ColorPicker.
- A new value turns the ring the short way round and does not call onValueChange, but onTurnEnd still runs.
- Hue runs clockwise from the top in right-to-left too.
- With reduced motion the bead is where the finger is at once and cannot be thrown.
- A screen reader moves it by accessibilityStep, 10 degrees by default.

Related package IDs: `native-color-picker`, `native-slider`, `native-color-engine`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
