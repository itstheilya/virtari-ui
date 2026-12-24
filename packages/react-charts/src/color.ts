import type { ChartColor, ChartSeries } from "@virtari-packages/charts-core";

const NAMED = new Set<unknown>([1, 2, 3, 4, 5, 6, 7, 8, "positive", "negative", "neutral"]);

/** CSS color for a slot name, or the value itself when it already is a CSS color. */
export function chartColor(color: ChartColor | undefined, index = 0): string {
  const slot = color ?? (index < 8 ? index + 1 : "neutral");
  return NAMED.has(slot) ? `var(--vds-color-chart-${slot})` : String(slot);
}

export const seriesColor = (series: ChartSeries, index: number) => chartColor(series.color, index);
