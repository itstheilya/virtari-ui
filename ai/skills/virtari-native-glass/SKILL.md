---
name: virtari-native-glass
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-glass in a React Native or Expo app. The glass material for VirtariProvider, drawn by the system on iOS 26 and by a blur elsewhere."
---

# @virtari-packages/native-glass

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-glass`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-glass`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass it once: <VirtariProvider glass={expoGlass} surfaceStyle="liquid-glass">. Surfaces and components use it by themselves.
- iOS 26 and later draw the system's Liquid Glass on bars and overlays, and a blur on cards. Earlier iOS and the web blur under a tint. Android draws a nearly opaque tint.
- hasSystemGlass tells whether the system draws real Liquid Glass.
- Install expo-blur and expo-glass-effect with npx expo install. Leave the package out if the app uses no glass mode.

## Known limits and mistakes to avoid

- Do not draw GlassView or BlurView yourself. Surface keeps the contrast floor and the reduced transparency setting.
- Android has no blur here, on purpose: it needs the content wrapped in a target view and costs frames.

Related package IDs: `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
