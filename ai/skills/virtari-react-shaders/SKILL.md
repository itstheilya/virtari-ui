---
name: virtari-react-shaders
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-shaders. Draw themed backgrounds and textures on the graphics chip for chosen places: a hero, a card header, an empty state, one marked card, and shaders that answer touch, drag, scroll or a control. One Shader component, 37 shaders, nine palettes, one shared WebGL context."
---

# @virtari-packages/react-shaders

Use the existing package and its composition API. Verify the installed version against this snapshot (0.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-shaders`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Import Shader and each shader by name (such as mesh, ripple or swipe) and import @virtari-packages/react-shaders/styles once. In a source-owned project, virtari add shaders installs the component with mesh only. Add each other shader you draw with virtari add shader-<name>, or a group with shaders-touch, shaders-scroll, shaders-controls, shaders-waves or shaders-backgrounds, and import it from <target>/lib/shaders-core/shaders/<name>.
- Wrap content with <Shader shader={mesh}> to give it a background, or put <Shader fill … /> as the first child of a positioned parent such as Card to lie behind its content.
- Pick by place: mesh is the default background, smoke the quietest one behind text, silk and aurora for heroes and bands, liquid, gel and film for a hero or one feature card, fluted, dots and contour as texture, halo around one highlighted card or prompt field, chrome, caustics, foam, pins and nebula for one special hero or card, filaments and dust as light texture. docs/shaders.md has the full tables.
- Use strength="quiet" under text: --vds-color-text and --vds-color-text-muted stay above 4.5:1 in every shader and named palette. soft and vivid are for places with no text on them.
- Let at most one shader move in view. Give the others motion="still" or motion="hover". Reduced motion, a software renderer, a fixed time and speed 0 draw one frame.
- palette takes brand, spark (brand with the accent as a highlight), neutral, ink, pearl (these turn with the brand hue), dusk, tide, ember, moss, or one to four CSS colors from faint to strong, which may be var(--vds-…) tokens. The picture follows data-theme, data-brand and the reading direction.
- Set --shader-ground in CSS when the shader sits on a surface other than the page canvas, or the card when fill is used. fade melts one edge, or all four, into that surface.
- For touch and drag use ripple, trail, stir, relief, cloth or filings; for scrolling portal, strata, current or melt. They react by themselves and stop drawing at rest. ripple, caustics, chrome, foam, pins and dots move on real water and stir on a real liquid, so waves cross, come back from the edge and die down. Set touch-action: pan-y on the touched box so that a sideways drag on a phone stays with the shader. interactive={false} turns the reaction off.
- For the state of a control use wake (dragged divider), pull (pull to refresh), swipe (row action), level (slider, progress, quota), edge (end of a list, opening sheet), reveal (opening a page) or voice (listening). Pass params as a function that returns the numbers from the gesture or its spring. It is called on every frame without a render and also shows with motion="still" and under reduced motion.
- Pass params as an object for the shader's own numbers when nothing drives them.

## Known limits and mistakes to avoid

- Never put a shader behind a table, a form, a chart or long text, or in every card of a grid. Each instance has its own canvas. On a control use only the shaders made to show its state, and keep the label, the keyboard and a button that does the same as the gesture.
- surge and burst are one passing wave, not backgrounds. Use playWave or themeWave of react-wave, which also bends the content and changes it behind the wave. createShaderLayer, which it uses, draws one shader frame by frame outside React.
- The picture is decorative: it is hidden from assistive technology and removed under prefers-contrast: more and forced colors. Nothing may depend on it, including the highlight of a card; mark that with border-color: var(--vds-color-border-primary-strong).
- Colors are read on mount, when palette changes and when data-theme, data-brand or data-surface-style changes on an ancestor. After a class-based theme switch or a later change of --shader-ground, give the shader a new key.
- Without WebGL, before the first frame and when a shader does not compile, a plain gradient in the palette's colors is shown. It is set by script, so server-rendered markup shows the plain surface until hydration.
- In a Card put the fill shader first. Placed last it takes the bottom padding of the footer away.
- interactive only has an effect in shaders that list an input. trail is empty until it is touched, so it is not a background. motion="hover" never moves on touch.
- Do not edit shader sources in an application. A new shader is one file in shaders-core, following docs/shaders.md.

Related package IDs: `shaders-core`, `react-card`, `react-empty-state`, `react-layout`, `tokens`, `react-wave`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
