import type { ChartColor, ChartSeries } from "@virtari-packages/native-charts-core";
import { createStyles, type ColorName, type Theme } from "@virtari-packages/native-core";

const NAMED = new Set<unknown>([1, 2, 3, 4, 5, 6, 7, 8, "positive", "negative", "neutral"]);

/** Theme color for a slot name, or the value itself when it already is a color. */
export function chartColor(theme: Theme, color: ChartColor | undefined, index = 0): string {
  const slot = color ?? (index < 8 ? index + 1 : "neutral");
  if (!NAMED.has(slot)) return String(slot);
  const name = String(slot);
  return theme.color[`chart${name[0]!.toUpperCase()}${name.slice(1)}` as ColorName];
}

export const seriesColor = (theme: Theme, series: ChartSeries, index: number) => chartColor(theme, series.color, index);
export const scaleColor = (theme: Theme, level: 0 | 1 | 2 | 3 | 4 | 5) => theme.color[`chartScale${level}`];

/** The color behind the marks. Rings around dots and gaps between marks use it. */
export const chartSurface = (theme: Theme) => (theme.surface.surface.kind === "solid" ? theme.surface.surface.fill : theme.surface.surface.solid);

/** Geometry in points. What the web shares is in CHART_MARKS of charts-core. */
export const CHART = {
  top: 12,
  end: 12,
  axis: 28,
  axisGap: 8,
  labelGap: 16,
  tipGap: 14,
  tipMin: 112,
  tipMax: 260,
  swatch: 10,
  lineSwatch: { width: 14, height: 3 },
  rankRow: 44,
  heatLabel: 40,
  heatText: 11,
  statusRadius: 3,
  sankeyNode: 10,
  heatGap: 3,
  heatMax: 36,
  keyCell: 12,
  scrollLimit: 320,
} as const;

/** Milliseconds between marks that arrive one after another. */
export const STAGGER = { bubble: 16, cell: 16, bar: 8, flow: 45 } as const;

export const useChartStyles = createStyles((t) => ({
  root: { gap: t.space[4], minWidth: 0 },
  label: { ...t.type("xs"), lineHeight: undefined, color: t.color.textMuted },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: t.space[2], marginStart: -t.space[2], marginVertical: -t.space[1] },
  legendItem: { flexDirection: "row", alignItems: "center", gap: t.space[2], minHeight: t.size.xs, paddingHorizontal: t.space[2] },
  legendLabel: { ...t.type("sm"), color: t.color.textMuted },
  legendOff: { textDecorationLine: "line-through" },
  legendValue: { ...t.type("sm", "medium"), color: t.color.text, fontVariant: ["tabular-nums"] },
  tip: { minWidth: CHART.tipMin, maxWidth: CHART.tipMax, paddingVertical: t.space[2], paddingHorizontal: t.space[3], gap: t.space[1] },
  tipRow: { flexDirection: "row", alignItems: "center", gap: t.space[2] },
  tipTitle: { ...t.type("xs"), color: t.color.textMuted },
  tipLabel: { ...t.type("xs"), color: t.color.textMuted, flexGrow: 1, flexShrink: 1 },
  tipValue: { ...t.type("xs", "semibold"), color: t.color.text, fontVariant: ["tabular-nums"] },
  tipFooter: { borderTopWidth: 1, borderTopColor: t.color.divider, paddingTop: t.space[1] },
  pill: { paddingVertical: t.space[1], paddingHorizontal: t.space[3] },
  caption: { ...t.type("sm"), color: t.color.textMuted },
  headline: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: t.space[3], rowGap: t.space[1] },
  headlineValue: { ...t.type("3xl", "semibold", "tight"), color: t.color.text, letterSpacing: t.tracking.tight * t.fontSize["3xl"] },
  value: { ...t.type("sm", "semibold"), color: t.color.text, fontVariant: ["tabular-nums"] },
  centerValue: { ...t.type("2xl", "semibold", "tight"), color: t.color.text, letterSpacing: t.tracking.tight * t.fontSize["2xl"], textAlign: "center" },
  center: { position: "absolute", start: 0, end: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", gap: t.space[1] },
  centerCaption: { ...t.type("sm"), color: t.color.textMuted, textAlign: "center", maxWidth: 144 },
  delta: { flexDirection: "row", alignItems: "center", gap: t.space[0.5], paddingVertical: t.space[0.5], paddingStart: t.space[1], paddingEnd: t.space[2], borderRadius: t.radius.full, backgroundColor: t.color.surfaceHover },
  deltaText: { ...t.type("xs", "semibold"), fontVariant: ["tabular-nums"] },
  card: { paddingHorizontal: t.space[4], paddingVertical: t.space[4], gap: t.space[4] },
  cardHeader: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", columnGap: t.space[3], rowGap: t.space[2] },
  cardHeading: { flexGrow: 1, flexShrink: 1, flexBasis: 112, gap: t.spacing.labelGap },
  cardActions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.space[2], marginVertical: -t.space[1.5] },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: t.color.divider },
  tableHead: { backgroundColor: t.color.surfaceContainer },
  tableCell: { ...t.type("sm"), color: t.color.text, padding: t.space[2], fontVariant: ["tabular-nums"] },
  tableLabel: { ...t.type("sm", "medium"), color: t.color.textMuted, padding: t.space[2] },
  ends: { flexDirection: "row", justifyContent: "space-between", gap: t.space[3], marginTop: t.space[2] },
  heatKey: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: t.space[0.5], marginTop: t.space[3] },
  markLabel: { ...t.type("xs", "medium"), color: t.color.text, textAlign: "center", fontVariant: ["tabular-nums"] },
  funnelValue: { ...t.type("lg", "semibold"), color: t.color.text, fontVariant: ["tabular-nums"] },
  funnelKept: { paddingVertical: t.space[0.5], paddingHorizontal: t.space[2], borderRadius: t.radius.full, backgroundColor: t.color.surfaceInverse },
  funnelKeptText: { ...t.type("xs", "semibold"), color: t.color.textInverse, fontVariant: ["tabular-nums"] },
  funnelCaption: { ...t.type("xs"), color: t.color.textMuted },
  heatText: { fontFamily: t.type("xs").fontFamily, fontSize: CHART.heatText, color: t.color.textMuted },
  nodeName: { ...t.type("xs", "medium"), color: t.color.text },
  tileName: { ...t.type("sm", "medium") },
  tileValue: { ...t.type("sm"), fontVariant: ["tabular-nums"] },
  tileText: { paddingVertical: t.space[2], paddingHorizontal: t.space[3] },
  rankRow: { flexDirection: "row", alignItems: "center", gap: t.space[3], height: CHART.rankRow, paddingHorizontal: t.space[3]  },
  rankLane: { position: "absolute", start: 0, end: 0, top: 3, bottom: 3, overflow: "hidden" },
  rankName: { ...t.type("sm"), color: t.color.text, flex: 1 },
  liveToggle: { position: "absolute", top: -t.space[1], end: 0, zIndex: 1 },
}));
