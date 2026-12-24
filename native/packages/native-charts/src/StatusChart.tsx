import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { useEffect, type ReactNode } from "react";
import { Text, View } from "react-native";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Path, RoundedRect, Skia } from "react-native-skia";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { CHART, chartColor, useChartStyles } from "./Charts.tokens";
import { MarkPlot, useMark } from "./MarkPlot";
import { growth, useMorph, type Morph } from "./motion";
import { roundRect } from "./shapes";

export type StatusLevel = "ok" | "warning" | "down" | "none";

export interface StatusPoint {
  /** When it was, as it should be read: "3 Mar" or "14:00". */
  label: string;
  status: StatusLevel;
  detail?: string;
}

export interface StatusChartProps extends Omit<ChartBaseProps, "format" | "locale"> {
  data: readonly StatusPoint[];
  names?: Record<StatusLevel, string>;
  /** Text at the two ends under the bars. */
  start?: ReactNode;
  end?: ReactNode;
}

const NAMES: Record<StatusLevel, string> = { ok: "Operational", warning: "Degraded", down: "Outage", none: "No data" };
const LEVELS = ["ok", "warning", "down", "none"] as const;
const TALL: Record<StatusLevel, number> = { ok: 1, warning: 0.72, down: 0.42, none: 1 };
/** An active bar stretches by this much, so the canvas leaves room above. */
const STRETCH = 1.12;

/** History of a service, one bar for each period. Trouble is shorter as well as another color. */
export function StatusChart({ data, names = NAMES, start, end, height = 40, ...frame }: StatusChartProps) {
  const count = (level: StatusLevel) => data.filter((point) => point.status === level).length;
  return (
    <ChartFrame
      {...frame} height={height} kind="status"
      table={{ head: ["", ""], rows: data.map((p) => [p.label, [names[p.status], p.detail].filter(Boolean).join(". ")]) }}
      summary={LEVELS.filter(count).map((level) => `${names[level]}: ${count(level)}`).join(", ")}
    >
      {(state) => <StatusPlot data={data} names={names} start={start} end={end} state={state} />}
    </ChartFrame>
  );
}

function StatusPlot({ data, names, start, end, state }: { data: readonly StatusPoint[]; names: Record<StatusLevel, string>; start?: ReactNode; end?: ReactNode; state: FrameState }) {
  const styles = useChartStyles();
  const { theme, height, rtl } = state;
  const count = data.length;
  const colors: Record<StatusLevel, string> = { ok: chartColor(theme, "positive"), warning: chartColor(theme, 6), down: chartColor(theme, "negative"), none: theme.color.chartTrack };
  const { active, onActive } = useMark(state, (i) => {
    const point = data[i];
    return point ? { label: point.label, value: point.status === "ok" ? 1 : 0, row: { ...point } } : null;
  });
  const point = active === null ? undefined : data[active];
  const head = Math.ceil(height * (STRETCH - 1));
  const left = (i: number, width: number) => ((rtl ? count - 1 - i : i) * width) / count + 0.5;
  return (
    <View>
      <View style={{ marginTop: -head }}>
        <MarkPlot
          state={state} height={height + head} count={count} active={active} onActive={onActive}
          words={point && [point.label, names[point.status], point.detail].filter(Boolean).join(", ")}
          hit={(x, _y, width) => { const at = Math.floor(((rtl ? width - x : x) / width) * count); return at >= 0 && at < count ? at : null; }}
          overlay={(width) => (
            <MarkTip tip={point ? { x: left(active!, width) + width / count / 2, y: 0, title: point.label, rows: [{ key: "s", label: point.detail ?? "", value: names[point.status], color: colors[point.status] }] } : null} width={width} reduced={state.reduced} />
          )}
        >
          {(width) => {
            const wide = Math.max(0.5, width / count - 1);
            return (
              <>
                {LEVELS.map((level) => {
                  const order = data.flatMap((p, i) => (p.status === level ? [i] : []));
                  return order.length ? <Bars key={level} order={order} xs={order.map((i) => left(i, width))} count={count} width={wide} height={height * TALL[level]} floor={height + head} color={colors[level]} dim={active !== null} /> : null;
                })}
                {point && <ActiveBar key={active} x={left(active!, width)} width={wide} height={height * TALL[point.status]} floor={height + head} color={colors[point.status]} reduced={state.reduced} />}
              </>
            );
          }}
        </MarkPlot>
      </View>
      {(start || end) && (
        <View style={[styles.ends, rtl && { flexDirection: "row-reverse" }]}>
          <Text style={styles.label}>{start}</Text>
          <Text style={styles.label}>{end}</Text>
        </View>
      )}
    </View>
  );
}

function barsPath(morph: Morph, order: readonly number[], xs: readonly number[], count: number, width: number, height: number, floor: number) {
  "worklet";
  const builder = Skia.PathBuilder.Make();
  const r = CHART.statusRadius;
  xs.forEach((x, i) => {
    const tall = height * Math.max(0, growth(morph, order[i]!, count));
    roundRect(builder, x, floor - tall, width, tall, [r, r, r, r]);
  });
  return builder.detach();
}

function Bars({ order, xs, count, width, height, floor, color, dim }: { order: number[]; xs: number[]; count: number; width: number; height: number; floor: number; color: string; dim: boolean }) {
  const morph = useMorph(ONCE);
  const opacity = useSharedValue(1);
  useEffect(() => { opacity.value = fadeTo(dim ? 0.45 : 1, "normal"); }, [dim, opacity]);
  const path = useDerivedValue(() => barsPath(morph, order, xs, count, width, height, floor));
  return <Path path={path} color={color} opacity={opacity} />;
}
const ONCE = [[1]];

function ActiveBar({ x, width, height, floor, color, reduced }: { x: number; width: number; height: number; floor: number; color: string; reduced: boolean }) {
  const scale = useSharedValue(1);
  useEffect(() => { scale.value = springTo(STRETCH, "settle", reduced); }, [scale, reduced]);
  const y = useDerivedValue(() => floor - height * scale.value);
  const tall = useDerivedValue(() => height * scale.value);
  return <RoundedRect x={x} y={y} width={width} height={tall} r={Math.min(CHART.statusRadius, width / 2)} color={color} />;
}
