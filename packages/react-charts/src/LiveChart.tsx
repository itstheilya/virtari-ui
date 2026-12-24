import { CHART_MARKS, createFormatter, mix, seriesLabel, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/charts-core";
import { Button } from "@virtari-packages/react-button";
import { IconPlayerPause, IconPlayerPlay } from "@virtari-packages/react-icons";
import { useId, useMemo, useState } from "react";
import { Area, ComposedChart, matchByDataKey, type AnimationInterpolateFn, type AreaPointItem, type CartesianLayout } from "recharts";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { FadeGradient } from "./marks";
import { ActiveReporter, Axes, GlidingDot, PlotTooltip, goalLine, seriesRows, seriesTable, type AxisOptions, type ChartGoal } from "./parts";

export interface LiveChartProps extends ChartBaseProps, AxisOptions {
  /** Append new rows at the end. Only the last `points` rows are drawn. */
  data: readonly ChartRow[];
  /** Field with a value that is unique to each row, such as a time. */
  x: string;
  series: readonly ChartSeries[];
  points?: number;
  /** Milliseconds between new rows. The plot scrolls at this pace, so it never stops and starts. */
  interval?: number;
  goal?: ChartGoal;
  labels?: { pause: string; resume: string };
}

const LABELS = { pause: "Pause live updates", resume: "Resume live updates" };

/** The newest point leaves from where the line ended, so the line grows instead of jumping. */
const grow: AnimationInterpolateFn<AreaPointItem, CartesianLayout> = (items, t) => {
  if (!items) return [];
  let end: number | undefined;
  return items.flatMap((item) => {
    if (item.status === "removed") return [];
    if (item.status === "matched") {
      end = item.prev.y ?? end;
      return [{ ...item.next, x: mix(item.prev.x ?? 0, item.next.x ?? 0, t), y: mix(item.prev.y ?? 0, item.next.y ?? 0, t) }];
    }
    return [{ ...item.next, y: end === undefined || item.next.y == null ? item.next.y : mix(end, item.next.y, t) }];
  });
};

/** A plot that scrolls as data arrives. It holds still while someone reads it, and it can be paused. */
export function LiveChart({
  data, x, series, points = 30, interval = 1000, goal, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, onActiveChange, ...frame
}: LiveChartProps) {
  const id = useId();
  const [frozen, setFrozen] = useState<readonly ChartRow[] | null>(null);
  const [paused, setPaused] = useState(false);
  const live = useMemo(() => data.slice(-points), [data, points]);
  const rows = frozen ?? live;
  const matchBy = useMemo(() => matchByDataKey(x), [x]);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const latest = live[live.length - 1];
  const last = rows.length - 1;

  return (
    <div
      className="vds-chart-live"
      onPointerEnter={() => !paused && setFrozen(live)}
      onPointerLeave={() => !paused && setFrozen(null)}
    >
      <Button
        className="vds-chart-live-toggle"
        variant="ghost" color="contrast" size="sm" iconOnly aria-label={paused ? labels.resume : labels.pause}
        onClick={() => {
          setPaused(!paused);
          setFrozen(paused ? null : live);
        }}
      >
        {paused ? <IconPlayerPlay size={16} aria-hidden="true" /> : <IconPlayerPause size={16} aria-hidden="true" />}
      </Button>
      <ChartFrame
        {...frame}
        kind="live"
        onActiveChange={onActiveChange}
        series={series.map((s) => ({ ...s, value: latest ? write(toNumber(latest[s.key])) : undefined }))}
        legend
        table={seriesTable(rows, x, series, frame.format, frame.locale)}
      >
        {(state) => (
          <ComposedChart responsive width="100%" height={state.height} data={rows as ChartRow[]} margin={{ top: 12, right: 14, bottom: 0, left: 4 }}>
            <Axes x={x} rtl={state.rtl} format={state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
            <defs>{state.visible.map((s) => <FadeGradient key={s.index} id={`${id}${s.index}`} color={s.color} from={0.24} to={0} />)}</defs>
            {goalLine(goal, state.rtl)}
            {state.visible.map((s) => (
              <Area
                key={s.series.key}
                className="vds-chart-series"
                dataKey={s.series.key}
                name={seriesLabel(s.series)}
                type="monotone"
                stroke={s.color}
                strokeWidth={CHART_MARKS.line}
                fill={`url(#${id}${s.index})`}
                fillOpacity={1}
                opacity={state.dim(s.series.key) ? CHART_MARKS.dim : 1}
                animationBegin={0}
                animationDuration={interval}
                animationEasing="linear"
                animationMatchBy={matchBy}
                animationInterpolateFn={grow}
                dot={(dot: { cx?: number; cy?: number; index?: number }) =>
                  dot.index === last && dot.cy != null ? (
                    <circle key="end" className="vds-chart-end-dot" cx={dot.cx} cy={dot.cy} r={CHART_MARKS.dot} fill={s.color} />
                  ) : <g key={dot.index} />}
                activeDot={(dot: { cx?: number; cy?: number }) => <GlidingDot cx={dot.cx} cy={dot.cy} color={s.color} />}
              />
            ))}
            <PlotTooltip cursor="line" data={rows} rows={seriesRows(state)} title={(label) => (formatLabel ? formatLabel(label) : label)} />
            <ActiveReporter data={rows} onActive={state.setActive} value={(row) => toNumber(row[state.visible[0]?.series.key ?? ""])} />
          </ComposedChart>
        )}
      </ChartFrame>
    </div>
  );
}
