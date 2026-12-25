---
name: virtari-native-color-engine
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-color-engine in a React Native or Expo app. OKLCH color scales, contrast checks and accent suggestions in plain JavaScript, and createBrand, which turns a brand color into theme overrides."
---

# @virtari-packages/native-color-engine

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-color-engine`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-color-engine`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- createBrand({ primary: "#7c3aed" }) returns { light, dark, "dark-oled" }. Pass it to VirtariProvider or ThemeScope as colors. The scheme then picks its own map.
- It sets every role that follows primary: solid with its hover and active tones, tints, text, links, borders, container, focus ring, selection, the first chart color and the ink on the solid.
- Pass accent, or accentStrategy to have one suggested, to move the accent roles too. Without either they keep Virtari's own accent.
- Text reaches 4.5:1 on the canvas and on the brand's tints. Ink reaches 4.5:1 on the solid, hover and active fills. Rings, icons and strong borders reach 3:1 on the canvas.
- generateColorScale, generateNeutralScale, suggestAccents, recommendNeutralPalette, chooseForeground, contrastRatio and generateVirtariTheme give the same results as the web package virtari-color-engine.
- Create a brand once, outside the component or in useMemo. For a live picker, rebuild it in onValueCommit.

## Known limits and mistakes to avoid

- The brand color is not used unchanged. Hue and chroma are kept and lightness follows the scale, as on the web, so a light yellow becomes a darker one.
- createBrand changes roles, not theme.palette. Neutral surfaces, fields and glass keep Virtari's gray.
- Colors must be 3 or 6 digit hex. Anything else throws.
- There is no CSS export. Use the web package for that.

Related package IDs: `native-color-picker`, `native-core`, `native-tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
