# Charts

`@virtari-packages/react-charts` draws on Recharts. `@virtari-packages/native-charts` draws the same charts on Victory Native and Skia, with the same component names, props and data. `@virtari-packages/charts-core` holds what they share.

## Pick by question

| Question | Chart |
| --- | --- |
| How did it change over time? | `LineChart`; with parts of a total, `AreaChart` |
| What will happen? | `LineChart` with `forecast={{ from, low, high }}` |
| Which one is larger? | `BarChart`; long names, `orientation="horizontal"` |
| Who leads, and who moved? | `RankChart` |
| What is the spread? | `RangeChart`; prices, `CandlestickChart` |
| What took us from A to B? | `WaterfallChart` |
| What share is each part? | `DonutChart` for up to five parts, `TreemapChart` for more |
| How far along is it? | `RingChart`, or `GaugeChart` when zones have a meaning |
| Where do people drop out? | `FunnelChart` |
| Where does it flow? | `SankeyChart` |
| Do two measures move together? | `ScatterChart` |
| When is it busy? | `HeatmapChart`; by day, with `toCalendar` |
| Was the service up? | `StatusChart` |
| What is happening now? | `LiveChart` |
| How do two profiles differ? | `RadarChart`, five to eight axes |
| A trend beside a number | `Sparkline` |

One number needs no chart: use `ChartCard` with `value` and `change`, or `ChartValue` alone.

## Rules

- Assign colors 1, 2, 3 in order and never skip, cycle or generate one. The order is what keeps neighbors apart for color-blind readers. More than five or six series: group the rest as "Other", or draw several small charts.
- A color belongs to a series, not to a position. Hiding one series does not repaint the others.
- `positive` and `negative` mean better and worse. They are not series colors. Use `neutral` with `dashed` for last year or a plan.
- One value axis. Two units need two charts.
- Bars start at zero. A line may use `domain` to start higher.
- Put the chart in a `ChartCard`. It gives the title that names the chart, the headline that follows the pointer, and the table view.
- Outside a `ChartCard`, pass `label`.
- Do not add motion, a second tooltip or a glow. Draw, update and hover motion is built in and respects reduced motion.
- Memoize `data` and `series`, or keep them outside the component, so hovering does not redraw the marks.

## Sizes

| Part | Value |
| --- | --- |
| Plot height | 260 |
| Line, dot, active dot | 2.5, radius 4, radius 5.5 with a 2.5 ring in the surface color |
| Bar | at most 40 wide, outer end radius 6, gap 2 between stacked segments |
| Dashed line | 5 on, 5 off |
| Marks that are not in focus | 22% opacity |
| Axis and tooltip text | `--vds-text-xs`; legend `--vds-text-sm`; headline `--vds-text-3xl` semibold |
| First draw, data change, pointer | 900 ms, 350 ms on `settle`, 190 ms |

## Colors

| Token | Light | Dark and OLED |
| --- | --- | --- |
| `--vds-color-chart-1` | `primary-9` (#7722f2) | `primary-10` (#9e6bff) |
| `--vds-color-chart-2` teal | #089a89 | #15b993 |
| `--vds-color-chart-3` orange | #d15402 | #ee7a06 |
| `--vds-color-chart-4` magenta | #ad057e | #ce2b84 |
| `--vds-color-chart-5` sky | #0c8fcb | #12aedb |
| `--vds-color-chart-6` amber | #bc850a | #a57809 |
| `--vds-color-chart-7` deep teal, ice in dark | #003b3e | #85e3e8 |
| `--vds-color-chart-8` green | #1d8601 | #47ad06 |

Measured for red and green color blindness, neighbors differ by at least 13 (OKLab x100, 8 is the usual target), and every color has 3:1 contrast on the surface. Changing one value means measuring all eight again. `--vds-color-chart-scale-0` to `-5` is the one-hue scale of heatmaps.
