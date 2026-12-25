---
name: virtari-native-shaders-core
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-shaders-core in a React Native or Expo app. Shader sources, palettes, grain and cost limits, the same as on the web."
---

# @virtari-packages/native-shaders-core

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-shaders-core`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-shaders-core`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Apps rarely import this package. native-shaders re-exports everything in it, the shaders included.
- A shader is one ShaderDefinition: its source, its kind (field or detail), its numbers and its best still frame. toSksl turns it into the source Skia compiles.
- A shader lists what it reacts to in input: pointer, trail, taps or scroll. toSksl declares only those uniforms, and Skia needs a value for each one it declares. input.ts holds the state and its springs as worklets: createInput, pressInput, moveInput, releaseInput, scrollInput and placeInput feed it, stepInput moves it on by one frame and says whether anything still moves, and inputUniforms returns the uniforms for a list of inputs. native-shaders runs them on the UI thread.
- createPalette makes a named palette on a ground color in OKLab, and paletteFrom spreads one to four colors of your own. SHADER_PALETTES lists the names.
- SHADER_LIMITS holds the frame rate, the faster one while a shader follows a finger or a scroll, the density of detail shaders and the pixel budget. densityFor lowers the density of a box that is larger than the budget.

## Known limits and mistakes to avoid

- The source is copied from packages/shaders-core of the web workspace. Change it there, or add a shader there, and run node scripts/build-shaders-core.mjs.
- A shader source must compile as WebGL 1 and as SkSL. docs/shaders.md at the repository root lists what that rules out, and the native-shaders tests compile every exported shader with Skia.

Related package IDs: `native-shaders`, `native-tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
