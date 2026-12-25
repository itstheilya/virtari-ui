---
name: virtari-shaders-core
description: "Use when building, reviewing, or troubleshooting @virtari-packages/shaders-core. Shader sources, palettes, strengths and cost limits shared by the web and React Native shader packs, without DOM or React."
---

# @virtari-packages/shaders-core

Use the existing package and its composition API. Verify the installed version against this snapshot (0.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `shaders-core`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Applications rarely import this package. Use react-shaders on the web, which re-exports everything here, and native-shaders in React Native.
- Read SHADER_PALETTES, SHADER_STRENGTH and each shader's params (default, min, max) to build a picker or to validate values; paramsOf clamps values into the four numbers a shader receives.
- createPalette gives a named palette for a ground, a brand hue and a theme; paletteFrom spreads one to four OKLab colors of your own. rgbToLab and hueOf convert the inputs.
- A new shader is one file in src/shaders with one named export equal to its name and one line in index.ts. Its source defines vec4 shade(vec2 uv, vec2 p, vec2 px, float t) in the part of GLSL that WebGL 1 and SkSL share, takes colors only from the uniforms, and has at most four params. docs/shaders.md is the contract.
- Run pnpm --filter @virtari-packages/shaders-core test, then node packages/react-shaders/scripts/check.mjs, which compiles every shader in Chromium and measures text contrast on quiet.

## Known limits and mistakes to avoid

- No preprocessor, derivatives, textures, variable array indexes or loops without constant bounds, and no helper named like a shared function: every helper starts with the name of the shader.
- Never write a color in a shader. Palettes keep lightness moving one way from the ground and neighbors within 75 degrees of hue; a literal color breaks both in one of the themes.
- toGlsl and toSksl throw on a name in uses that the shared library does not have.

Related package IDs: `react-shaders`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
