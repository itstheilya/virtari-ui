import { CHART_MARKS, CHART_MOTION, createFormatter, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { useReducedMotion } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { withAlpha } from "@virtari-packages/native-utils";
import IconPlayerPause from "@tabler/icons-react-native/IconPlayerPause";
import IconPlayerPlay from "@tabler/icons-react-native/IconPlayerPlay";
import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { Easing, ReduceMotion, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { Group, LinearGradient, Path, Skia, vec } from "react-native-skia";
import { scheduleOnUI } from "react-native-worklets";
import { CartesianPlot, extentOf, seriesRows, seriesTable, type AxisOptions, type Box, type ChartGoal } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartSurface, useChartStyles } from "./Charts.tokens";
import type { ActivePoint } from "./context";
import { EndDot } from "./marks";
import { useGlide } from "./motion";
import { curvePath, heightAt } from "./shapes";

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

/** A plot that scrolls as data arrives. It holds still while someone reads it, and it can be paused. */
export function LiveChart({
  data, x, series, points = 30, interval = 1000, goal, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, onActiveChange, ...frame
}: LiveChartProps) {
  const styles = useChartStyles();
  const reduced = useReducedMotion();
  const [held, setHeld] = useState<readonly ChartRow[] | null>(null);
  const [paused, setPaused] = useState(false);
  const source = held ?? data;
  const rows = useMemo(() => source.slice(-points), [source, points]);
  const before = source[source.length - points - 1];
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const latest = data[data.length - 1];
  const newest = rows[rows.length - 1]?.[x];

  /* Counts rows as they pass, so an axis label stays with its row while both scroll. */
  const passed = useRef({ rows, offset: 0 });
  if (passed.current.rows !== rows) {
    const first = passed.current.rows.findIndex((row) => row[x] === rows[0]?.[x]);
    passed.current = { rows, offset: passed.current.offset + (first < 0 ? passed.current.rows.length : first) };
  }

  const shift = useSharedValue(0);
  const started = useRef(false);
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    if (reduced || held) {
      shift.value = withTiming(0, { duration: reduced ? 0 : 160, reduceMotion: ReduceMotion.Never });
      return;
    }
    shift.value = 1;
    shift.value = withTiming(0, { duration: interval, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
  }, [newest, held, reduced, interval, shift]);

  const report = (point: ActivePoint | null) => {
    if (!paused) setHeld((now) => (point ? now ?? data : null));
    onActiveChange?.(point);
  };

  return (
    <View>
      <View style={styles.liveToggle}>
        <Button
          variant="ghost" color="contrast" size="sm" iconOnly accessibilityLabel={paused ? labels.resume : labels.pause}
          onPress={() => {
            setPaused(!paused);
            setHeld(paused ? null : data);
          }}
        >
          <Icon icon={paused ? IconPlayerPlay : IconPlayerPause} />
        </Button>
      </View>
      <ChartFrame
        {...frame} kind="live" legend onActiveChange={report}
        series={series.map((s) => ({ ...s, value: latest ? write(toNumber(latest[s.key])) : undefined }))}
        table={seriesTable(rows, x, series, frame.format, frame.locale)}
      >
        {(state) => {
          const lists = state.visible.map((s) => ({ ...s, values: rows.map((row) => toNumber(row[s.series.key])) }));
          return (
            <CartesianPlot
              state={state} data={rows} x={x} layout="point" cursor="line" goal={goal} slide={{ shift, offset: passed.current.offset }}
              {...{ hideValues, hideLabels, grid, formatLabel, domain }}
              extent={extentOf(lists.flatMap((s) => s.values))} dots={held ? lists : []} tops={rows.map((_, i) => extentOf(lists.map((s) => s.values[i]!))[1])}
              rows={seriesRows(state)} value={(row) => toNumber(row[state.visible[0]?.series.key ?? ""])}
            >
              {({ box, y, count }) => lists.map((s) => (
                <Tape
                  key={s.series.key} box={box} rtl={state.rtl} shift={shift} count={count} color={s.color} surface={chartSurface(state.theme)}
                  low={y(0)} high={y(1)} values={[before ? toNumber(before[s.series.key]) : NaN, ...s.values]} still={!!held}
                />
              ))}
            </CartesianPlot>
          );
        }}
      </ChartFrame>
    </View>
  );
}

interface TapeProps {
  box: Box; rtl: boolean; shift: SharedValue<number>; count: number; color: string; surface: string; values: readonly number[]; still: boolean;
  /** Where 0 and 1 sit on the value axis. They glide when the axis finds a new range. */
  low: number; high: number;
}

/** One series that slides under a fixed window. The dot rides the line at the reading edge. */
function Tape({ box, rtl, shift, count, color, surface, values, still, low, high }: TapeProps) {
  const zero = useGlide(low, CHART_MOTION.update);
  const one = useGlide(high, CHART_MOTION.update);
  const tape = useSharedValue(values);
  const key = values.join();
  useEffect(() => {
    scheduleOnUI(() => {
      "worklet";
      tape.value = values;
    });
  // The key stands for the values.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tape]);
  const step = count > 1 ? box.width / (count - 1) : 0;
  const points = useDerivedValue(() => {
    const unit = one.value - zero.value;
    const xs: number[] = [];
    const ys: number[] = [];
    tape.value.forEach((value, i) => {
      const along = (i - 1 + shift.value) * step;
      xs.push(rtl ? box.left + box.width - along : box.left + along);
      ys.push(box.top + (zero.value + value * unit) * box.height);
    });
    return { xs, ys };
  });
  const line = useDerivedValue(() => curvePath(points.value.xs, points.value.ys, "smooth"));
  const area = useDerivedValue(() => curvePath(points.value.xs, points.value.ys, "smooth", points.value.xs.map(() => box.top + box.height)));
  const edge = rtl ? box.left : box.left + box.width;
  const dotY = useDerivedValue(() => heightAt(points.value.xs.slice(1), points.value.ys.slice(1), edge));
  const clip = Skia.XYWHRect(box.left, 0, box.width, box.top + box.height + 2);
  return (
    <>
      <Group clip={clip}>
        <Path path={area}>
          <LinearGradient start={vec(0, box.top)} end={vec(0, box.top + box.height)} colors={[withAlpha(color, 0.24), withAlpha(color, 0)]} />
        </Path>
        <Path path={line} style="stroke" strokeWidth={CHART_MARKS.line} strokeJoin="round" color={color} />
      </Group>
      {!still && <EndDot x={edge} y={dotY} r={CHART_MARKS.dot} color={color} surface={surface} />}
    </>
  );
}
