import { createFormatter, describeSeries, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { useMemo } from "react";
import { CartesianPlot, extentOf, seriesRows, seriesTable, type AxisOptions, type ChartGoal } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartSurface } from "./Charts.tokens";
import { BandMark, CurveMark } from "./marks";
import type { ChartCurve } from "./shapes";

export interface AreaChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** "stacked" adds the series up, "share" shows each as part of 100%. */
  layout?: "overlap" | "stacked" | "share";
  legend?: boolean;
  goal?: ChartGoal;
  /** Two fingers on the plot read the change between them. */
  measure?: boolean;
}

export function AreaChart({
  data, x, series, curve = "smooth", layout = "overlap", legend, goal, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: AreaChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const stacked = layout !== "overlap";
  const sum = (row: ChartRow, keys: readonly ChartSeries[]) => keys.reduce((total, s) => total + (toNumber(row[s.key]) || 0), 0);
  const lead = (row: ChartRow, keys: readonly ChartSeries[]) => (stacked ? sum(row, keys) : toNumber(row[keys[0]?.key ?? ""]));

  return (
    <ChartFrame
      {...frame} kind="area" series={series} legend={legend}
      table={seriesTable(data, x, series, frame.format, frame.locale)}
      summary={describeSeries(data, x, series, write)}
    >
      {(state) => {
        const shown = state.visible.map((s) => s.series);
        const level = data.map(() => 0);
        const lists = state.visible.map((s) => {
          const floor = [...level];
          const values = data.map((row, i) => {
            const value = toNumber(row[s.series.key]);
            if (!stacked) return value;
            level[i]! += (value || 0) / (layout === "share" ? sum(row, shown) || 1 : 1);
            return level[i]!;
          });
          return { ...s, floor, values };
        });
        return (
          <CartesianPlot
            state={state} data={data} x={x} layout="point" cursor="line" goal={goal}
            {...{ hideValues, hideLabels, grid, formatLabel, domain }}
            writeValue={layout === "share" ? percent : undefined}
            extent={layout === "share" ? [0, 1] : extentOf(lists.flatMap((s) => s.values))}
            dots={lists} tops={data.map((_, i) => extentOf(lists.map((s) => s.values[i]!))[1])}
            rows={(row) => {
              const rows = seriesRows(state, stacked ? "stack" : "given")(row);
              if (layout !== "share") return rows;
              const total = sum(row, shown);
              return rows.map((r) => ({ ...r, value: `${r.value} · ${percent(total ? (toNumber(row[r.key]) || 0) / total : 0)}` }));
            }}
            value={(row) => lead(row, shown)}
            measure={measure ? { value: (row) => lead(row, series), write, locale: frame.locale } : undefined}
          >
            {({ box, at, y }) => {
              const xs = data.map((_, i) => at(i));
              const shared = { box, xs, curve, rtl: state.rtl };
              return (
                <>
                  {lists.map((s) => (
                    <BandMark key={`fill-${s.series.key}`} {...shared} ys={s.values.map(y)} floor={s.floor.map(y)} color={s.color} from={stacked ? 0.62 : 0.32} to={stacked ? 0.28 : 0.02} />
                  ))}
                  {lists.map((s) => <CurveMark key={s.series.key} {...shared} ys={s.values.map(y)} color={s.color} dashed={s.series.dashed} surface={chartSurface(state.theme)} />)}
                </>
              );
            }}
          </CartesianPlot>
        );
      }}
    </ChartFrame>
  );
}
