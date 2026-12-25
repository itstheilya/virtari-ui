import { createFormatter, formatChange, relativeChange, toNumber, type ChartRow } from "@virtari-packages/native-charts-core";
import { useMemo } from "react";
import { useDerivedValue } from "react-native-reanimated";
import { Path, Skia } from "react-native-skia";
import { barSlot } from "./BarChart";
import { CartesianPlot, extentOf, type AxisOptions, type Box } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartColor } from "./Charts.tokens";
import { growth, morphed, useMorph, type Morph } from "./motion";
import { roundRect } from "./shapes";

export interface CandlestickChartProps extends ChartBaseProps, AxisOptions {
  /** Each row holds `open`, `high`, `low` and `close`. */
  data: readonly ChartRow[];
  x: string;
  labels?: { open: string; high: string; low: string; close: string };
}

const LABELS = { open: "Open", high: "High", low: "Low", close: "Close" };
const FIELDS = ["open", "high", "low", "close"] as const;
const AUTO = ["auto", "auto"] as const;

/** Rising candles are hollow and falling ones are filled, so direction never rests on color alone. */
export function CandlestickChart({
  data, x, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain = AUTO, ...frame
}: CandlestickChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  return (
    <ChartFrame
      {...frame} kind="candlestick"
      table={{ head: ["", ...FIELDS.map((f) => labels[f])], rows: data.map((row) => [String(row[x] ?? ""), ...FIELDS.map((f) => write(toNumber(row[f])))]) }}
    >
      {(state) => (
        <CartesianPlot
          state={state} data={data} x={x} layout="band" cursor="band" {...{ hideValues, hideLabels, grid, formatLabel, domain }}
          extent={extentOf(data.flatMap((row) => [toNumber(row.low), toNumber(row.high)]))} tops={data.map((row) => toNumber(row.high))}
          rows={(row) => FIELDS.map((f) => ({ key: f, label: labels[f], value: state.format(toNumber(row[f])) }))}
          footer={(row) => formatChange(relativeChange(toNumber(row.open), toNumber(row.close)), frame.locale)}
          value={(row) => toNumber(row.close)}
        >
          {(plot) => ([true, false] as const).map((up) => {
            const picked = data.flatMap((row, i) => (toNumber(row.close) >= toNumber(row.open) === up ? [i] : []));
            const slots = picked.map((i) => barSlot(plot, false, i, 0, 1, 0.26, 18));
            const read = (pick: (row: ChartRow) => number) => picked.map((i) => plot.y(pick(data[i]!)));
            return (
              <Candles
                key={String(up)} box={plot.box} up={up} count={data.length} color={chartColor(state.theme, up ? "positive" : "negative")} order={picked}
                channels={[
                  slots.map((s) => s.start), slots.map((s) => s.size), read((r) => toNumber(r.high)), read((r) => toNumber(r.low)),
                  read((r) => Math.max(toNumber(r.open), toNumber(r.close))), read((r) => Math.min(toNumber(r.open), toNumber(r.close))),
                ]}
              />
            );
          })}
        </CartesianPlot>
      )}
    </ChartFrame>
  );
}

function candlePath(morph: Morph, box: Box, order: readonly number[], count: number, bodies: boolean) {
  "worklet";
  const [xs, widths, highs, lows, tops, bottoms] = morphed(morph);
  const builder = Skia.PathBuilder.Make();
  xs!.forEach((share, i) => {
    const t = growth(morph, order[i] ?? i, count);
    const low = lows![i]!;
    const y = (value: number) => box.top + (low + (value - low) * t) * box.height;
    const x = box.left + share * box.width;
    const width = widths![i]! * box.width;
    const top = y(tops![i]!);
    const body = Math.max(2, y(bottoms![i]!) - top);
    if (bodies) {
      roundRect(builder, x + 0.75, top, Math.max(1, width - 1.5), body, [2, 2, 2, 2]);
    } else {
      builder.moveTo(x + width / 2, y(highs![i]!)).lineTo(x + width / 2, top);
      builder.moveTo(x + width / 2, top + body).lineTo(x + width / 2, y(low));
    }
  });
  return builder.detach();
}

function Candles({ box, up, count, color, order, channels }: { box: Box; up: boolean; count: number; color: string; order: number[]; channels: number[][] }) {
  const morph = useMorph(channels);
  const wicks = useDerivedValue(() => candlePath(morph, box, order, count, false));
  const bodies = useDerivedValue(() => candlePath(morph, box, order, count, true));
  return (
    <>
      <Path path={wicks} style="stroke" strokeWidth={1.5} color={color} />
      {!up && <Path path={bodies} color={color} />}
      <Path path={bodies} style="stroke" strokeWidth={1.5} color={color} />
    </>
  );
}
