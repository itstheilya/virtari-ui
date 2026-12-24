/* Generated from packages/charts-core/src. Do not edit. */
import type { ChartRow, ChartSeries } from "./types";
import { seriesLabel, toNumber } from "./format";

/** One sentence per series for screen readers: first, last, lowest and highest value. */
export function describeSeries(
  rows: readonly ChartRow[],
  x: string,
  series: readonly ChartSeries[],
  format: (value: number) => string,
): string {
  return series
    .map((s) => {
      const points = rows.map((row) => ({ at: String(row[x] ?? ""), value: toNumber(row[s.key]) })).filter((p) => !Number.isNaN(p.value));
      if (!points.length) return `${seriesLabel(s)}: –`;
      const low = points.reduce((a, b) => (b.value < a.value ? b : a));
      const high = points.reduce((a, b) => (b.value > a.value ? b : a));
      const first = points[0]!;
      const last = points[points.length - 1]!;
      return `${seriesLabel(s)}: ${first.at} ${format(first.value)} → ${last.at} ${format(last.value)}, ↓ ${low.at} ${format(low.value)}, ↑ ${high.at} ${format(high.value)}.`;
    })
    .join(" ");
}
