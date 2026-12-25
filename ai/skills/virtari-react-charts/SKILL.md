---
name: virtari-react-charts
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-charts. Draw 19 animated, accessible chart types on Recharts with one shared legend, tooltip, headline card, table view and color order."
---

# @virtari-packages/react-charts

Use the existing package and its composition API. Verify the installed version against this snapshot (0.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-charts`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Pick by question: LineChart for change over time, AreaChart for parts over time, BarChart for comparing, RankChart for a ranking that reorders, RangeChart for spread, CandlestickChart for prices, WaterfallChart for steps between two totals, DonutChart for up to five parts, TreemapChart for many, RingChart and GaugeChart for progress, FunnelChart for drop-off, SankeyChart for flows, ScatterChart for two measures, HeatmapChart for busy times or a calendar, StatusChart for uptime, LiveChart for streaming data, RadarChart for profiles, Sparkline beside a number.
- Wrap a chart in ChartCard with title, and optionally value, change, caption and format. The card names the chart, its headline follows the pointer, and it brings the table view. Outside a card pass label to the chart.
- Row charts take data, x (the field with the label) and series as [{ key, label }]. Leave color out so slots 1, 2, 3 are assigned in order. Set color only to positive, negative or neutral, or to keep one entity the same color across charts.
- Set format to number, compact, percent, Intl options such as { currency: 'USD' }, or a function. The same format is used by the axis, tooltip, table and spoken summary.
- Mark last year or a plan with { color: 'neutral', dashed: true }. LineChart takes forecast ({ from, low, high }) and goal, and measure lets people drag across the plot to compare two points.
- Import @virtari-packages/react-charts/styles once. Install react-is with the same version as react, because Recharts needs it.
- docs/charts.md has the full rules, sizes and color values. React Native uses the same names and props from @virtari-packages/native-charts.

## Known limits and mistakes to avoid

- Never draw two units on two value axes. Use two charts.
- Never cycle or generate a ninth color. Group the rest as Other.
- Keep data, series and handlers stable between renders (module constants or useMemo); new arrays on every render restart the update animation.
- LiveChart needs a value in x that is unique to each row, and new rows appended at the end. Give interval the real pace of the data.
- FunnelChart, DonutChart, RingChart and TreemapChart take slices as { key, label, value }, not rows.
- Charts draw in the browser. Server rendering outputs the frame, legend and summary without marks.

Related package IDs: `charts-core`, `react-card`, `react-segmented-control`, `react-data-table`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
