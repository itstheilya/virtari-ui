---
name: virtari-native-wave
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-wave in a React Native or Expo app. Sends one wave of color across the app or a box, for a change of theme, a box whose content changes or a confirmation, drawn with Skia. The new content comes in behind the wave, and the wave bends what it passes."
---

# @virtari-packages/native-wave

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-wave`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-wave`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-wave`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Put <Wave> around the whole app, outside VirtariProvider, once. Put another <Wave radius={theme.radius.card}> around a box that gets waves of its own.
- Theme: const wave = useThemeWave(); <ThemeSwitch transition={wave} checked={dark} onCheckedChange={setDark} />. The switch turns first, then the wave crosses the whole app. from="origin" sends the front from the switch.
- A box that changes: const box = useRef<WaveRef>(null), play = useWave(box); play({ origin: buttonRef, update: () => setPaid(true) }). Without a ref useWave takes the nearest Wave around the component.
- A confirmation: play({ origin: buttonRef }) without update. Only the light passes.
- from is origin, a front from one place that takes the shape of the box (default), or top, bottom, start or end, a broad band from that side. start and end follow the reading direction. palette is brand by default and takes a palette of the shaders or one to four theme colors.
- Use it for a rare moment that means something: the theme, a payment, an order that was sent. Say the result in words as well, in the content or a toast.
- It needs react-native-skia, react-native-reanimated and react-native-worklets, like native-shaders.

## Known limits and mistakes to avoid

- Not for navigation, tabs, menus, lists that refresh or anything that happens often, and not for an error or a destructive action.
- update must change the content synchronously. Load the data first.
- The old content is a still picture for a moment, so a video stands still until the wave has passed it. Content in a native modal window is not in the picture.
- With reduced motion, with high contrast in the theme, without a Wave around it and in a browser the content changes in one step. In a browser use react-wave.

Related package IDs: `native-theme-switch`, `native-shaders`, `native-theme-transition`, `native-toast`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
