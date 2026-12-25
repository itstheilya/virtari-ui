---
name: virtari-react-date-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-date-picker. Internationalized date/time fields, calendars and adaptive single/range picker overlays."
---

# @virtari-packages/react-date-picker

Use the existing package and its composition API. Verify the installed version against this snapshot (1.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-date-picker`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Choose DateField or TimeField for segmented entry, Calendar or RangeCalendar for standalone selection, and DatePicker or DateRangePicker for field-plus-overlay composition. Public values use @internationalized/date DateValue types rather than JavaScript Date or arbitrary strings.
- Use re-exported CalendarDate, CalendarDateTime, ZonedDateTime, Time and parseDate/parseTime helpers to construct the correct value. Keep timezone and calendar conversion explicit instead of formatting a locale string and parsing it back.
- Pickers accept value/defaultValue/onChange plus minValue/maxValue/isDateUnavailable. Use isDisabled/isReadOnly/isRequired/isInvalid, label/description/errorMessage, name/form and validationBehavior according to the actual picker interface.
- Use size 2xs through 2xl and appearance soft/outline/ghost/filled. Set calendar and locale deliberately; I18nProvider/useLocale and the exported calendar engine support internationalized composition.
- overlayMode is auto, popover, drawer or dialog; mobilePresentation selects drawer/dialog and mobileSizeMode selects content/full. Use presets render props for values that must update picker state, and showTimePicker/granularity/hourCycle for time-bearing values.

## Known limits and mistakes to avoid

- Do not pass Input-style disabled/required props to interfaces that expose isDisabled/isRequired. The picker ref is a root div, not a native text input.
- A date-only CalendarDate has no timezone or time; do not silently convert it to a timestamp. Check each exported component's interface because time/range/standalone APIs differ.

Related package IDs: `react-popover`, `react-drawer`, `react-dialog`, `react-form`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
