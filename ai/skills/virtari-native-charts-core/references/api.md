# @virtari-packages/native-charts-core API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ChartColor` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `ChartSeries` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `ChartFormat` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `ChartRow` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `ChartSlice` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `SankeyNodeInput` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `SankeyLinkInput` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/types.ts`.
- `ChartSpring` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/motion.ts`.
- `springEase` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/motion.ts`.
- `staggered` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/motion.ts`.
- `CHART_MOTION` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/motion.ts`.
- `mix` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/motion.ts`.
- `createFormatter` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/format.ts`.
- `seriesLabel` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/format.ts`.
- `relativeChange` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/format.ts`.
- `formatChange` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/format.ts`.
- `toNumber` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/format.ts`.
- `CHART_MARKS` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `Corners` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `roundedRect` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `WaterfallStep` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `toWaterfall` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `heatLevel` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `funnelPath` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `polar` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `resolveSankey` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `HeatCell` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `CalendarDay` (type) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `toCalendar` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/geometry.ts`.
- `describeSeries` (export) from `@virtari-packages/native-charts-core`; source: `native/packages/native-charts-core/src/describe.ts`.

## Source type declarations

Source: `native/packages/native-charts-core/src/describe.ts`

```tsx
export function describeSeries(
  rows: readonly ChartRow[],
  x: string,
  series: readonly ChartSeries[],
  format: (value: number) => string,
): string;
```

Source: `native/packages/native-charts-core/src/format.ts`

```tsx
export function createFormatter(format: ChartFormat = "number", locale?: string): (value: number) => string;
```

Source: `native/packages/native-charts-core/src/format.ts`

```tsx
export function relativeChange(from: number, to: number): number | null;
```

Source: `native/packages/native-charts-core/src/format.ts`

```tsx
export function formatChange(change: number | null, locale?: string): string;
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export type Corners = readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number];
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function roundedRect(x: number, y: number, width: number, height: number, corners: Corners): string;
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export interface WaterfallStep {
  label: string;
  start: number;
  end: number;
  /** The change, or the level when `total` is true. */
  value: number;
  total: boolean;
}
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function toWaterfall(rows: readonly ChartRow[], x: string, y: string, totalKey = "total"): WaterfallStep[];
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function heatLevel(value: number, max: number): 0 | 1 | 2 | 3 | 4 | 5;
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function funnelPath(values: readonly number[], length: number, thickness: number, vertical = false): string;
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function polar(cx: number, cy: number, radius: number, degrees: number): [x: number, y: number];
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function resolveSankey(nodes: readonly SankeyNodeInput[], links: readonly SankeyLinkInput[]);
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export interface HeatCell {
  row: string;
  column: string;
  value: number;
}
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export interface CalendarDay {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  value: number;
}
```

Source: `native/packages/native-charts-core/src/geometry.ts`

```tsx
export function toCalendar(days: readonly CalendarDay[], { weekStart = 1, locale }: { weekStart?: 0 | 1 | 6; locale?: string } = {});
```

Source: `native/packages/native-charts-core/src/motion.ts`

```tsx
export type ChartSpring = keyof typeof SPRINGS;
```

Source: `native/packages/native-charts-core/src/motion.ts`

```tsx
export function springEase(name: ChartSpring): (t: number) => number;
```

Source: `native/packages/native-charts-core/src/motion.ts`

```tsx
export function staggered(t: number, index: number, count: number, overlap = 0.55): number;
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "positive" | "negative" | "neutral" | (string & {});
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export interface ChartSeries {
  /** Field of each row that holds this series. */
  key: string;
  /** Name shown in the legend, tooltip and table. Defaults to `key`. */
  label?: string;
  /** Defaults to the position in the list. Set it when series can be filtered out, so colors stay put. */
  color?: ChartColor;
  /** For a target, plan or previous period. */
  dashed?: boolean;
}
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export type ChartFormat =
  | "number"
  | "compact"
  | "percent"
  | (Intl.NumberFormatOptions & { currency?: string })
  | ((value: number) => string);
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export type ChartRow = Record<string, unknown>;
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export interface ChartSlice {
  key: string;
  label?: string;
  value: number;
  color?: ChartColor;
}
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export interface SankeyNodeInput {
  key: string;
  label?: string;
  color?: ChartColor;
}
```

Source: `native/packages/native-charts-core/src/types.ts`

```tsx
export interface SankeyLinkInput {
  source: string;
  target: string;
  value: number;
}
```

## Source files

- `native/packages/native-charts-core/src/describe.ts`
- `native/packages/native-charts-core/src/format.ts`
- `native/packages/native-charts-core/src/geometry.ts`
- `native/packages/native-charts-core/src/index.ts`
- `native/packages/native-charts-core/src/motion.ts`
- `native/packages/native-charts-core/src/types.ts`
- `native/packages/native-charts-core/package.json`
