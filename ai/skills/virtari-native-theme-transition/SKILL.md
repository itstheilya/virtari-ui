---
name: virtari-native-theme-transition
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-theme-transition in a React Native or Expo app. Changes the theme of the whole app behind a wave, dripping paint, a ripple, a circle or blinds, or through water that bends the screen, drawn with Skia."
---

# @virtari-packages/native-theme-transition

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-theme-transition`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-theme-transition`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Put ThemeTransition around the whole app, outside VirtariProvider, so its picture also holds dialogs and the background.
- Call useThemeTransition inside VirtariProvider. It returns a function that takes the update: start(() => setTheme("dark"), { effect: "wave" }). Options given to the hook are the defaults.
- Let the control show its new state first and start THEME_LEAD (240 ms, from native-theme-switch) later. ThemeSwitch does this by itself.
- wave, drip and blinds start at one side, set with from: top, bottom, start or end. ripple and circle grow from origin, a ref to a view or a point in the window. ThemeSwitch passes itself as the origin.
- water and droplet are a shader. The old theme is seen through a swell of water from one side, or a ring from origin, that bends it and splits its colors. The new theme behind the water is the live app and is not bent.
- crest is the ribbon of color ahead of wave, drip and ripple. It defaults to the primary color. Pass false to leave it out.
- Reduced motion, from the device or from motion="reduced" on the provider, changes the theme in one step. So does effect="none".
- It needs react-native-skia, react-native-reanimated and react-native-worklets. An app without Skia can use ThemeSwitch alone.

## Known limits and mistakes to avoid

- The app is a still picture for a moment, so a video or a running animation holds until the edge has passed it.
- Content the system draws in a window of its own, such as a native modal, is not in the picture.
- In a browser the theme changes in one step. There, use react-theme-switch.

Related package IDs: `native-theme-switch`, `native-core`, `native-wave`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
