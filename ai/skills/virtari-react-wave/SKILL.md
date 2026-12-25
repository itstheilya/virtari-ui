---
name: virtari-react-wave
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-wave. Send one wave of color across the page or a box, for a change of theme, a box whose content changes, or a confirmation. The new content comes in behind the wave, and the wave bends what it passes."
---

# @virtari-packages/react-wave

Use the existing package and its composition API. Verify the installed version against this snapshot (0.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-wave`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Theme: const effect = themeWave(), once, outside the component, then <ThemeSwitch effect={effect} />. The switch turns first, the wave follows. themeWave({ from: "origin" }) sends the front from the switch instead of a band from the top. dark and light take the palettes, dusk and tide by default.
- A box that changes: playWave({ target: card.current, origin: event.currentTarget, update: () => setPaid(true) }). The front leaves the pressed control, takes the shape and corners of the box, and the new content is behind it. State set in update is rendered at once.
- A confirmation: playWave({ origin: event.currentTarget }) without update. Only the light passes.
- from is origin, a front that leaves one place (default), or top, bottom, start or end, a broad band that crosses from that side. start and end follow the reading direction.
- Use it for a rare moment that means something: the theme, a payment, a plan that was upgraded, an order that was sent, a step that is finished. One wave at a time, and only as the answer to an action.
- Say the result in words as well, in the content that changes, in a toast or in a live region. The wave is decorative and hidden from assistive technology.
- The color is brand by default, so it belongs to the box and its button. Other palettes of the shaders work: dusk and tide for the theme. A list of one to four theme tokens works too.
- In a source-owned project, virtari add wave installs it with its two shaders.

## Known limits and mistakes to avoid

- Not for navigation between pages, tabs, menus, hover, typing, saving on every change, lists that refresh or anything that happens often. Use the springs in docs/motion.md there.
- Not for an error or a destructive action. A wave reads as success.
- update must change the content synchronously. Load the data first, then play the wave.
- The content bends only in Chromium with a mouse. On touch devices, in Safari and in Firefox the color and the change of content are the same, without the bend. Without view transitions the content changes as the wave sets out.
- With reduced motion, data-vds-no-micro on the root element, more contrast, forced colors or no WebGL, update runs in one step and no wave is drawn.
- While it changes content, the page is a held picture: a video stands still until the wave has passed. Elements with their own view-transition-name lose it for that time.

Related package IDs: `react-theme-switch`, `react-shaders`, `react-toast`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
