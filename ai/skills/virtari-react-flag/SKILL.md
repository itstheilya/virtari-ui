---
name: virtari-react-flag
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-flag. Render supported country and region SVG flags through static named imports or lazy code-based selection."
---

# @virtari-packages/react-flag

Use the existing package and its composition API. Verify the installed version against this snapshot (0.3.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-flag`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use a named export such as FlagIr for a known flag, or Flag code=CountryCode for runtime selection. Consult countryCodes and hasFlag before accepting untrusted or free-form code values.
- Codes are the literal generated manifest keys, including lowercase country codes and selected regions. Flag loads one flag's artwork after mount and caches it; the server and the first client render show the placeholder, so it renders with renderToString and hydrates without a mismatch. fallback customizes the loading placeholder. A named flag such as FlagIr is in the server HTML.
- Sizes are 2xs/xs/sm/md/lg/xl/2xl or a numeric inline size. rounded=true uses the theme-aware small flag radius, false gives hard corners, and full gives the circular treatment.
- Supply title when the flag conveys information independently. Without title, generated flags are decorative. Do not use a flag as the only visible description of a language choice.

## Known limits and mistakes to avoid

- An unsupported runtime code is not automatically converted into a fallback flag; fallback is the loading node, not an invalid-code recovery API.
- Do not equate every country flag with one language. Use react-language-picker or explicit localized text for language selection.

Related package IDs: `react-language-picker`, `react-phone-input`, `react-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
