---
name: virtari-react-chip
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-chip. Compose compact labels, identity chips and removable selections using explicit icon, label and remove slots."
---

# @virtari-packages/react-chip

Use the existing package and its composition API. Verify the installed version against this snapshot (1.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-chip`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Compose ChipIcon, ChipLabel and optional ChipRemove within Chip. Use the slots to preserve tokenized spacing, centered alignment and circular icon/remove geometry.
- Chip variant is intent (default, primary, success, warning, danger, info); appearance is soft/solid/outline. Sizes are sm/md/lg; defaults are default, soft and md.
- Implement removal state in ChipRemove onClick and localize its aria-label, whose default is Remove. Chip does not manage selection or dismissal state.
- Use asChild with one suitable semantic child for whole-chip interactions. Keep removal and whole-chip actions as valid separate interactive controls.

## Known limits and mistakes to avoid

- interactive only sets a data attribute. disabled sets aria-disabled but does not suppress handlers or automatically disable ChipRemove; implement the actual behavior for your semantic control.
- Chip and Badge use different prop vocabulary: Chip variant is intent, while Badge color is intent. Do not copy Badge variant names into Chip.

Related package IDs: `react-badge`, `react-avatar`, `react-toggle`, `react-tag-input`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
