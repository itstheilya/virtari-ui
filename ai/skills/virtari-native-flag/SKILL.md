---
name: virtari-native-flag
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-flag in a React Native or Expo app. Country and region flags at one size and shape. They use the device's own flag emoji, so more than 250 flags add almost nothing to the app."
---

# @virtari-packages/native-flag

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-flag`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-flag`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-flag`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use <Flag code="de" /> with a lowercase ISO 3166-1 code, or gb-eng, gb-sct, gb-wls, es-ct, es-ga and es-pv. Check codes from outside with hasFlag.
- size is 2xs to 2xl or a width in points. The height follows at 4:3. rounded is a small corner by default, "full" for a circle, false for a hard corner.
- Flags are cut from the device's emoji to a flat 4:3 shape, so they line up with each other. The drawing itself differs slightly between iOS and Android versions.
- Iran is drawn as the Lion and Sun flag, as in the web package, and three Spanish regions that have no emoji are drawn too. These four add about 16 KB.
- To use exact artwork for some countries, call registerFlags({ jp: svgText }) once before the first render, with an SVG whose viewBox is 4:3. Only the flags you register are added to your app.
- Pass title when the flag says something the words around it do not. Without it the flag is hidden from screen readers.

## Known limits and mistakes to avoid

- There are no FlagDe components and no flagManifest. Metro puts every flag that an index exports into the app, which would be about 2 MB.
- The emoji is cropped a little at the sides, so an emblem at the edge of a flag can be cut. Register an SVG where that matters.
- Do not let a flag stand for a language or carry meaning alone.

Related package IDs: `native-language-picker`, `native-phone-input`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
