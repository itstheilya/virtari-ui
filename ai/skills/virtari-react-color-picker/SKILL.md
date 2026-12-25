---
name: virtari-react-color-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-color-picker. Solid/gradient color editing with serialization utilities and configurable picker chrome."
---

# @virtari-packages/react-color-picker

Use the existing package and its composition API. Verify the installed version against this snapshot (1.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-color-picker`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- ColorPicker accepts a CSS color/gradient string or ColorPickerValue via value/defaultValue. onValueChange returns both serialized CSS and ColorPickerChangeDetail; preserve the structured detail when further editing needs stop/type information.
- Use mode=solid, gradient or both, allowedTypes for subtype restrictions, allowAlpha and swatches for product constraints. format/defaultFormat and view/defaultView have their own change callbacks independent from color state.
- Use appearance=card, flat or floating for container chrome. These values differ from Select/DatePicker appearances and are not global surface modes.
- Use exported parseColorPickerValue/serializeColorPickerValue/createColorPickerValue and gradient-stop utilities for programmatic edits instead of manipulating serialized gradient strings with ad-hoc splitting.
- Eyedropper capability is environment-dependent; retain the manual color-entry path. Explicitly serialize the selected CSS value when placing this editor in a form.

## Known limits and mistakes to avoid

- The root is a div editor with no native name/form value serialization or generic size prop. Do not pass Input's API to it.
- Picking a color does not guarantee a compliant foreground/background contrast pair; assess its actual intended surface and text role.

Related package IDs: `react-input`, `react-slider`, `react-tabs`, `react-fieldset`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
