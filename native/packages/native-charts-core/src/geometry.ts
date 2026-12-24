/* Generated from packages/charts-core/src. Do not edit. */
import type { ChartRow, SankeyLinkInput, SankeyNodeInput } from "./types";
import { toNumber } from "./format";

/** Sizes in pixels, the same on web and native. */
export const CHART_MARKS = {
  line: 2.5,
  dot: 4,
  activeDot: 5.5,
  ring: 2.5,
  barRadius: 6,
  barMax: 40,
  gap: 2,
  grid: 1,
  dash: "5 5",
  dim: 0.22,
  height: 260,
} as const;

export type Corners = readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number];

export function roundedRect(x: number, y: number, width: number, height: number, corners: Corners): string {
  if (!(width > 0) || !(height > 0)) return "";
  const limit = Math.min(width, height) / 2;
  const [tl, tr, br, bl] = corners.map((r) => Math.min(r, limit)) as unknown as Corners;
  return (
    `M${x + tl},${y}H${x + width - tr}A${tr},${tr} 0 0 1 ${x + width},${y + tr}` +
    `V${y + height - br}A${br},${br} 0 0 1 ${x + width - br},${y + height}` +
    `H${x + bl}A${bl},${bl} 0 0 1 ${x},${y + height - bl}V${y + tl}A${tl},${tl} 0 0 1 ${x + tl},${y}Z`
  );
}

export interface WaterfallStep {
  label: string;
  start: number;
  end: number;
  /** The change, or the level when `total` is true. */
  value: number;
  total: boolean;
}

/** Running totals. A row whose `totalKey` field is true shows the level reached so far. */
export function toWaterfall(rows: readonly ChartRow[], x: string, y: string, totalKey = "total"): WaterfallStep[] {
  let level = 0;
  return rows.map((row) => {
    const label = String(row[x] ?? "");
    if (row[totalKey]) return { label, start: 0, end: level, value: level, total: true };
    const value = toNumber(row[y]) || 0;
    const start = level;
    level += value;
    return { label, start, end: level, value, total: false };
  });
}

/** Level 0 is no data or zero; 1 to 5 split the rest of the range evenly. */
export function heatLevel(value: number, max: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (!(value > 0) || !(max > 0)) return 0;
  return Math.min(5, Math.max(1, Math.ceil((value / max) * 5))) as 1 | 2 | 3 | 4 | 5;
}

/** Outline of a funnel that flows along `length`, with each stage's thickness joined by soft curves. */
export function funnelPath(values: readonly number[], length: number, thickness: number, vertical = false): string {
  "worklet";
  if (!values.length || !(length > 0)) return "";
  const max = Math.max(...values, 1e-9);
  const step = length / values.length;
  const half = values.map((v) => Math.max((v / max) * thickness, 2) / 2);
  const mid = thickness / 2;
  const p = (along: number, across: number) => (vertical ? `${across},${along}` : `${along},${across}`);
  let forward = `M${p(0, mid - half[0]!)}`;
  let back = "";
  values.forEach((_, i) => {
    const h = half[i]!;
    const next = half[i + 1];
    const from = (i + 0.7) * step;
    const to = (i + 1.12) * step;
    if (next === undefined) {
      forward += `L${p(length, mid - h)}L${p(length, mid + h)}`;
      return;
    }
    const middle = (from + to) / 2;
    forward += `L${p(from, mid - h)}C${p(middle, mid - h)} ${p(middle, mid - next)} ${p(to, mid - next)}`;
    back = `L${p(to, mid + next)}C${p(middle, mid + next)} ${p(middle, mid + h)} ${p(from, mid + h)}` + back;
  });
  return `${forward}${back}L${p(0, mid + half[0]!)}Z`;
}

/** Point on a circle; 0 degrees is up and angles grow clockwise. */
export function polar(cx: number, cy: number, radius: number, degrees: number): [x: number, y: number] {
  "worklet";
  const a = ((degrees - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
}

/** Resolves node keys to indexes, and drops links that name a missing node or carry nothing. */
export function resolveSankey(nodes: readonly SankeyNodeInput[], links: readonly SankeyLinkInput[]) {
  const index = new Map(nodes.map((node, i) => [node.key, i]));
  return links.flatMap((link) => {
    const source = index.get(link.source);
    const target = index.get(link.target);
    return source === undefined || target === undefined || !(link.value > 0) ? [] : [{ source, target, value: link.value }];
  });
}

export interface HeatCell {
  row: string;
  column: string;
  value: number;
}

export interface CalendarDay {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  value: number;
}

/** Lays days out as weeks (columns) by weekday (rows), for an activity calendar. */
export function toCalendar(days: readonly CalendarDay[], { weekStart = 1, locale }: { weekStart?: 0 | 1 | 6; locale?: string } = {}) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const DAY = 86_400_000;
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const rows = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(Date.UTC(2024, 0, 7 + weekStart + i))));
  if (!sorted.length) return { rows, columns: [], columnLabels: {}, cells: [] as HeatCell[] };
  const time = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
  const offset = (t: number) => (new Date(t).getUTCDay() - weekStart + 7) % 7;
  const first = time(sorted[0]!.date);
  const origin = first - offset(first) * DAY;
  const columns: string[] = [];
  const columnLabels: Record<string, string> = {};
  const last = time(sorted[sorted.length - 1]!.date);
  let previous = "";
  for (let t = origin; t <= last; t += 7 * DAY) {
    const key = new Date(t).toISOString().slice(0, 10);
    columns.push(key);
    const label = month.format(new Date(Math.max(t, first)));
    columnLabels[key] = label === previous ? "" : label;
    previous = label;
  }
  /* A month that starts just before the next one has no room for its name. */
  if (columns[0] && (columnLabels[columns[1] ?? ""] || columnLabels[columns[2] ?? ""])) columnLabels[columns[0]] = "";
  const cells = sorted.map((day) => {
    const t = time(day.date);
    const w = offset(t);
    return { row: rows[w]!, column: new Date(t - w * DAY).toISOString().slice(0, 10), value: day.value };
  });
  return { rows, columns, columnLabels, cells };
}
