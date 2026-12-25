---
name: virtari-react-button-group
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-button-group. Shared-context row or column of buttons with optional attached corners and equal-width layout."
---

# @virtari-packages/react-button-group

Use the existing package and its composition API. Verify the installed version against this snapshot (4.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-button-group`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Compose ButtonGroup with Button children and import both react-button/styles and react-button-group/styles. The group is layout-only; buttons retain their own visual tokens and interaction semantics.
- Group color, variant, size and disabled values provide defaults to descendant Buttons. A child's explicit prop wins, including disabled={false}; group disabled is inheritance rather than a non-overridable fieldset lock.
- orientation is horizontal by default or vertical. attached removes the gap, collapses inner corner radii and joins borders; fullWidth stretches children to equal flex shares.
- The wrapper renders role='group'. Supply aria-label or aria-labelledby when users need a group name, and use ordinary Button labels for each action.
- Use SegmentedControl or Tabs for a single selected value/panel relationship. ButtonGroup has no selected value, roving focus or tab semantics.

## Known limits and mistakes to avoid

- Do not model attached actions as tabs just because their corners visually join.
- Do not assume disabled on the group creates native disabled containment; individual child overrides remain possible.
- Avoid manual corner values on inner buttons; attached geometry relies on the shared group and button radius roles.

Related package IDs: `react-button`, `react-segmented-control`, `react-tabs`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
