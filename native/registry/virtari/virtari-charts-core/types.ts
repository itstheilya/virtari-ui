/* Generated from packages/charts-core/src. Do not edit. */
/** Slots 1 to 8 are identity. `positive` and `negative` are for better and worse only. */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "positive" | "negative" | "neutral" | (string & {});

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

export type ChartFormat =
  | "number"
  | "compact"
  | "percent"
  | (Intl.NumberFormatOptions & { currency?: string })
  | ((value: number) => string);

export type ChartRow = Record<string, unknown>;

export interface ChartSlice {
  key: string;
  label?: string;
  value: number;
  color?: ChartColor;
}

export interface SankeyNodeInput {
  key: string;
  label?: string;
  color?: ChartColor;
}

export interface SankeyLinkInput {
  source: string;
  target: string;
  value: number;
}
