# @virtari-packages/react-charts API snapshot

Version: 0.0.0. Export entry points (exact package.json map):

```json
{
  ".": {
    "import": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "require": {
      "types": "./dist/index.d.cts",
      "default": "./dist/index.cjs"
    }
  },
  "./styles": "./dist/Charts.css",
  "./tokens": "./dist/Charts.tokens.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `LineChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `LineChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartCurve` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartForecast` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `AreaChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `AreaChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `BarChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `BarChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RangeChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RangeChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `WaterfallChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `WaterfallChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `CandlestickChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `CandlestickChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ScatterChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ScatterChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `LiveChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `LiveChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `Sparkline` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `SparklineProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `DonutChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `DonutChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RingChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RingChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `GaugeChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `GaugeChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `GaugeZone` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RadarChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RadarChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `FunnelChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `FunnelChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `SankeyChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `SankeyChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `TreemapChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `TreemapChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `HeatmapChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `HeatmapChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `StatusChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `StatusChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `StatusPoint` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `StatusLevel` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RankChart` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RankChartProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `RankItem` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartCard` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartCardProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartValue` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartDelta` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartValueProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartDeltaProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `chartColor` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ActivePoint` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartBaseProps` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `AxisOptions` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartGoal` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `BarVariant` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `toCalendar` (export) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `CalendarDay` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartColor` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartFormat` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartRow` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartSeries` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `ChartSlice` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `HeatCell` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `SankeyLinkInput` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.
- `SankeyNodeInput` (type) from `@virtari-packages/react-charts`; source: `packages/react-charts/src/index.ts`.

## Source type declarations

Source: `packages/react-charts/src/AreaChart.tsx`

```tsx
export interface AreaChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** "stacked" adds the series up, "share" shows each as part of 100%. */
  layout?: "overlap" | "stacked" | "share";
  legend?: boolean;
  goal?: ChartGoal;
  /** Drag across the plot to read the change between two points. */
  measure?: boolean;
}
```

Source: `packages/react-charts/src/AreaChart.tsx`

```tsx
export function AreaChart({
  data, x, series, curve = "smooth", layout = "overlap", legend, goal, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: AreaChartProps);
```

Source: `packages/react-charts/src/BarChart.tsx`

```tsx
export interface BarChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  series: readonly ChartSeries[];
  /** Series drawn as lines over the bars. They share the one value axis, so they need the same unit. */
  lines?: readonly ChartSeries[];
  layout?: "grouped" | "stacked";
  /** "horizontal" runs the bars sideways, which suits long names. */
  orientation?: "vertical" | "horizontal";
  variant?: BarVariant;
  /** Full-length track behind each bar. For one series with a natural maximum. */
  track?: boolean;
  legend?: boolean;
  goal?: ChartGoal;
  /** Called with the row when a bar is pressed. */
  onSelect?: (row: ChartRow, index: number) => void;
}
```

Source: `packages/react-charts/src/BarChart.tsx`

```tsx
export function BarChart({
  data, x, series, lines = NONE, layout = "grouped", orientation = "vertical", variant = "solid", track, legend, goal, onSelect,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: BarChartProps);
```

Source: `packages/react-charts/src/CandlestickChart.tsx`

```tsx
export interface CandlestickChartProps extends ChartBaseProps, AxisOptions {
  /** Each row holds `open`, `high`, `low` and `close`. */
  data: readonly ChartRow[];
  x: string;
  labels?: { open: string; high: string; low: string; close: string };
}
```

Source: `packages/react-charts/src/CandlestickChart.tsx`

```tsx
export function CandlestickChart({
  data, x, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain = ["auto", "auto"], ...frame
}: CandlestickChartProps);
```

Source: `packages/react-charts/src/ChartCard.tsx`

```tsx
export interface ChartCardProps extends Omit<ComponentPropsWithoutRef<typeof Card>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Headline number. While a point is active it shows that point's value instead. */
  value?: number;
  /** Text beside the headline at rest, such as "Last 12 months". */
  caption?: ReactNode;
  /** Relative change beside the headline: 0.12 is +12%. */
  change?: number | null;
  lowerIsBetter?: boolean;
  format?: ChartFormat;
  locale?: string;
  /** Picks the headline number for an active point. Defaults to the point's own value. */
  activeValue?: (point: ActivePoint) => number;
  /** Controls at the end of the header, such as a period switch. */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Names for the table switch. Pass false to leave the switch out. */
  tableToggle?: false | { showTable: string; showChart: string };
}
```

Source: `packages/react-charts/src/ChartCard.tsx`

```tsx
export function ChartCard({
  title, description, value, caption, change, lowerIsBetter, format, locale, activeValue, actions, footer,
  tableToggle = TABLE_TOGGLE, className, children, ...props
}: ChartCardProps);
```

Source: `packages/react-charts/src/ChartFrame.tsx`

```tsx
export interface ChartBaseProps {
  /** Accessible name. Inside a ChartCard the card title is used when this is left out. */
  label?: string;
  /** Plot height in pixels. */
  height?: number;
  /** How values are written: a preset, Intl options, or your own function. */
  format?: ChartFormat;
  /** BCP 47 language tag for numbers. Defaults to the browser's. */
  locale?: string;
  /** Called with the point under the pointer or keyboard cursor, and null when it leaves. */
  onActiveChange?: (point: ActivePoint | null) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}
```

Source: `packages/react-charts/src/ChartFrame.tsx`

```tsx
export interface LegendItem extends ChartSeries {
  /** Shown after the name. */
  value?: string;
}
```

Source: `packages/react-charts/src/ChartFrame.tsx`

```tsx
export interface FrameState {
  rtl: boolean;
  format: (value: number) => string;
  height: number;
  /** Series that are switched on, with their position in the full list so colors stay put. */
  visible: { series: ChartSeries; index: number; color: string }[];
  /** Series or slice being pointed at in the legend or plot. */
  focus: string | null;
  setFocus: (key: string | null) => void;
  dim: (key: string) => boolean;
  setActive: (point: ActivePoint | null) => void;
  /** The chart's name, for a plot that takes focus itself. */
  name: { "aria-label"?: string; "aria-labelledby"?: string };
}
```

Source: `packages/react-charts/src/ChartFrame.tsx`

```tsx
export function ChartFrame({
  kind, series = NO_SERIES, legend, toggleable = true, table, summary, children,
  label, height = CHART_MARKS.height, format, locale, onActiveChange, className, style, ref,
}: ChartFrameProps);
```

Source: `packages/react-charts/src/ChartTooltip.tsx`

```tsx
export interface TipRow {
  key: string;
  label: string;
  value: string;
  color?: string;
  dashed?: boolean;
}
```

Source: `packages/react-charts/src/ChartTooltip.tsx`

```tsx
export function TipPanel({ title, rows, footer }: { title?: ReactNode; rows: readonly TipRow[]; footer?: ReactNode });
```

Source: `packages/react-charts/src/ChartTooltip.tsx`

```tsx
export interface TipState {
  /** Point the panel belongs to, in pixels inside the plot. */
  x: number;
  y: number;
  title?: ReactNode;
  rows: readonly TipRow[];
}
```

Source: `packages/react-charts/src/ChartTooltip.tsx`

```tsx
export function FloatingTip({ tip }: { tip: TipState | null });
```

Source: `packages/react-charts/src/ChartValue.tsx`

```tsx
export function createTightFormatter(format?: ChartFormat, locale?: string): (value: number) => string;
```

Source: `packages/react-charts/src/ChartValue.tsx`

```tsx
export interface ChartValueProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  value: number;
  format?: ChartFormat;
  locale?: string;
  /** For a spot with little room: writes a long number in the default format compact. Screen readers still get the full one. */
  tight?: boolean;
}
```

Source: `packages/react-charts/src/ChartValue.tsx`

```tsx
export function ChartValue({ value, format, locale, tight, className, style, ...props }: ChartValueProps);
```

Source: `packages/react-charts/src/ChartValue.tsx`

```tsx
export interface ChartDeltaProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Relative change: 0.12 is +12%. Null shows a dash. */
  change: number | null;
  /** Set for measures where less is better, such as cost or latency. */
  lowerIsBetter?: boolean;
  locale?: string;
}
```

Source: `packages/react-charts/src/ChartValue.tsx`

```tsx
export function ChartDelta({ change, lowerIsBetter, locale, className, ...props }: ChartDeltaProps);
```

Source: `packages/react-charts/src/color.ts`

```tsx
export function chartColor(color: ChartColor | undefined, index = 0): string;
```

Source: `packages/react-charts/src/context.ts`

```tsx
export interface ActivePoint {
  /** Position in the data. */
  index: number;
  /** The x value, category or slice name under the pointer. */
  label: string;
  /** The value of the series in front, or of the hovered mark. */
  value: number;
  /** The row the point comes from. */
  row: Record<string, unknown>;
}
```

Source: `packages/react-charts/src/context.ts`

```tsx
export interface ChartCardContextValue {
  titleId: string;
  view: "chart" | "table";
  setActive: (point: ActivePoint | null) => void;
}
```

Source: `packages/react-charts/src/DonutChart.tsx`

```tsx
export interface DonutChartProps extends ChartBaseProps {
  /** Up to six slices. Put the small rest in one slice with the color "neutral". */
  data: readonly ChartSlice[];
  /** Text under the number in the middle at rest. */
  caption?: ReactNode;
  /** Ring thickness as a share of the radius, 0 to 1. */
  thickness?: number;
  /** Half circle, for a wide and low space. */
  half?: boolean;
  legend?: boolean;
  onSelect?: (slice: ChartSlice, index: number) => void;
}
```

Source: `packages/react-charts/src/DonutChart.tsx`

```tsx
export function DonutChart({ data, caption, thickness = 0.32, half, legend = true, onSelect, ...frame }: DonutChartProps);
```

Source: `packages/react-charts/src/FunnelChart.tsx`

```tsx
export interface FunnelChartProps extends ChartBaseProps {
  /** Stages in order, each no larger than the one before. */
  data: readonly ChartSlice[];
  color?: ChartColor;
  onSelect?: (stage: ChartSlice, index: number) => void;
}
```

Source: `packages/react-charts/src/FunnelChart.tsx`

```tsx
export function FunnelChart({ data, color = 1, onSelect, ...frame }: FunnelChartProps);
```

Source: `packages/react-charts/src/GaugeChart.tsx`

```tsx
export interface GaugeZone {
  /** The zone reaches up to this value. */
  to: number;
  label: string;
  color: ChartColor;
}
```

Source: `packages/react-charts/src/GaugeChart.tsx`

```tsx
export interface GaugeChartProps extends Omit<ChartBaseProps, "onActiveChange"> {
  value: number;
  min?: number;
  max?: number;
  variant?: "arc" | "ticks";
  color?: ChartColor;
  /** Named bands from low to high. The gauge takes the color and name of the band the value is in. */
  zones?: readonly GaugeZone[];
  /** Text under the number. Defaults to the name of the current zone. */
  caption?: ReactNode;
}
```

Source: `packages/react-charts/src/GaugeChart.tsx`

```tsx
export function GaugeChart({ value, min = 0, max = 100, variant = "arc", color = 1, zones, caption, height = 200, ...frame }: GaugeChartProps);
```

Source: `packages/react-charts/src/HeatmapChart.tsx`

```tsx
export interface HeatmapChartProps extends Omit<ChartBaseProps, "height"> {
  rows: readonly string[];
  columns: readonly string[];
  cells: readonly HeatCell[];
  /** Text for columns whose key is not meant to be read. An empty string leaves the label out. */
  columnLabels?: Readonly<Record<string, string>>;
  /** "square" shades by value. "dot" grows by value, which also reads without color. */
  variant?: "square" | "dot";
  /** The value of the strongest color. Defaults to the largest value. */
  max?: number;
  /** Words at the two ends of the color key. */
  labels?: { less: string; more: string };
  /** Text for the title of the tooltip. */
  describeCell?: (cell: { row: string; column: string }) => string;
}
```

Source: `packages/react-charts/src/HeatmapChart.tsx`

```tsx
export function HeatmapChart({
  rows, columns, cells, columnLabels, variant = "square", max, labels = LABELS, describeCell = (c) => `${c.row}, ${c.column}`, ...frame
}: HeatmapChartProps);
```

Source: `packages/react-charts/src/LineChart.tsx`

```tsx
export type ChartCurve = "smooth" | "straight" | "step";
```

Source: `packages/react-charts/src/LineChart.tsx`

```tsx
export interface ChartForecast {
  /** The x value of the last measured point. Later points are drawn dashed. */
  from: string;
  /** Fields that hold the low and high end of the expected range of the first series. */
  low?: string;
  high?: string;
  label?: string;
}
```

Source: `packages/react-charts/src/LineChart.tsx`

```tsx
export interface LineChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  /** Field with the category or date of each row. */
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** Marks every point, for short series where each reading matters. */
  dots?: boolean;
  /** Fades the color of each solid series under its line. Best with one. */
  fill?: boolean;
  legend?: boolean;
  goal?: ChartGoal;
  forecast?: ChartForecast;
  /** Drag across the plot to read the change of the first series between two points. */
  measure?: boolean;
}
```

Source: `packages/react-charts/src/LineChart.tsx`

```tsx
export function LineChart({
  data, x, series, curve = "smooth", dots, fill, legend, goal, forecast, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: LineChartProps);
```

Source: `packages/react-charts/src/LineChart.tsx`

```tsx
export function SeriesLine({ series, color, curve, dots, dim, part, quiet }: SeriesLineProps);
```

Source: `packages/react-charts/src/LiveChart.tsx`

```tsx
export interface LiveChartProps extends ChartBaseProps, AxisOptions {
  /** Append new rows at the end. Only the last `points` rows are drawn. */
  data: readonly ChartRow[];
  /** Field with a value that is unique to each row, such as a time. */
  x: string;
  series: readonly ChartSeries[];
  points?: number;
  /** Milliseconds between new rows. The plot scrolls at this pace, so it never stops and starts. */
  interval?: number;
  goal?: ChartGoal;
  labels?: { pause: string; resume: string };
}
```

Source: `packages/react-charts/src/LiveChart.tsx`

```tsx
export function LiveChart({
  data, x, series, points = 30, interval = 1000, goal, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, onActiveChange, ...frame
}: LiveChartProps);
```

Source: `packages/react-charts/src/marks.tsx`

```tsx
export type BarVariant = "solid" | "gradient" | "soft" | "blocks" | "dots";
```

Source: `packages/react-charts/src/marks.tsx`

```tsx
export function BarMark({ color, variant, sideways, negative, segment, floating, dimmed, rtl, gradientId, ...box }: BarMarkProps);
```

Source: `packages/react-charts/src/marks.tsx`

```tsx
export function FadeGradient({ id, color, from, to, sideways, rtl }: { id: string; color: string; from: number; to: number; sideways?: boolean; rtl?: boolean });
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function useCurveMotion();
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export interface AxisOptions {
  /** Hides the value axis and its grid lines. */
  hideValues?: boolean;
  hideLabels?: boolean;
  grid?: boolean;
  /** Writes the x values, for example a date as "3 Mar". */
  formatLabel?: (value: string) => string;
  /** Fixed ends of the value axis. "auto" fits the data. */
  domain?: readonly [number | "auto", number | "auto"];
}
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function Axes({
  x, rtl, format, hideValues, hideLabels, grid = true, formatLabel, domain, vertical, numericX,
}: AxisOptions & { x: string; rtl: boolean; format: (value: number) => string; vertical?: boolean; numericX?: (value: number) => string });
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function LineCursor(props: { points?: readonly { x: number; y: number }[] });
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function BandCursor({ count, points }: { count: number; points?: readonly { x: number; y: number }[] });
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function GlidingDot({ cx, cy, color }: { cx?: number; cy?: number; color: string });
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function PlotTooltip({ cursor, rows, title, footer, data, shared }: PlotTooltipProps);
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function ActiveReporter({ onActive, value, data }: {
  onActive: (point: ActivePoint | null) => void;
  value: (row: ChartRow) => number;
  data: readonly ChartRow[];
});
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export interface ChartGoal {
  value: number;
  label?: string;
}
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function goalLine(goal: ChartGoal | undefined, rtl: boolean, vertical = false);
```

Source: `packages/react-charts/src/parts.tsx`

```tsx
export function useMeasure(enabled: boolean, data: readonly ChartRow[], x: string, value: (row: ChartRow) => number, format: (value: number) => string, locale?: string);
```

Source: `packages/react-charts/src/RadarChart.tsx`

```tsx
export interface RadarChartProps extends ChartBaseProps {
  /** One row for each axis. Five to eight axes read well. */
  data: readonly ChartRow[];
  /** Field with the name of each axis. */
  axis: string;
  /** Up to three series on the same scale. */
  series: readonly ChartSeries[];
  max?: number;
  /** "outline" leaves the shapes open, which helps when they overlap. */
  variant?: "filled" | "outline";
  grid?: "polygon" | "circle";
  legend?: boolean;
}
```

Source: `packages/react-charts/src/RadarChart.tsx`

```tsx
export function RadarChart({ data, axis, series, max, variant = "filled", grid = "polygon", legend, height = 300, ...frame }: RadarChartProps);
```

Source: `packages/react-charts/src/RangeChart.tsx`

```tsx
export interface RangeChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Fields with the ends of each range. */
  low: string;
  high: string;
  /** Field with a typical value inside the range, such as the median. */
  middle?: string;
  labels?: { low?: string; high?: string; middle?: string };
  color?: ChartColor;
  goal?: ChartGoal;
}
```

Source: `packages/react-charts/src/RangeChart.tsx`

```tsx
export function RangeChart({
  data, x, low, high, middle, labels, color, goal, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: RangeChartProps);
```

Source: `packages/react-charts/src/RankChart.tsx`

```tsx
export interface RankItem extends ChartSlice {
  /** Drawn before the name, for example an Avatar, Flag or icon. */
  media?: ReactNode;
}
```

Source: `packages/react-charts/src/RankChart.tsx`

```tsx
export interface RankChartProps extends Omit<ChartBaseProps, "height"> {
  data: readonly RankItem[];
  /** How many rows to show, largest first. */
  limit?: number;
  /** One color for all rows, unless a row has its own. */
  color?: ChartColor;
  onSelect?: (item: RankItem) => void;
}
```

Source: `packages/react-charts/src/RankChart.tsx`

```tsx
export function RankChart({ data, limit = 8, color = 1, onSelect, ...frame }: RankChartProps);
```

Source: `packages/react-charts/src/RingChart.tsx`

```tsx
export interface RingChartProps extends ChartBaseProps {
  /** One ring for each item, first item outside. Up to five read well. */
  data: readonly ChartSlice[];
  /** The value of a full ring. */
  max?: number;
  /** Text under the number in the middle. At rest the middle shows the first item. */
  caption?: ReactNode;
  legend?: boolean;
}
```

Source: `packages/react-charts/src/RingChart.tsx`

```tsx
export function RingChart({ data, max = 100, caption, legend = true, ...frame }: RingChartProps);
```

Source: `packages/react-charts/src/SankeyChart.tsx`

```tsx
export interface SankeyChartProps extends ChartBaseProps {
  nodes: readonly SankeyNodeInput[];
  links: readonly SankeyLinkInput[];
}
```

Source: `packages/react-charts/src/SankeyChart.tsx`

```tsx
export function SankeyChart({ nodes, links, height = 320, ...frame }: SankeyChartProps);
```

Source: `packages/react-charts/src/ScatterChart.tsx`

```tsx
export interface ScatterChartProps extends ChartBaseProps, Omit<AxisOptions, "formatLabel" | "hideLabels"> {
  data: readonly ChartRow[];
  /** Numeric fields for the two axes. */
  x: string;
  y: string;
  /** Numeric field for the area of each dot. */
  size?: string;
  /** Field that names each dot in the tooltip. */
  name?: string;
  /** Field that says which group a row belongs to, matched with the `key` of a series. */
  group?: string;
  /** Up to four groups. With more, dots of similar color can no longer be told apart. */
  series: readonly ChartSeries[];
  labels?: { x?: string; y?: string; size?: string };
  formatX?: ChartFormat;
  formatSize?: ChartFormat;
  legend?: boolean;
}
```

Source: `packages/react-charts/src/ScatterChart.tsx`

```tsx
export function ScatterChart({
  data, x, y, size, name, group, series, labels, formatX, formatSize, legend, hideValues, grid, domain, ...frame
}: ScatterChartProps);
```

Source: `packages/react-charts/src/Sparkline.tsx`

```tsx
export interface SparklineProps extends Pick<ChartBaseProps, "format" | "locale" | "className" | "style"> {
  /** What the numbers are, for screen readers. */
  label: string;
  values: readonly number[];
  variant?: "line" | "area" | "bars";
  color?: ChartColor;
  height?: number;
}
```

Source: `packages/react-charts/src/Sparkline.tsx`

```tsx
export function Sparkline({ label, values, variant = "area", color, height = 36, format, locale, className, style }: SparklineProps);
```

Source: `packages/react-charts/src/spring.ts`

```tsx
export function useSpringValues(targets: readonly number[], from?: number): readonly number[];
```

Source: `packages/react-charts/src/StatusChart.tsx`

```tsx
export type StatusLevel = "ok" | "warning" | "down" | "none";
```

Source: `packages/react-charts/src/StatusChart.tsx`

```tsx
export interface StatusPoint {
  /** When it was, as it should be read: "3 Mar" or "14:00". */
  label: string;
  status: StatusLevel;
  detail?: string;
}
```

Source: `packages/react-charts/src/StatusChart.tsx`

```tsx
export interface StatusChartProps extends Omit<ChartBaseProps, "format" | "locale"> {
  data: readonly StatusPoint[];
  names?: Record<StatusLevel, string>;
  /** Text at the two ends under the bars. */
  start?: ReactNode;
  end?: ReactNode;
}
```

Source: `packages/react-charts/src/StatusChart.tsx`

```tsx
export function StatusChart({ data, names = NAMES, start, end, height = 40, ...frame }: StatusChartProps);
```

Source: `packages/react-charts/src/TreemapChart.tsx`

```tsx
export interface TreemapChartProps extends ChartBaseProps {
  data: readonly ChartSlice[];
  /** "scale" shades one hue by value. "categorical" uses the color of each item. */
  coloring?: "scale" | "categorical";
  onSelect?: (item: ChartSlice, index: number) => void;
}
```

Source: `packages/react-charts/src/TreemapChart.tsx`

```tsx
export function TreemapChart({ data, coloring = "scale", onSelect, ...frame }: TreemapChartProps);
```

Source: `packages/react-charts/src/useWidth.ts`

```tsx
export function useWidth<T extends HTMLElement>();
```

Source: `packages/react-charts/src/WaterfallChart.tsx`

```tsx
export interface WaterfallChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Field with the change of each step. Rows with `totalKey` set show the level so far instead. */
  y: string;
  totalKey?: string;
  labels?: { change: string; total: string };
}
```

Source: `packages/react-charts/src/WaterfallChart.tsx`

```tsx
export function WaterfallChart({
  data, x, y, totalKey, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: WaterfallChartProps);
```

## Source files

- `packages/react-charts/src/AreaChart.tsx`
- `packages/react-charts/src/BarChart.tsx`
- `packages/react-charts/src/CandlestickChart.tsx`
- `packages/react-charts/src/ChartCard.tsx`
- `packages/react-charts/src/ChartFrame.tsx`
- `packages/react-charts/src/Charts.css`
- `packages/react-charts/src/Charts.tokens.css`
- `packages/react-charts/src/ChartTooltip.tsx`
- `packages/react-charts/src/ChartValue.tsx`
- `packages/react-charts/src/color.ts`
- `packages/react-charts/src/context.ts`
- `packages/react-charts/src/DonutChart.tsx`
- `packages/react-charts/src/FunnelChart.tsx`
- `packages/react-charts/src/GaugeChart.tsx`
- `packages/react-charts/src/HeatmapChart.tsx`
- `packages/react-charts/src/index.ts`
- `packages/react-charts/src/LineChart.tsx`
- `packages/react-charts/src/LiveChart.tsx`
- `packages/react-charts/src/marks.tsx`
- `packages/react-charts/src/parts.tsx`
- `packages/react-charts/src/RadarChart.tsx`
- `packages/react-charts/src/RangeChart.tsx`
- `packages/react-charts/src/RankChart.tsx`
- `packages/react-charts/src/RingChart.tsx`
- `packages/react-charts/src/SankeyChart.tsx`
- `packages/react-charts/src/ScatterChart.tsx`
- `packages/react-charts/src/Sparkline.tsx`
- `packages/react-charts/src/spring.ts`
- `packages/react-charts/src/StatusChart.tsx`
- `packages/react-charts/src/TreemapChart.tsx`
- `packages/react-charts/src/useWidth.ts`
- `packages/react-charts/src/WaterfallChart.tsx`
- `packages/react-charts/package.json`
