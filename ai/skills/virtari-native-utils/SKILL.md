---
name: virtari-native-utils
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-utils in a React Native or Expo app. Springs, fades and the small hooks every Virtari Native component is built with."
---

# @virtari-packages/native-utils

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-utils`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-utils`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- springTo(value, name, reduced) moves something on a Virtari spring. fadeTo(value, duration) changes opacity or a color. Both run on either thread.
- rubberBand(offset, limit) gives the resistance past the end of a drag.
- useControllableState handles value, defaultValue and onChange. onChange runs only when the value differs.
- useEvent gives a callback a stable identity. mergeRefs and composeHandlers join yours with a component's.
- Type refs with ViewRef, TextRef, TextInputRef and ScrollViewRef.
- springBy(value, omega, zeta) springs by a law that is not a token, such as following a finger with a weight that depends on size.

## Known limits and mistakes to avoid

- Do not put a spring on opacity or color.
- Never call the function from useEvent while rendering.
- withAlpha understands hex, rgb() and rgba() only.

Related package IDs: `native-primitives`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
