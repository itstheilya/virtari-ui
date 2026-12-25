---
name: virtari-react-progress
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-progress. Show determinate or indeterminate progress with tokenized tracks, optional percentages and restrained animation."
---

# @virtari-packages/react-progress

Use the existing package and its composition API. Verify the installed version against this snapshot (1.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-progress`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- For determinate progress pass a finite percentage value in 0–100 with the default maximum and a meaningful aria-label or aria-labelledby. Omit value or pass null for the primitive indeterminate state.
- Use color primary/success/warning/danger/info/accent/contrast or a CSS color string. Unlike Icon, custom color strings are applied as --progress-fill-color.
- Choose solid/striped/gradient appearance and xs/sm/md/lg/xl thickness. animated=true selects pulse; explicit pulse or glow select the animation. The striped variant animates independently of the animated prop.
- showLabel displays a rounded percentage only when a value exists, and CSS hides that label at xs/sm/md sizes. Use external text when the value must remain visible at compact sizes.

## Known limits and mistakes to avoid

- The inherited primitive max prop currently does not normalize the visual width or label: the wrapper writes value directly as a percentage. Normalize external ranges to 0–100 before passing value and leave max at its default.
- animated=false is not a global motion-off switch: striped and indeterminate styles still animate. The package CSS has no local reduced-motion override; do not claim it independently enforces reduced-motion preferences.

Related package IDs: `react-spinner`, `react-text`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
