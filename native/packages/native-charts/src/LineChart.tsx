import { createFormatter, describeSeries, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { useMemo } from "react";
import { CartesianPlot, extentOf, seriesRows, seriesTable, type AxisOptions, type ChartGoal } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartSurface } from "./Charts.tokens";
import { BandMark, CurveMark } from "./marks";
import type { ChartCurve } from "./shapes";

export type { ChartCurve } from "./shapes";

export interface ChartForecast {
  /** The x value of the last measured point. Later points are drawn dashed. */
  from: string;
  /** Fields that hold the low and high end of the expected range of the first series. */
  low?: string;
  high?: string;
  label?: string;
}

export interface LineChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  /** Field with the category or date of each row. */
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** Marks every point, for short series where each reading matters. */
  dots?: boolean;
  /** Fades the color of each solid series under its line. Best with one. */
  fill?: boolean;
  legend?: boolean;
  goal?: ChartGoal;
  forecast?: ChartForecast;
  /** Two fingers on the plot read the change of the first series between them. */
  measure?: boolean;
}

export function LineChart({
  data, x, series, curve = "smooth", dots, fill, legend, goal, forecast, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: LineChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const cut = forecast ? data.findIndex((row) => String(row[x]) === forecast.from) : -1;
  const { low, high } = forecast ?? {};
  const lead = series[0]?.key ?? "";

  return (
    <ChartFrame
      {...frame} kind="line" series={series} legend={legend}
      table={seriesTable(data, x, series, frame.format, frame.locale)}
      summary={describeSeries(data, x, series, write)}
    >
      {(state) => {
        const fan = !!low && !!high && cut >= 0 && state.visible.some((s) => s.index === 0);
        const lists = state.visible.map((s) => ({ ...s, values: data.map((row) => toNumber(row[s.series.key])) }));
        const fanLow = fan ? data.map((row, i) => (i < cut ? NaN : toNumber(row[low] ?? row[lead]))) : [];
        const fanHigh = fan ? data.map((row, i) => (i < cut ? NaN : toNumber(row[high] ?? row[lead]))) : [];
        return (
          <CartesianPlot
            state={state} data={data} x={x} layout="point" cursor="line" goal={goal}
            {...{ hideValues, hideLabels, grid, formatLabel, domain }}
            extent={extentOf([...lists.flatMap((s) => s.values), ...fanLow, ...fanHigh])}
            dots={lists} tops={data.map((_, i) => extentOf(lists.map((s) => s.values[i]!))[1])}
            rows={seriesRows(state)}
            title={(label, _, i) => (cut >= 0 && i > cut && forecast?.label ? `${label} · ${forecast.label}` : label)}
            value={(row) => toNumber(row[state.visible[0]?.series.key ?? ""])}
            measure={measure ? { value: (row) => toNumber(row[lead]), write, locale: frame.locale } : undefined}
          >
            {({ box, at, y }) => {
              const xs = data.map((_, i) => at(i));
              const shared = { box, xs, curve, rtl: state.rtl };
              const surface = chartSurface(state.theme);
              return (
                <>
                  {fan && <BandMark {...shared} ys={fanHigh.map(y)} floor={fanLow.map(y)} color={state.visible[0]!.color} from={0.14} to={0.14} />}
                  {fill && lists.filter((s) => !s.series.dashed).map((s) => (
                    <BandMark key={`fill-${s.series.key}`} {...shared} ys={s.values.map(y)} floor={s.values.map(() => y(0))} color={s.color} from={0.26} to={0} />
                  ))}
                  {lists.map((s) => (
                    <CurveMark
                      key={s.series.key} {...shared} color={s.color} dashed={s.series.dashed} dots={dots} surface={surface}
                      ys={s.values.map((v, i) => (cut >= 0 && i > cut ? NaN : y(v)))}
                    />
                  ))}
                  {cut >= 0 && lists.map((s) => (
                    <CurveMark key={`${s.series.key}-forecast`} {...shared} color={s.color} dashed surface={surface} ys={s.values.map((v, i) => (i < cut ? NaN : y(v)))} />
                  ))}
                </>
              );
            }}
          </CartesianPlot>
        );
      }}
    </ChartFrame>
  );
}
