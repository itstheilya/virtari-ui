import { createFormatter, heatLevel, type HeatCell } from "@virtari-packages/native-charts-core";
import { springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, useState } from "react";
import { PixelRatio, Text, View } from "react-native";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Path, RoundedRect, Skia } from "react-native-skia";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { CHART, chartColor, scaleColor, useChartStyles } from "./Charts.tokens";
import { textWidth } from "./CartesianPlot";
import { MarkPlot, useMark } from "./MarkPlot";
import { growth, morphed, useMorph, type Morph } from "./motion";
import { roundRect } from "./shapes";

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

const LABELS = { less: "Less", more: "More" };
const LEVELS = [0, 1, 2, 3, 4, 5] as const;

export function HeatmapChart({
  rows, columns, cells, columnLabels, variant = "square", max, labels = LABELS, describeCell = (c) => `${c.row}, ${c.column}`, ...frame
}: HeatmapChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const values = useMemo(() => new Map(cells.map((cell) => [`${cell.row}\n${cell.column}`, cell.value])), [cells]);
  const top = max ?? cells.reduce((most, cell) => Math.max(most, cell.value), 0);
  return (
    <ChartFrame
      {...frame} kind="heatmap"
      table={{
        head: ["", ...rows],
        rows: columns.map((c) => [columnLabels?.[c] || c, ...rows.map((r) => { const v = values.get(`${r}\n${c}`); return v === undefined ? "–" : write(v); })]),
      }}
    >
      {(state) => <HeatGrid rows={rows} columns={columns} values={values} max={top} columnLabels={columnLabels} variant={variant} labels={labels} describe={describeCell} state={state} />}
    </ChartFrame>
  );
}

interface Grid { left: number; step: number; row: number; width: number; height: number; radius: number }

function HeatGrid({ rows, columns, values, max, columnLabels, variant, labels, describe, state }: {
  rows: readonly string[]; columns: readonly string[]; values: ReadonlyMap<string, number>; max: number; columnLabels?: Readonly<Record<string, string>>;
  variant: "square" | "dot"; labels: { less: string; more: string }; describe: (cell: { row: string; column: string }) => string; state: FrameState;
}) {
  const styles = useChartStyles();
  const { theme, rtl } = state;
  const [size, setSize] = useState(0);
  const wide = Math.max(1, columns.length);
  const line = CHART.heatText * PixelRatio.getFontScale() * 1.5;
  const layout = (width: number): Grid => {
    const cell = Math.max(0, (width - CHART.heatLabel - wide * CHART.heatGap) / wide);
    const height = Math.min(cell, CHART.heatMax);
    return { left: CHART.heatLabel + CHART.heatGap, step: cell + CHART.heatGap, row: Math.max(height, line * 0.8) + CHART.heatGap, width: cell, height, radius: Math.min(6, height * 0.22) };
  };
  const now = layout(size);
  const height = Math.ceil(now.row * rows.length + line);
  const x = (g: Grid, c: number, width: number) => { const left = g.left + c * g.step; return rtl ? width - left - g.width : left; };
  const cellOf = (index: number) => ({ row: rows[Math.floor(index / wide)]!, column: columns[index % wide]! });
  const valueOf = (index: number) => { const { row, column } = cellOf(index); return values.get(`${row}\n${column}`); };
  const { active, onActive } = useMark(state, (i) => ({ label: describe(cellOf(i)), value: valueOf(i) ?? 0, row: { ...cellOf(i), value: valueOf(i) } }));
  const written = (i: number) => { const value = valueOf(i); return value === undefined ? "–" : state.format(value); };
  /* Every label that has room. Weeks of a calendar already leave most of theirs out. */
  const heads = columns.map((c) => (columnLabels ? columnLabels[c] ?? "" : c));
  /* A month that starts right after the first week would run into the label before it. */
  const crowded = (c: number) => { const next = heads.findIndex((head, i) => i > c && head); return next > 0 && (next - c) * now.step < textWidth(heads[c]!, CHART.heatText) + 4; };
  const every = columnLabels ? 1 : Math.max(1, Math.ceil((Math.max(...heads.map((h) => textWidth(h, CHART.heatText))) + 4) / now.step));

  return (
    <View>
      <MarkPlot
        state={state} height={height} count={rows.length * columns.length} active={active} onActive={onActive} onWidth={setSize}
        words={active === null ? undefined : `${describe(cellOf(active))}, ${written(active)}`}
        hit={(px, py, width) => {
          const g = layout(width);
          const c = Math.floor(((rtl ? width - px : px) - g.left) / g.step);
          const r = Math.floor(py / g.row);
          return c >= 0 && c < wide && r >= 0 && r < rows.length ? r * wide + c : null;
        }}
        overlay={(width) => {
          const g = layout(width);
          const side = rtl ? { right: 0 } : { left: 0 };
          return (
            <>
              {rows.map((row, r) => <Text key={row} numberOfLines={1} style={[styles.heatText, { position: "absolute", maxWidth: CHART.heatLabel, top: r * g.row + (g.row - CHART.heatGap - line) / 2, lineHeight: line }, side]}>{row}</Text>)}
              {heads.map((head, c) => (!head || c % every || (columnLabels && crowded(c)) ? null : (
                <Text key={columns[c]} numberOfLines={1} style={[styles.heatText, { position: "absolute", top: rows.length * g.row, lineHeight: line }, rtl ? { right: g.left + c * g.step } : { left: g.left + c * g.step }]}>{head}</Text>
              )))}
              <MarkTip
                tip={active === null ? null : { x: x(g, active % wide, width) + g.width / 2, y: Math.floor(active / wide) * g.row, title: describe(cellOf(active)), rows: [{ key: "v", label: "", value: written(active) }] }}
                width={width} reduced={state.reduced}
              />
            </>
          );
        }}
      >
        {(width) => {
          const g = layout(width);
          const all = rows.flatMap((_, r) => columns.map((__, c) => {
            const value = valueOf(r * wide + c);
            return { x: x(g, c, width), y: r * g.row + (g.row - CHART.heatGap - g.height) / 2, order: r + c, value, level: value === undefined ? -1 : heatLevel(value, max), share: Math.max(0.08, Math.sqrt(Math.max(0, value ?? 0) / (max || 1))) };
          }));
          const steps = rows.length + wide;
          const spot = active === null ? undefined : all[active];
          return (
            <>
              {variant === "dot"
                ? <Cells cells={all} grid={g} steps={steps} color={chartColor(theme, 1)} dot />
                : [-1, ...LEVELS].map((level) => {
                  const picked = all.filter((cell) => cell.level === level);
                  return picked.length ? <Cells key={level} cells={picked} grid={g} steps={steps} color={level < 0 ? theme.color.chartGrid : scaleColor(theme, level as 0)} outline={level < 0} /> : null;
                })}
              {spot && <ActiveCell key={active} x={spot.x} y={spot.y} grid={g} dot={variant === "dot"} share={spot.share} color={variant === "dot" ? chartColor(theme, 1) : spot.level < 0 ? undefined : scaleColor(theme, spot.level as 0)} ink={theme.color.text} reduced={state.reduced} />}
            </>
          );
        }}
      </MarkPlot>
      {variant === "square" && (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.heatKey, rtl && { flexDirection: "row-reverse", justifyContent: "flex-start" }]}>
          <Text style={styles.label}>{labels.less}</Text>
          <View style={{ flexDirection: rtl ? "row-reverse" : "row", gap: CHART.heatGap, marginHorizontal: theme.space[1] }}>
            {LEVELS.map((level) => <View key={level} style={{ width: CHART.keyCell, height: CHART.keyCell, borderRadius: CHART.heatGap, backgroundColor: scaleColor(theme, level) }} />)}
          </View>
          <Text style={styles.label}>{labels.more}</Text>
        </View>
      )}
    </View>
  );
}

function cellsPath(morph: Morph, orders: readonly number[], steps: number, grid: Grid, dot: boolean, inset: number) {
  "worklet";
  const [xs, ys, shares] = morphed(morph);
  const builder = Skia.PathBuilder.Make();
  xs!.forEach((x, i) => {
    const t = Math.max(0, growth(morph, orders[i] ?? 0, steps));
    const width = grid.width * t - inset * 2;
    const height = grid.height * t - inset * 2;
    if (!(width > 0)) return;
    const cx = x + grid.width / 2;
    const cy = ys![i]! + grid.height / 2;
    if (dot) builder.addCircle(cx, cy, (Math.min(width, height) / 2) * shares![i]!);
    else roundRect(builder, cx - width / 2, cy - height / 2, width, height, [grid.radius, grid.radius, grid.radius, grid.radius]);
  });
  return builder.detach();
}

/** One path for all cells of a level, so a year of days costs six draws. */
function Cells({ cells, grid, steps, color, dot = false, outline = false }: { cells: readonly { x: number; y: number; order: number; share: number }[]; grid: Grid; steps: number; color: string; dot?: boolean; outline?: boolean }) {
  const orders = cells.map((cell) => cell.order);
  const morph = useMorph([cells.map((c) => c.x), cells.map((c) => c.y), cells.map((c) => c.share)]);
  const path = useDerivedValue(() => cellsPath(morph, orders, steps, grid, dot, outline ? 0.5 : 0));
  return outline ? <Path path={path} style="stroke" strokeWidth={1} color={color} /> : <Path path={path} color={color} />;
}

function ActiveCell({ x, y, grid, dot, share, color, ink, reduced }: { x: number; y: number; grid: Grid; dot: boolean; share: number; color?: string; ink: string; reduced: boolean }) {
  const scale = useSharedValue(1);
  useEffect(() => { scale.value = springTo(1.18, "settle", reduced); }, [scale, reduced]);
  const cx = x + grid.width / 2;
  const cy = y + grid.height / 2;
  const box = (grow: number, factor = 1) => {
    "worklet";
    const width = grid.width * scale.value * factor + grow * 2;
    const height = grid.height * scale.value * factor + grow * 2;
    const r = dot ? height / 2 : grid.radius + grow;
    return { rect: { x: cx - width / 2, y: cy - height / 2, width, height }, rx: r, ry: r };
  };
  const fill = useDerivedValue(() => { scale.value; return box(0, dot ? share : 1); });
  const ring = useDerivedValue(() => { scale.value; return box(2); });
  return (
    <>
      {color && <RoundedRect rect={fill} color={color} />}
      <RoundedRect rect={ring} style="stroke" strokeWidth={2} color={ink} />
    </>
  );
}
