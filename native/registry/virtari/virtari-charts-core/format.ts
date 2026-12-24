/* Generated from packages/charts-core/src. Do not edit. */
import type { ChartFormat, ChartSeries } from "./types";

export function createFormatter(format: ChartFormat = "number", locale?: string): (value: number) => string {
  if (typeof format === "function") return format;
  const options: Intl.NumberFormatOptions =
    format === "number"
      ? { maximumFractionDigits: 2 }
      : format === "compact"
        ? { notation: "compact", maximumFractionDigits: 1 }
        : format === "percent"
          ? { style: "percent", maximumFractionDigits: 1 }
          : { ...(format.currency ? { style: "currency" as const } : {}), ...format };
  const formatter = new Intl.NumberFormat(locale, options);
  return (value) => (Number.isFinite(value) ? formatter.format(value) : "–");
}

export const seriesLabel = (series: Pick<ChartSeries, "key" | "label">) => series.label ?? series.key;

/** Relative change, or null when there is no base to compare with. */
export function relativeChange(from: number, to: number): number | null {
  return from ? (to - from) / Math.abs(from) : null;
}

export function formatChange(change: number | null, locale?: string): string {
  if (change === null) return "–";
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(change);
}

export const toNumber = (value: unknown): number => {
  const number = typeof value === "number" ? value : value == null || value === "" ? NaN : Number(value);
  return Number.isFinite(number) ? number : NaN;
};
