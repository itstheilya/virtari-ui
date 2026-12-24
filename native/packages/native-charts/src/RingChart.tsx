import { CHART_MARKS, createFormatter, seriesLabel, type ChartSlice } from "@virtari-packages/native-charts-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, type ReactNode } from "react";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Circle, Path } from "react-native-skia";
import { CenterValue } from "./CenterValue";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { chartColor } from "./Charts.tokens";
import { MarkPlot } from "./MarkPlot";
import { entrance, morphed, useMorph, type Morph } from "./motion";
import { capArc } from "./shapes";

export interface RingChartProps extends ChartBaseProps {
  /** One ring for each item, first item outside. Up to five read well. */
  data: readonly ChartSlice[];
  /** The value of a full ring. */
  max?: number;
  /** Text under the number in the middle. At rest the middle shows the first item. */
  caption?: ReactNode;
  legend?: boolean;
}

/** Concentric rings for progress toward the same maximum. */
export function RingChart({ data, max = 100, caption, legend = true, ...frame }: RingChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  return (
    <ChartFrame
      {...frame} kind="ring" series={data.map((slice) => ({ ...slice, value: write(slice.value) }))} legend={legend} toggleable={false}
      table={{ head: ["", write(max)], rows: data.map((s) => [seriesLabel(s), write(s.value)]) }}
      summary={data.map((s) => `${seriesLabel(s)} ${write(s.value)} / ${write(max)}`).join(", ")}
    >
      {(state) => <RingPlot data={data} max={max} caption={caption} state={state} frame={frame} words={(s) => `${seriesLabel(s)}, ${write(s.value)}`} />}
    </ChartFrame>
  );
}

function RingPlot({ data, max, caption, state, frame, words }: { data: readonly ChartSlice[]; max: number; caption?: ReactNode; state: FrameState; frame: ChartBaseProps; words: (slice: ChartSlice) => string }) {
  const { height, focus, theme, rtl } = state;
  const active = data.findIndex((slice) => slice.key === focus);
  const shown = data[active] ?? data[0];
  const morph = useMorph([data.map((slice) => Math.min(1, Math.max(0, slice.value / (max || 1))))], { easing: "fluid" });
  const layout = (width: number) => {
    const outer = Math.min(width, height) / 2 - 4;
    const pitch = (outer * 0.54) / Math.max(1, data.length);
    const thickness = Math.min(28, pitch - 6);
    return { cx: width / 2, cy: height / 2, pitch, thickness, radius: (i: number) => outer - i * pitch - pitch / 2 };
  };
  const point = (index: number | null) => {
    const slice = index === null ? undefined : data[index];
    state.setFocus(slice?.key ?? null);
    state.setActive(slice && index !== null ? { index, label: seriesLabel(slice), value: slice.value, row: { ...slice } } : null);
  };
  return (
    <MarkPlot
      state={state} height={height} count={data.length} active={active < 0 ? null : active} onActive={point} words={shown && words(shown)}
      hit={(x, y, width) => {
        const { cx, cy, pitch, radius } = layout(width);
        const reach = Math.hypot(x - cx, y - cy);
        const found = data.findIndex((_, i) => Math.abs(reach - radius(i)) <= pitch / 2);
        return found < 0 ? null : found;
      }}
      overlay={() => shown && <CenterValue value={shown.value} caption={focus === null && caption ? caption : seriesLabel(shown)} format={frame.format} locale={frame.locale} />}
    >
      {(width) => {
        const { cx, cy, thickness, radius } = layout(width);
        return data.map((slice, i) => (
          <Ring key={slice.key} cx={cx} cy={cy} radius={radius(i)} thickness={thickness} morph={morph} index={i} rtl={rtl} dim={active >= 0 && active !== i} color={chartColor(theme, slice.color, i)} track={theme.color.chartTrack} />
        ));
      }}
    </MarkPlot>
  );
}

function Ring({ cx, cy, radius, thickness, morph, index, rtl, dim, color, track }: {
  cx: number; cy: number; radius: number; thickness: number; morph: Morph; index: number; rtl: boolean; dim: boolean; color: string; track: string;
}) {
  const opacity = useSharedValue(1);
  useEffect(() => { opacity.value = fadeTo(dim ? CHART_MARKS.dim : 1, "normal"); }, [dim, opacity]);
  const path = useDerivedValue(() => {
    const sweep = morphed(morph)[0]![index]! * entrance(morph) * 360;
    return rtl ? capArc(cx, cy, radius, thickness, 360 - sweep, 360) : capArc(cx, cy, radius, thickness, 0, sweep);
  });
  const shown = useDerivedValue(() => (morphed(morph)[0]![index]! * entrance(morph) > 0.001 ? opacity.value : 0));
  return (
    <>
      <Circle cx={cx} cy={cy} r={radius} style="stroke" strokeWidth={thickness} color={track} />
      <Path path={path} style="stroke" strokeWidth={thickness} strokeCap="round" color={color} opacity={shown} />
    </>
  );
}
