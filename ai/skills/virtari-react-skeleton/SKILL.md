---
name: virtari-react-skeleton
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-skeleton. Reserve loading geometry using rectangular or circular placeholders sized to the forthcoming content, lit by one wave of light."
---

# @virtari-packages/react-skeleton

Use the existing package and its composition API. Verify the installed version against this snapshot (0.4.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-skeleton`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Set width and height to CSS strings or numbers interpreted as pixels. With neither specified the CSS default is full inline width and 1rem block height.
- Use circle with equal width and height for an avatar placeholder. The regular skeleton follows --vds-radius-md and circle uses the full-radius token.
- Wrap the skeletons of one region in SkeletonGroup: one light passes over all of them together, in the reading direction. Use animation=wave on a Skeleton that stands alone; the default is pulse, and none holds it still. Do not put real content inside a SkeletonGroup, because the wave dims everything in it and the group is hidden from assistive technology.
- Treat skeleton shapes as decorative and place aria-busy on the region being updated. Supply one useful loading announcement separately if needed rather than repeating a status label on every skeleton.
- Reserve dimensions close to the final content to reduce layout movement when loading finishes.

## Known limits and mistakes to avoid

- Skeleton is a div and does not set aria-hidden, aria-busy or a status role automatically.
- With reduced motion or data-motion=none the wave stops and the skeleton only changes opacity slowly. Do not add a second animation on top of it.

Related package IDs: `react-avatar`, `react-card`, `react-spinner`, `react-visually-hidden`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
