import { CHART_MARKS, createFormatter, toNumber, type ChartFormat, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo } from "react";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Circle, Group, Line, Path, Skia, vec } from "react-native-skia";
import { AxisLabels, extentOf, textWidth, valueScale, type AxisOptions, type Box } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { CHART } from "./Charts.tokens";
import { MarkPlot, useMark } from "./MarkPlot";
import { growth, morphed, useMorph } from "./motion";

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

interface Field { key: string; label: string; write: (value: number) => string }
/** Area of the smallest and the largest dot, and of a dot without a size. */
const AREA = [60, 900] as const;
const PLAIN = 90;
/** How far from a dot a finger still finds it. */
const REACH = 32;

export function ScatterChart({ data, x, y, size, name, group, series, labels, formatX, formatSize, legend, hideValues, grid = true, domain, ...frame }: ScatterChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const writeX = useMemo(() => createFormatter(formatX, frame.locale), [formatX, frame.locale]);
  const writeSize = useMemo(() => createFormatter(formatSize, frame.locale), [formatSize, frame.locale]);
  const fields: Field[] = [
    { key: y, label: labels?.y ?? y, write },
    { key: x, label: labels?.x ?? x, write: writeX },
    ...(size ? [{ key: size, label: labels?.size ?? size, write: writeSize }] : []),
  ];
  const nameOf = (row: ChartRow) => String(row[name ?? group ?? x] ?? "");
  return (
    <ChartFrame
      {...frame} kind="scatter" series={series} legend={legend}
      table={{
        head: ["", ...fields.map((f) => f.label)],
        rows: data.map((row) => [String(row[name ?? group ?? ""] ?? ""), ...fields.map((f) => f.write(toNumber(row[f.key])))]),
      }}
    >
      {(state) => <ScatterPlot data={data} fields={fields} group={group} titled={!!(name ?? group)} nameOf={nameOf} state={state} hideValues={hideValues} grid={grid} domain={domain} />}
    </ChartFrame>
  );
}

function ScatterPlot({ data, fields, group, titled, nameOf, state, hideValues, grid, domain }: {
  data: readonly ChartRow[]; fields: readonly Field[]; group?: string; titled: boolean; nameOf: (row: ChartRow) => string; state: FrameState;
  hideValues?: boolean; grid: boolean; domain?: AxisOptions["domain"];
}) {
  const { theme, rtl, height, visible } = state;
  const [fy, fx, fs] = fields as [Field, Field, Field?];
  const { active, onActive } = useMark(state, (i) => {
    const row = data[i];
    return row ? { label: nameOf(row), value: toNumber(row[fy.key]), row } : null;
  });
  const down = valueScale(extentOf(data.map((row) => toNumber(row[fy.key]))), domain);
  const across = valueScale(extentOf(data.map((row) => toNumber(row[fx.key]))), ["auto", "auto"]);
  const [small, large] = extentOf(fs ? data.map((row) => toNumber(row[fs.key])) : []);
  const shown = new Set(visible.map((s) => s.series.key));
  const spots = data.map((row) => {
    const share = (toNumber(row[fx.key]) - across.min) / (across.max - across.min || 1);
    const weight = fs ? (toNumber(row[fs.key]) - small) / (large - small || 1) : 0;
    const rise = (toNumber(row[fy.key]) - down.min) / (down.max - down.min || 1);
    /* A row without both numbers has no place, so it is not drawn and a finger cannot find it. */
    const placed = Number.isFinite(share) && Number.isFinite(rise);
    return {
      x: placed ? (rtl ? 1 - share : share) : 0, y: placed ? 1 - rise : 0,
      r: placed ? Math.sqrt((fs ? AREA[0] + (AREA[1] - AREA[0]) * (weight || 0) : PLAIN) / Math.PI) : 0,
      on: placed && (!group || shown.has(String(row[group]))),
    };
  });
  const side = hideValues ? [] : down.ticks.map(fy.write);
  const foot = across.ticks.map(fx.write);
  const lead = side.length ? Math.ceil(Math.max(...side.map((text) => textWidth(text, theme.fontSize.xs)))) + 2 + CHART.axisGap : CHART.axisGap;
  const boxOf = (width: number): Box => ({ left: rtl ? CHART.end : lead, top: CHART.top, width: Math.max(0, width - lead - CHART.end), height: Math.max(0, height - CHART.top - CHART.axis) });
  const tickX = (i: number) => { const share = (across.ticks[i]! - across.min) / (across.max - across.min || 1); return rtl ? 1 - share : share; };
  const tickY = down.ticks.map((tick) => 1 - (tick - down.min) / (down.max - down.min || 1));
  const row = active === null ? undefined : data[active];
  const spot = active === null ? undefined : spots[active];

  return (
    <MarkPlot
      state={state} height={height} count={data.length} active={active} onActive={onActive}
      words={row && [nameOf(row), ...fields.map((f) => `${f.label} ${f.write(toNumber(row[f.key]))}`)].join(", ")}
      hit={(px, py, width) => {
        const box = boxOf(width);
        let best: number | null = null;
        let near = REACH;
        spots.forEach((s, i) => {
          const away = Math.hypot(box.left + s.x * box.width - px, box.top + s.y * box.height - py) - s.r;
          if (s.on && away < near) { near = away; best = i; }
        });
        return best;
      }}
      overlay={(width) => {
        const box = boxOf(width);
        return (
          <>
            <AxisLabels box={box} width={width} side={side} foot sideways={false} rtl={rtl} labels={foot} values={side} ticks={tickY} at={tickX} band={1 / Math.max(1, foot.length - 1)} />
            <MarkTip
              tip={row && spot ? { x: box.left + spot.x * box.width, y: box.top + spot.y * box.height - spot.r, title: titled ? nameOf(row) : undefined, rows: fields.map((f) => ({ key: f.key, label: f.label, value: f.write(toNumber(row[f.key])) })) } : null}
              width={width} reduced={state.reduced}
            />
          </>
        );
      }}
    >
      {(width) => {
        const box = boxOf(width);
        return (
          <>
            {grid && !hideValues && tickY.map((share) => <Line key={share} p1={vec(box.left, box.top + share * box.height)} p2={vec(box.left + box.width, box.top + share * box.height)} color={theme.color.chartGrid} strokeWidth={CHART_MARKS.grid} />)}
            {grid && foot.map((text, i) => <Line key={text} p1={vec(box.left + tickX(i) * box.width, box.top)} p2={vec(box.left + tickX(i) * box.width, box.top + box.height)} color={theme.color.chartGrid} strokeWidth={CHART_MARKS.grid} />)}
            {visible.map((s) => {
              const own = spots.filter((_, i) => !group || data[i]![group] === s.series.key);
              return <Bubbles key={s.series.key} box={box} color={s.color} channels={[own.map((o) => o.x), own.map((o) => o.y), own.map((o) => o.r)]} />;
            })}
            {spot && <Circle cx={box.left + spot.x * box.width} cy={box.top + spot.y * box.height} r={spot.r} color={visible.find((s) => !group || s.series.key === row?.[group])?.color ?? "transparent"} opacity={0.75} />}
          </>
        );
      }}
    </MarkPlot>
  );
}

function Bubbles({ box, color, channels }: { box: Box; color: string; channels: number[][] }) {
  const morph = useMorph(channels);
  const opacity = useSharedValue(0);
  useEffect(() => { opacity.value = fadeTo(1, "normal"); }, [opacity]);
  const path = useDerivedValue(() => {
    const [xs, ys, rs] = morphed(morph);
    const builder = Skia.PathBuilder.Make();
    xs!.forEach((share, i) => {
      const r = rs![i]! * growth(morph, i, xs!.length);
      if (r > 0) builder.addCircle(box.left + share * box.width, box.top + ys![i]! * box.height, r);
    });
    return builder.detach();
  });
  return (
    <Group opacity={opacity}>
      <Path path={path} color={color} opacity={0.4} />
      <Path path={path} style="stroke" strokeWidth={1.5} color={color} />
    </Group>
  );
}
