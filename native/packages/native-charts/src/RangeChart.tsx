import { CHART_MARKS, createFormatter, toNumber, type ChartColor, type ChartRow } from "@virtari-packages/native-charts-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { useMemo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";
import { Group, Path, Skia } from "react-native-skia";
import { barSlot } from "./BarChart";
import { CartesianPlot, extentOf, type AxisOptions, type Box, type ChartGoal } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartColor } from "./Charts.tokens";
import { growth, morphed, useMorph, type Morph } from "./motion";
import { roundRect } from "./shapes";

export interface RangeChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Fields with the ends of each range. */
  low: string;
  high: string;
  /** Field with a typical value inside the range, such as the median. */
  middle?: string;
  labels?: { low?: string; high?: string; middle?: string };
  color?: ChartColor;
  goal?: ChartGoal;
}

/** Floating capsules from low to high, for spreads such as latency, prices or temperature. */
export function RangeChart({
  data, x, low, high, middle, labels, color, goal, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: RangeChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const fields = [
    { key: high, label: labels?.high ?? high },
    ...(middle ? [{ key: middle, label: labels?.middle ?? middle }] : []),
    { key: low, label: labels?.low ?? low },
  ];
  return (
    <ChartFrame
      {...frame} kind="range"
      table={{ head: ["", ...fields.map((f) => f.label)], rows: data.map((row) => [String(row[x] ?? ""), ...fields.map((f) => write(toNumber(row[f.key])))]) }}
    >
      {(state) => (
        <CartesianPlot
          state={state} data={data} x={x} layout="band" cursor={false} goal={goal} {...{ hideValues, hideLabels, grid, formatLabel, domain }}
          extent={extentOf(data.flatMap((row) => [toNumber(row[low]), toNumber(row[high])]))} tops={data.map((row) => toNumber(row[high]))}
          rows={(row) => fields.map((f) => ({ key: f.key, label: f.label, value: state.format(toNumber(row[f.key])) }))}
          value={(row) => toNumber(row[middle ?? high])}
        >
          {(plot) => {
            const slots = data.map((_, i) => barSlot(plot, false, i, 0, 1, 0.3, 18));
            return (
              <Capsules
                box={plot.box} active={plot.active} color={chartColor(state.theme, color)} middle={!!middle}
                channels={[slots.map((s) => s.start), slots.map((s) => s.size), data.map((row) => plot.y(toNumber(row[high]))), data.map((row) => plot.y(toNumber(row[low]))), data.map((row) => plot.y(toNumber(row[middle ?? low])))]}
              />
            );
          }}
        </CartesianPlot>
      )}
    </ChartFrame>
  );
}

/** Marks other than `skip`, or `keep` alone. */
function capsules(morph: Morph, box: Box, keep: number, skip: number, dots: boolean) {
  "worklet";
  const [xs, widths, tops, bottoms, middles] = morphed(morph);
  const builder = Skia.PathBuilder.Make();
  const count = xs!.length;
  for (let i = 0; i < count; i++) {
    if ((keep >= 0 && i !== keep) || i === skip || Number.isNaN(tops![i]!) || Number.isNaN(bottoms![i]!)) continue;
    const t = growth(morph, i, count);
    const width = widths![i]! * box.width;
    const x = box.left + xs![i]! * box.width;
    const floor = box.top + bottoms![i]! * box.height;
    const height = Math.max((bottoms![i]! - tops![i]!) * box.height * t, width * Math.min(1, t));
    const r = width / 2;
    if (!dots) {
      roundRect(builder, x, floor - height, width, height, [r, r, r, r]);
      continue;
    }
    const span = bottoms![i]! - tops![i]!;
    const at = span > 0 ? (middles![i]! - tops![i]!) / span : 0.5;
    builder.addCircle(x + r, floor - height + r + (height - 2 * r) * at, Math.max(3, r - CHART_MARKS.gap) * Math.min(1, t));
  }
  return builder.detach();
}

function Capsules({ box, active, color, middle, channels }: { box: Box; active: SharedValue<number>; color: string; middle: boolean; channels: number[][] }) {
  const morph = useMorph(channels);
  const others = useDerivedValue(() => fadeTo(active.value >= 0 ? CHART_MARKS.dim : 1, "normal"));
  const nothing = channels[0]!.length;
  const rest = useDerivedValue(() => capsules(morph, box, -1, active.value, false));
  const restDots = useDerivedValue(() => capsules(morph, box, middle ? -1 : nothing, active.value, true));
  const one = useDerivedValue(() => capsules(morph, box, active.value >= 0 ? active.value : nothing, -1, false));
  const oneDot = useDerivedValue(() => capsules(morph, box, active.value >= 0 && middle ? active.value : nothing, -1, true));
  const fill = middle ? 0.32 : 1;
  return (
    <>
      <Group opacity={others}>
        <Path path={rest} color={color} opacity={fill} />
        <Path path={restDots} color={color} />
      </Group>
      <Path path={one} color={color} opacity={fill} />
      <Path path={oneDot} color={color} />
    </>
  );
}
