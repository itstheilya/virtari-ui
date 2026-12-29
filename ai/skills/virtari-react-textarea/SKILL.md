---
name: virtari-react-textarea
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-textarea. Native multiline text input and a labeled field wrapper with linked metadata."
---

# @virtari-packages/react-textarea

Use the existing package and its composition API. Verify the installed version against this snapshot (0.4.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-textarea`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Textarea forwards native textarea attributes, onChange events and an HTMLTextAreaElement ref. Use value/onChange or defaultValue and retain native rows, maxLength, name, form, required and readOnly behavior. In an LTR page, each paragraph follows its first strong letter while typing; explicit dir and structured address fields retain their direction.
- Use TextareaField for label, description, error, showCounter and counterFormatter. className/style target the wrapper; textareaClassName/textareaStyle target the native control.
- Use the shared seven-step size ramp from 2xs to 2xl (md default); inputSize is deprecated. Size controls field geometry, while rows controls initial multiline capacity.
- Inherit data-surface-style and data-field-tone for surface separation. Leave typingPulse false unless explicitly desired; it is suppressed for readOnly and reduced motion.
- TextareaField gives explicit invalid priority, then preserves native aria-invalid values, otherwise infers invalid from rendered error content. Zero is valid metadata; empty metadata and null counter formatters do not create dangling IDs; maxLength=0 remains visible.

## Known limits and mistakes to avoid

- There is no autosize, variant or appearance prop in TextareaProps; implement additional behavior explicitly rather than borrowing another library's API.
- Do not intercept Enter as a submit action by default in a multiline editor, or replace visible help/error text with color alone.

Related package IDs: `react-input`, `react-fieldset`, `react-form`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
