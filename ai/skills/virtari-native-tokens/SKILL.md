---
name: virtari-native-tokens
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-tokens in a React Native or Expo app. The Virtari theme for React Native: color roles, spacing, sizes, radii, type, shadows, layers and spring laws, resolved from the web tokens."
---

# @virtari-packages/native-tokens

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-tokens`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-tokens`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Applications read it through useTheme() from native-core, which re-exports this package.
- createTheme(options) makes a theme outside React, for example for a navigation library. The same options return the same object.
- Names follow the web: --vds-color-text-muted is color.textMuted, --vds-space-2-5 is space[2.5], --vds-stack-gap is spacing.stackGap.
- size is the touch ramp by default. The compact density brings the web's pointer ramp.
- The tonal surface mode lives here. Every other mode is a SurfaceMode object from a native-surface package, passed as surfaceStyle. theme.surfaceStyle reports its name.

## Known limits and mistakes to avoid

- generated.ts is produced from the web tokens by scripts/build-tokens.mjs. Do not edit it.
- Values are fixed numbers. Changing a web token has no effect here until the file is built again.
- palette is for building tokens, not for application code.

Related package IDs: `native-core`, `native-color-engine`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
