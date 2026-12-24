import { createFormatter, toWaterfall, type ChartRow, type WaterfallStep } from "@virtari-packages/native-charts-core";
import { useMemo } from "react";
import { Text } from "react-native";
import { DashPathEffect, Line, vec } from "react-native-skia";
import { barSlot } from "./BarChart";
import { CartesianPlot, extentOf, type AxisOptions } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { chartColor, useChartStyles } from "./Charts.tokens";
import { BarsMark, type BarRect } from "./marks";

export interface WaterfallChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Field with the change of each step. Rows with `totalKey` set show the level so far instead. */
  y: string;
  totalKey?: string;
  labels?: { change: string; total: string };
}

const LABELS = { change: "Change", total: "Total" };
const LOOKS = [
  { tone: 1, variant: "solid", floating: false },
  { tone: "positive", variant: "soft", floating: true },
  { tone: "negative", variant: "soft", floating: true },
] as const;
const toneOf = (step: WaterfallStep) => (step.total ? 1 : step.value < 0 ? "negative" : "positive");

/** How a level is reached: each step starts where the last one ended. */
export function WaterfallChart({
  data, x, y: field, totalKey, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: WaterfallChartProps) {
  const styles = useChartStyles();
  const steps = useMemo(() => toWaterfall(data, x, field, totalKey), [data, x, field, totalKey]);
  const rows = steps as unknown as ChartRow[];
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const signed = (step: WaterfallStep) => (step.total || step.value < 0 ? write(step.value) : `+${write(step.value)}`);

  return (
    <ChartFrame
      {...frame} kind="waterfall"
      table={{ head: ["", labels.change, labels.total], rows: steps.map((s) => [s.label, s.total ? "" : signed(s), write(s.end)]) }}
      summary={steps.map((s) => `${s.label} ${signed(s)}`).join(", ")}
    >
      {(state) => (
        <CartesianPlot
          state={state} data={rows} x="label" layout="band" cursor="band" top={20} {...{ hideValues, hideLabels, grid, formatLabel, domain }}
          extent={extentOf(steps.flatMap((s) => [0, s.start, s.end]))} tops={steps.map((s) => Math.max(s.start, s.end))}
          rows={(row) => {
            const step = row as unknown as WaterfallStep;
            const total = { key: "total", label: labels.total, value: write(step.end) };
            return step.total ? [total] : [{ key: "change", label: labels.change, value: signed(step), color: chartColor(state.theme, toneOf(step)) }, total];
          }}
          value={(row) => (row as unknown as WaterfallStep).value}
          overlay={(plot) => steps.map((step, i) => {
            const width = barSlot(plot, false, i, 0, 1, 0.22, 56).size * plot.box.width;
            if (steps.length > 12 || width <= 28) return null;
            const slot = plot.band * plot.box.width;
            return (
              <Text key={i} numberOfLines={1} style={[styles.markLabel, { position: "absolute", width: slot, left: plot.box.left + plot.at(i) * plot.box.width - slot / 2, top: plot.box.top + plot.y(Math.max(step.start, step.end)) * plot.box.height - 20 }]}>
                {signed(step)}
              </Text>
            );
          })}
        >
          {(plot) => {
            const { box, y, at } = plot;
            const rects = steps.map((step, i): BarRect & { tone: ReturnType<typeof toneOf> } => {
              const { start, size } = barSlot(plot, false, i, 0, 1, 0.22, 56);
              const [a, b] = [y(step.start), y(step.end)];
              return { x: start, width: size, y: Math.min(a, b), height: Math.max(Math.abs(b - a), 2 / box.height), base: a, order: i, negative: step.end < step.start, tone: toneOf(step) };
            });
            return (
              <>
                {steps.slice(0, -1).map((step, i) => {
                  const level = box.top + y(step.end) * box.height;
                  return (
                    <Line key={i} p1={vec(box.left + at(i) * box.width, level)} p2={vec(box.left + at(i + 1) * box.width, level)} color={chartColor(state.theme, "neutral")} strokeWidth={1}>
                      <DashPathEffect intervals={[3, 3]} />
                    </Line>
                  );
                })}
                {LOOKS.map((look) => {
                  const bars = rects.filter((r) => r.tone === look.tone);
                  return bars.length > 0 && (
                    <BarsMark key={look.tone} box={box} bars={bars} count={steps.length} color={chartColor(state.theme, look.tone)} look={{ variant: look.variant, floating: look.floating, sideways: false, rtl: state.rtl }} />
                  );
                })}
              </>
            );
          }}
        </CartesianPlot>
      )}
    </ChartFrame>
  );
}
