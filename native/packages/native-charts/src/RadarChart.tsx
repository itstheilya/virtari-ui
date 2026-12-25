import { CHART_MARKS, createFormatter, describeSeries, polar, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo } from "react";
import { PixelRatio, Text, View } from "react-native";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Circle, DashPathEffect, Path, Skia } from "react-native-skia";
import { extentOf, seriesRows, seriesTable, valueScale } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { chartSurface, useChartStyles } from "./Charts.tokens";
import { MarkPlot, useMark } from "./MarkPlot";
import { entrance, morphed, useMorph } from "./motion";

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

export function RadarChart({ data, axis, series, max, variant = "filled", grid = "polygon", legend, height = 300, ...frame }: RadarChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  return (
    <ChartFrame
      {...frame} height={height} kind="radar" series={series} legend={legend}
      table={seriesTable(data, axis, series, frame.format, frame.locale)} summary={describeSeries(data, axis, series, write)}
    >
      {(state) => <RadarPlot data={data} axis={axis} max={max} filled={variant === "filled"} round={grid === "circle"} state={state} />}
    </ChartFrame>
  );
}

const RINGS = 4;

function RadarPlot({ data, axis, max, filled, round, state }: { data: readonly ChartRow[]; axis: string; max?: number; filled: boolean; round: boolean; state: FrameState }) {
  const styles = useChartStyles();
  const { height, theme, rtl, visible } = state;
  const count = data.length;
  const angle = (i: number) => (i / count) * 360 * (rtl ? -1 : 1);
  const lead = visible[0]?.series.key ?? "";
  const { active, onActive } = useMark(state, (i) => {
    const row = data[i];
    return row ? { label: String(row[axis] ?? ""), value: toNumber(row[lead]), row } : null;
  });
  const scale = valueScale(extentOf([0, ...data.flatMap((row) => visible.map((s) => toNumber(row[s.series.key])))]), [0, max ?? "auto"], RINGS + 1);
  const reach = (value: number) => Math.max(0, (value - scale.min) / (scale.max - scale.min || 1));
  const layout = (width: number) => ({ cx: width / 2, cy: height / 2, radius: Math.max(0, Math.min(width / 2 - 50, (height / 2) * 0.76)) });
  const row = active === null ? undefined : data[active];
  const rows = row && seriesRows(state)(row);

  return (
    <MarkPlot
      state={state} height={height} count={count} active={active} onActive={onActive}
      words={row && rows && [String(row[axis]), ...rows.map((r) => `${r.label} ${r.value}`)].join(", ")}
      hit={(x, y, width) => {
        const { cx, cy, radius } = layout(width);
        if (!count || Math.hypot(x - cx, y - cy) > radius + 40) return null;
        const turn = ((Math.atan2(x - cx, cy - y) * 180) / Math.PI) * (rtl ? -1 : 1);
        return Math.round(((turn + 360) % 360) / (360 / count)) % count;
      }}
      overlay={(width) => {
        const { cx, cy, radius } = layout(width);
        const line = theme.fontSize.xs * PixelRatio.getFontScale() * 1.4;
        const spot = active === null ? null : polar(cx, cy, radius * Math.max(0, ...visible.map((s) => reach(toNumber(row?.[s.series.key]) || 0))), angle(active));
        return (
          <>
            {data.map((item, i) => {
              const [x, y] = polar(cx, cy, radius + 10, angle(i));
              const side = Math.abs(x - cx) < 4 ? 0 : Math.sign(x - cx);
              const wide = side ? (side > 0 ? width - x : x) : 120;
              return (
                <View
                  key={i}
                  style={{ position: "absolute", width: wide, alignItems: side ? (side > 0 ? "flex-start" : "flex-end") : "center", left: side ? (side > 0 ? x : 0) : x - 60, top: side ? y - line / 2 : y < cy ? y - line : y }}
                >
                  <Text numberOfLines={1} style={[styles.label, { lineHeight: line }]}>{String(item[axis] ?? "")}</Text>
                </View>
              );
            })}
            <MarkTip tip={spot && row && rows ? { x: spot[0], y: spot[1], title: String(row[axis]), rows } : null} width={width} reduced={state.reduced} />
          </>
        );
      }}
    >
      {(width) => {
        const { cx, cy, radius } = layout(width);
        const web = Skia.PathBuilder.Make();
        for (let r = 1; r <= RINGS; r++) {
          const size = (radius * r) / RINGS;
          if (round) web.addCircle(cx, cy, size);
          else web.addPoly(data.map((_, i) => { const [x, y] = polar(cx, cy, size, angle(i)); return { x, y }; }), true);
        }
        data.forEach((_, i) => { const [x, y] = polar(cx, cy, radius, angle(i)); web.moveTo(cx, cy).lineTo(x, y); });
        return (
          <>
            <Path path={web.detach()} style="stroke" strokeWidth={1} color={theme.color.chartGrid} />
            {visible.map((s) => (
              <Shape
                key={s.series.key} cx={cx} cy={cy} radius={radius} values={data.map((item) => reach(toNumber(item[s.series.key]) || 0))} color={s.color} surface={chartSurface(theme)}
                filled={filled} dashed={s.series.dashed} rtl={rtl} active={active} reduced={state.reduced}
              />
            ))}
          </>
        );
      }}
    </MarkPlot>
  );
}

function Shape({ cx, cy, radius, values, color, surface, filled, dashed, rtl, active, reduced }: {
  cx: number; cy: number; radius: number; values: number[]; color: string; surface: string; filled: boolean; dashed?: boolean; rtl: boolean; active: number | null; reduced: boolean;
}) {
  const morph = useMorph([values], { easing: "fluid" });
  const points = useDerivedValue(() => {
    const shares = morphed(morph)[0]!;
    return shares.map((share, i) => {
      const [x, y] = polar(cx, cy, radius * share * entrance(morph), (i / shares.length) * 360 * (rtl ? -1 : 1));
      return { x, y };
    });
  });
  const outline = useDerivedValue(() => {
    const builder = Skia.PathBuilder.Make();
    points.value.forEach((p, i) => (i ? builder.lineTo(p.x, p.y) : builder.moveTo(p.x, p.y)));
    return builder.close().detach();
  });
  const dots = useDerivedValue(() => {
    const builder = Skia.PathBuilder.Make();
    points.value.forEach((p) => builder.addCircle(p.x, p.y, 3));
    return builder.detach();
  });
  const pop = useSharedValue(0);
  useEffect(() => {
    if (active === null) pop.value = 0;
    else {
      pop.value = 0.6;
      pop.value = springTo(1, "settle", reduced);
    }
  }, [active, pop, reduced]);
  const spot = useDerivedValue(() => points.value[active ?? 0] ?? { x: 0, y: 0 });
  const outer = useDerivedValue(() => pop.value * (CHART_MARKS.activeDot + 1));
  const inner = useDerivedValue(() => pop.value * (CHART_MARKS.activeDot - 1));
  return (
    <>
      {filled && <Path path={outline} color={color} opacity={0.18} />}
      <Path path={outline} style="stroke" strokeWidth={CHART_MARKS.line} strokeJoin="round" color={color}>{dashed && <DashPathEffect intervals={[5, 5]} />}</Path>
      <Path path={dots} color={color} />
      <Path path={dots} style="stroke" strokeWidth={1.5} color={surface} />
      <Circle c={spot} r={outer} color={surface} />
      <Circle c={spot} r={inner} color={color} />
    </>
  );
}
