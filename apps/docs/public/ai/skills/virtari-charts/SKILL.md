---
name: virtari-charts
description: Use when adding a chart, graph, sparkline, stat with a trend or any data visualization to a Virtari interface in React, React Native or the design file; covers the chart packages, the chart color roles and the rules that keep charts readable without relying on color.
---

# Charts in Virtari

## Use the chart package

- `virtari-charts-core` (web): Chart types, number formats, springs, mark sizes and path geometry shared by the web and React Native charts, without DOM or React.
- `virtari-react-charts` (react): Draw 19 animated, accessible chart types on Recharts with one shared legend, tooltip, headline card, table view and color order.
- `virtari-native-charts` (react-native): Nineteen charts drawn with Skia: lines, bars, shares, flows, grids and live data, with the same props and look as the web pack.
- `virtari-native-charts-core` (react-native): Chart types, number formats, springs, mark sizes and path geometry, the same as on the web.

Read the package skill before writing chart code. Do not bring a second chart library into an application that has the Virtari one, and do not draw a chart from raw SVG when a chart component exists for it.

## Chart colors

Series colors are the roles `--vds-color-chart-1`, `--vds-color-chart-2`, `--vds-color-chart-3`, `--vds-color-chart-4`, `--vds-color-chart-5`, `--vds-color-chart-6`, `--vds-color-chart-7`, `--vds-color-chart-8`. Each has a `-muted` form for areas and backgrounds and a `-strong` form for emphasis. They are tuned per theme, so a chart follows light, dark and dark OLED without extra code. In React Native read the same roles from the theme; in the design file bind the Charts variables of the Theme collection.

1. Assign colors in order: the first series takes chart 1, the second chart 2. Keep the same series on the same color across a whole product.
2. One series needs one color. Do not color each bar of a single series differently.
3. Good and bad are not chart colors. Use the success and danger roles for meaning, and say the meaning in words or with an icon as well.
4. More than six series in one chart is too many to tell apart. Group the smallest into "Other", or split the chart.

## Rules that keep a chart readable

- Never rely on color alone. Add direct labels, a legend with distinct markers, or patterns; many people cannot tell two of the colors apart.
- Every chart has a title that says what it shows, and a text alternative: a summary sentence or a table of the same data.
- Axes use the text roles and the border role for grid lines; grid lines are quiet. Numbers use tabular figures and the application's number format.
- A chart sits in a `Card` or a plain region and fills its width. Give it a height with a size or aspect-ratio token, never a pixel value, and never let it overlap its legend: the legend is a sibling in a `Stack` or `Cluster`.
- Tooltips come from the chart component or the Virtari `Tooltip`. Do not position one by hand.
- Motion follows the motion roles: series enter once, with no bounce, and not at all under reduced motion.
- Empty and loading states are part of the chart: `EmptyState` when there is no data, `Skeleton` while loading.

## A stat with a trend

A number with its change is not a chart. Build it from `Text` and an icon: the value, then an up or down icon with the words and the percentage, toned by whether the change is good. See the stat cards in `virtari-react-screens`.
