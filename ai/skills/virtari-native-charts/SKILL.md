---
name: virtari-native-charts
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-charts in a React Native or Expo app. Nineteen charts drawn with Skia: lines, bars, shares, flows, grids and live data, with the same props and look as the web pack."
---

# @virtari-packages/native-charts

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-charts`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-charts`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-charts`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pick by question. Change over time: LineChart, AreaChart or RangeChart. Comparison: BarChart or RankChart. Share of a whole: DonutChart, or TreemapChart past six parts. Progress: RingChart or GaugeChart. Steps that lose people: FunnelChart. Movement between places: SankeyChart. Patterns by day or hour: HeatmapChart. Uptime: StatusChart.
- Wrap a chart in ChartCard. Its title names the chart for a screen reader, its headline follows the finger, and it adds the table view. Outside a card, pass label.
- A complete chart: <ChartCard title="Revenue" value={87900} change={0.18} format={{ currency: "USD" }}><LineChart data={rows} x="month" series={[{ key: "revenue", label: "This year" }, { key: "previous", label: "Last year", color: "neutral", dashed: true }]} format={{ currency: "USD", notation: "compact" }} measure /></ChartCard>.
- Rows are plain objects and series pick fields by key. The props and data are the same as in react-charts, so one data hook can feed both.
- Pass format and locale instead of writing numbers yourself. The axis, tooltip, headline, table and screen reader text all follow them.
- Charts measure their own width and draw again after a rotation or a split. Without height, a chart that defaults to 260 points grows with its width, never more than three times as wide as high and at most 416, so it is not a thin strip across a tablet; set height to fix it. Axis labels thin out by themselves when there is no room for all of them.
- A sideways drag reads the chart, an upward drag scrolls the page and a tap keeps the reading. With measure, two fingers compare two points of a LineChart. A tap on the legend hides a series and a long press shows it alone.
- Leave color out so series take the palette in order, and use "neutral" for a comparison line or the remaining slice. Colors come from the theme in light, dark and OLED.
- Change the data and the marks move to it on the UI thread. Do not remount a chart with a new key to update it.
- Install react-native-skia, victory-native, d3-hierarchy, d3-sankey, react-native-reanimated and react-native-gesture-handler. In an Expo web build, load CanvasKit with LoadSkiaWeb before the first chart is imported.

## Known limits and mistakes to avoid

- Do not mount dozens of charts at once. Each one holds a canvas, so put a long dashboard in a FlatList or in groups. Browsers stop at about 16 canvases.
- On a tablet do not stretch one chart across the whole window. Put two or three side by side with Grid minItemWidth={320}, each in its own ChartCard.
- Do not put a chart in a horizontal ScrollView. Both want the sideways drag.
- Do not use color as the only difference between series. Name them, and use dashed for a forecast or an earlier period.
- Do not pass labels in English and leave the rest translated. Built-in words are props: names on StatusChart, labels on the others and tableToggle on ChartCard.

Related package IDs: `native-card`, `native-text`, `native-segmented-control`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
