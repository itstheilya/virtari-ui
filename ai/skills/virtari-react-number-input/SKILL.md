---
name: virtari-react-number-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-number-input. Numeric draft editing with explicit stepping, range limits and field composition."
---

# @virtari-packages/react-number-input

Use the existing package and its composition API. Verify the installed version against this snapshot (0.3.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-number-input`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- NumberInput uses number or undefined values and onChange(number | undefined), not a native change event. It preserves intermediate drafts such as '-' and '1.' while typing; controlled mode is selected by the presence of the value prop, including value=undefined.
- Use min/max/step and precision deliberately. step defaults to 1; clampOnBlur defaults to true. The rendered input is type=text with role=spinbutton and inputMode=decimal, so application validation must enforce numeric constraints on submission.
- Choose stepper=stacked for trailing chevrons or inline for minus/plus on logical sides. ArrowUp/ArrowDown perform stepping; wheelEnabled is false by default and only operates while focused.
- Use NumberInputField for label/help/error wiring, size 2xs through 2xl for geometry, and the native input ref for focus. name/form and other supported native attributes reach the text input; reset is explicitly handled through useFormReset.
- NumberInputField uses rendered metadata, including zero, to create description IDs. Explicit invalid takes precedence over aria-invalid; otherwise an error infers invalid. Native grammar/spelling values are preserved when invalid is absent.

## Known limits and mistakes to avoid

- Do not bind this component with an onChange handler that reads event.target.value. An empty numeric field is undefined, not automatically zero.
- This parser accepts ASCII decimal/exponent syntax, not locale-formatted grouping or Persian digits. Do not promise locale number parsing.
- Native number-input min/max constraint validation is not provided by its text input; blur clamping is not a replacement for validation.

Related package IDs: `react-fieldset`, `react-input`, `react-form`, `utils`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
