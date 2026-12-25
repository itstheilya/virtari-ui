---
name: virtari-native-surface-glass
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-surface-glass in a React Native or Expo app. The glass surface mode for Virtari Native: surfaces separate by a blurred backdrop, drawn with expo-blur."
---

# @virtari-packages/native-surface-glass

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-surface-glass`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-surface-glass`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass the mode to the provider: <VirtariProvider surfaceStyle={glass}>. It brings its own material, so Surface and the components blur by themselves.
- Every fill is 82%, which keeps primary and secondary text at 4.5:1 over any backdrop. Fields stay tonal.
- iOS and the web blur the backdrop under the tint. Android draws a nearly opaque tint.
- Install expo-blur with npx expo install. BlurMaterial and seeThrough are exported for the liquid glass mode, which reuses them.

## Known limits and mistakes to avoid

- Do not draw BlurView yourself. Surface keeps the contrast floor, the reduced transparency setting and the rule that glass is never blurred inside glass.
- Android has no blur here, on purpose: it needs the content wrapped in a target view and costs frames.
- surfaceStyle takes the object, not the name. createTheme throws on a string.

Related package IDs: `native-core`, `native-surface-liquid-glass`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
