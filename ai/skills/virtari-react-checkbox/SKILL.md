---
name: virtari-react-checkbox
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-checkbox. Independent selection controls, labeled fields, cards, groups and pill choices."
---

# @virtari-packages/react-checkbox

Use the existing package and its composition API. Verify the installed version against this snapshot (1.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-checkbox`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Checkbox uses checked/defaultChecked/onCheckedChange from the checkbox primitive, including indeterminate state. Use CheckboxField for label/description or CheckboxCard for row/icon-grid selectable cards.
- CheckboxGroup supplies group label, description, error, required indication and orientation. Descendants inherit disabled/error/name, with item overrides; each checkbox owns its selection state and should receive a distinct submission value.
- Use PillCheckbox with PillCheckboxItem for multiple independent pill choices. State belongs on each item, not a root value array. Provide an accessible name for the group and each choice.
- Checkbox and pill sizes are sm/md/lg. Keep indicator geometry and radii in the shared tokens rather than replacing the checkbox with a styled div.
- Fields/cards associate supplementary text as descriptions and preserve consumer names. Pills wrap long text and display selection marks. Native uncontrolled reset respects cancellation and explicit external form association.

## Known limits and mistakes to avoid

- CheckboxGroup.required is group ARIA/visual guidance, not an at-least-one selection validator. Implement that rule explicitly and show the group error.
- Bare checkbox indicators are compact; use their labeled field/card compositions or adequate surrounding target spacing instead of assuming the small visible square supplies a large touch target.
- Use a checkbox for independent choices; an exclusive set belongs in RadioGroup, and an immediate on/off setting may belong in Switch.

Related package IDs: `react-fieldset`, `react-form`, `react-radio-group`, `react-switch`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
