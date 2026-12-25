---
name: virtari-native-core
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-core in a React Native or Expo app. Provider, theme hooks, Surface, text plumbing, field context and the portal every overlay uses."
---

# @virtari-packages/native-core

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-core`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-core`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Put one VirtariProvider at the root of the app. It includes GestureHandlerRootView and SafeAreaProvider, so do not add them again.
- Read the theme with useTheme(). Share styles with createStyles((t) => ({ ... })). Change the theme for a region with ThemeScope.
- Draw panels, bars and floating layers with Surface and its role. It follows the surface mode, glass included.
- useReducedMotion() and useDirection() give the resolved settings. Pass the first to springTo and use the second for transforms and gestures.
- To build a control, pass children through controlText(), publish ink and sizes with ContentStyleContext, and read the surrounding field with useFieldControl().
- Portal draws above the page and keeps theme and direction. Overlay from native-primitives is usually what you want.
- glassSelection(theme) holds the look of a selection on a track or a bar of glass, and useGlassMode() says whether the mode draws controls as glass, so a selection that stands alone is filled with the primary color.

## Known limits and mistakes to avoid

- A Portal keeps no context except theme, direction and host. A component must provide its own context again inside.
- A native modal route is another window. Put a PortalHost inside it.
- surfaceStyle takes a mode object. Tonal is built in; bordered, elevated, glass, liquidGlass and crystalGlass each come from their native-surface package. Left out, the app is tonal.
- Hooks outside a provider return the default light theme instead of failing. Overlays do fail, with a message.

Related package IDs: `native-tokens`, `native-surface-glass`, `native-surface-liquid-glass`, `native-surface-crystal-glass`, `native-primitives`, `native-text`, `native-color-engine`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
