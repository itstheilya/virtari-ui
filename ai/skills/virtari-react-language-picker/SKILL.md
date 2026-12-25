---
name: virtari-react-language-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-language-picker. Locale selection from the language catalog with popover or confirmable drawer presentation."
---

# @virtari-packages/react-language-picker

Use the existing package and its composition API. Verify the installed version against this snapshot (0.6.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-language-picker`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use value/defaultValue/onChange with locale-tag strings. Restrict locales to translations the application actually supports; preferredLocales pins choices without defining a translation backend.
- Use uiLocale=en/fa/ar for picker meta copy and showNativeName for native-script subtitles. Changing the selected locale does not automatically update application messages, routing, document lang or dir: apply those in your integration.
- Use overlay=popover or drawer; drawerDirection and translated drawerTitle/drawerDescription/cancelLabel/applyLabel configure drawer presentation. Preserve its apply/cancel interaction when embedding it in settings.
- Size and appearance use Combobox's seven-size ramp and soft/outline/ghost/filled union. LanguageLabel, LanguagePickerOption, languages/languagesByLocale and localeToFlag support consistent language presentation elsewhere.
- The ref targets a root div. If selection belongs in a submitted form, add explicit serialization in application state; the public interface does not expose name/form props.

## Known limits and mistakes to avoid

- A country flag is only a display convention and is not a unique language identifier. Store locale tags, not flag codes or localized labels.
- Do not assume the complete language catalog means the application has translations for every listed locale. uiLocale controls picker copy, not the selected content language.

Related package IDs: `react-select`, `react-drawer`, `react-flag`, `react-form`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
