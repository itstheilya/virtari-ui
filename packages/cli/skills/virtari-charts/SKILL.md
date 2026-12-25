---
name: virtari-charts
description: Use when adding a chart, graph, sparkline, stat with a trend or any data visualization to a Virtari interface in React, React Native or the design file; covers which chart answers which question, the chart packages, the chart color roles and what the chart components already bring.
---

# Charts in Virtari

## Use the chart package

- `virtari-charts-core` (web): Chart types, number formats, springs, mark sizes and path geometry shared by the web and React Native charts, without DOM or React.
- `virtari-react-charts` (react): Draw 19 animated, accessible chart types on Recharts with one shared legend, tooltip, headline card, table view and color order.
- `virtari-native-charts` (react-native): Nineteen charts drawn with Skia: lines, bars, shares, flows, grids and live data, with the same props and look as the web pack.
- `virtari-native-charts-core` (react-native): Chart types, number formats, springs, mark sizes and path geometry, the same as on the web.

The React and React Native packages have the same component names, props and data. Read the package skill before writing chart code. Do not bring a second chart library into an application that has the Virtari one, and do not draw a chart from raw SVG when a chart component exists for it.

The full rules are in [charts.md](references/charts.md): the table that maps each question to a chart, the sizes and the measured colors. Read it before choosing a chart. Pick by the question the reader asks (change over time, which is larger, share of a total, how far along), never by which chart looks best.

## What the components already bring

Do not build any of these by hand:

- `ChartCard` gives the title that names the chart, the headline value that follows the pointer, and the table view of the same data. Put every chart in one. Outside a `ChartCard`, pass `label` to the chart.
- The legend, the tooltip, the title link and the spoken summary come with the chart and `ChartCard`.
- Draw, update and hover motion is built in and respects reduced motion. Do not add motion, a second tooltip or a glow.
- A number with its change is `ChartCard` with `value` and `change`, or `ChartValue` and `ChartDelta`. Do not build it from `Text` and an icon. A small trend beside a number is `Sparkline`.

## Chart colors

Series colors are the roles `--vds-color-chart-1`, `--vds-color-chart-2`, `--vds-color-chart-3`, `--vds-color-chart-4`, `--vds-color-chart-5`, `--vds-color-chart-6`, `--vds-color-chart-7`, `--vds-color-chart-8`. They are tuned per theme, so a chart follows light, dark and dark OLED without extra code. In React Native read the same roles from the theme; in the design file bind the Charts variables of the Theme collection.

1. Leave `color` out and series take slots 1, 2, 3 by themselves. When you set it, assign in order and never skip, cycle or generate a color; the order is what keeps neighbors apart for color-blind readers.
2. A color belongs to a series, not to a position. Hiding one series does not repaint the others, and one series is one color: do not color each bar of a single series differently.
3. Better and worse have their own series colors: `positive` and `negative`. They are not for ordinary series. Use `neutral` with `dashed` for last year or a plan. Say the meaning in words or with a sign as well, never by color alone.
4. A heatmap uses the one-hue scale, steps 0 to 5, through `HeatmapChart`.
5. More than five or six series is too many to tell apart. Group the rest as "Other", or draw several small charts.

## Rules that keep a chart readable

- One value axis. Two units need two charts.
- Bars start at zero. A line may use `domain` to start higher.
- Height is the chart's `height` prop, a number of pixels, 260 by default. This is the one place where a number is right; a size token does not work there. Width follows the container.
- A chart never overlaps its neighbors: it sits in a `ChartCard` inside a `Grid`, `Row` or `Stack`, and fills its cell.
- Memoize `data` and `series`, or keep them outside the component, so hovering does not redraw the marks.
- Empty and loading states are part of the chart: `EmptyState` when there is no data, `Skeleton` while loading.

## In the design file

Use the chart components of the file where they exist, bind series fills to the Charts variables in slot order, and keep the legend and the title inside the chart's own auto layout frame so nothing overlaps.
