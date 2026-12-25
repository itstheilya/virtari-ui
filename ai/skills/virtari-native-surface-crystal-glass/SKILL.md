---
name: virtari-native-surface-crystal-glass
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-surface-crystal-glass in a React Native or Expo app. The crystal glass surface mode for Virtari Native: liquid glass that is light enough to scroll. Moving selections, bars and overlays are live glass, and controls, fields and cards hold still while the page moves."
---

# @virtari-packages/native-surface-crystal-glass

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-surface-crystal-glass`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-surface-crystal-glass`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass the mode to the provider: <VirtariProvider surfaceStyle={crystalGlass}>. It brings its material, its lens and glass controls. `theme.surfaceStyle` is "crystal-glass".
- It is a mode of its own beside Liquid glass, and the person chooses between them. It suits an app with long lists. Never swap one for the other because of the device.
- The drop of a held or travelling selection, bars and what opens over the page (menu, toast, dialog, sheet) are live: they are the material and the lens of native-surface-liquid-glass, which is installed with it. Shapes, inks, colors and motion are the same too.
- What scrolls with the page (buttons, fields, tracks, cards) holds still. On Android 13 and later it is the same lens over a picture that is kept while things move, taken again 120 ms after they rest and faded in over 120 ms. A press still lights it.
- On iOS, Android 12 and older, and the web nothing can hold a picture, so what scrolls is the tint at the contrast floor with a shine from the top and a lit rim (crystalRim). test/contrast.test.ts holds muted text on it to 4.5:1 with the shine counted.
- Android records only the live pieces while a page scrolls: one, the bar, in a list of cards with a button in each. Held glass is live while it comes into view, recorded again when things rest (or about once a second while something never rests), and only moved in between. Light glass is drawn once.
- A card casts its own low shadow on every system, because the system's glass does not draw it.
- What is selected looks as it does in liquid glass: a raised, nearly opaque fill on a track, the primary color on a part that stands alone.

## Known limits and mistakes to avoid

- Held glass shows the page as it was when it last rested. Over a fixed photo or gradient it is out of place while the page scrolls, and right again once it rests.
- The Android side lives in native-surface-liquid-glass. Rebuild the app after installing; before that, held glass is light glass.
- surfaceStyle takes the object, not the name. createTheme throws on a string.

Related package IDs: `native-core`, `native-surface-liquid-glass`, `native-surface-glass`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
