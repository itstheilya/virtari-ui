---
name: virtari-charts-core
description: "Use when building, reviewing, or troubleshooting @virtari-packages/charts-core. Chart types, number formats, springs, mark sizes and path geometry shared by the web and React Native charts, without DOM or React."
---

# @virtari-packages/charts-core

Use the existing package and its composition API. Verify the installed version against this snapshot (0.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `charts-core`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Applications rarely import this package. Use react-charts on the web and native-charts in React Native.
- Import toCalendar to turn dated values into the rows, columns, columnLabels and cells of HeatmapChart, and createFormatter to write numbers the way the charts do.
- When building a new chart, take sizes from CHART_MARKS, durations from CHART_MOTION and easing from springEase so it matches the others.

## Known limits and mistakes to avoid

- Functions marked worklet also run on the UI thread in React Native, so they must not call Intl or read outside state.

Related package IDs: `react-charts`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.
