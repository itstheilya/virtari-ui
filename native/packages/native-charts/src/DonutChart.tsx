import { CHART_MARKS, createFormatter, seriesLabel, type ChartSlice } from "@virtari-packages/native-charts-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, type ReactNode } from "react";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Group, Path, Skia } from "react-native-skia";
import { CenterValue } from "./CenterValue";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { chartColor } from "./Charts.tokens";
import { MarkPlot } from "./MarkPlot";
import { entrance, morphed, useMorph, type Morph } from "./motion";
import { sector } from "./shapes";

export interface DonutChartProps extends ChartBaseProps {
  /** Up to six slices. Put the small rest in one slice with the color "neutral". */
  data: readonly ChartSlice[];
  /** Text under the number in the middle at rest. */
  caption?: ReactNode;
  /** Ring thickness as a share of the radius, 0 to 1. */
  thickness?: number;
  /** Half circle, for a wide and low space. */
  half?: boolean;
  legend?: boolean;
  onSelect?: (slice: ChartSlice, index: number) => void;
}

const GAP = 2;
const LEAST = 3;

/** Start and end of each slice in degrees, clockwise from the top. Small slices keep a width that can be seen. */
export function sliceAngles(values: readonly number[], half: boolean): { start: number; end: number }[] {
  const from = half ? -90 : 0;
  const sweep = half ? 180 : 360;
  const drawn = values.map((value) => Math.max(0, value) || 0);
  const count = drawn.filter(Boolean).length;
  const gap = count > 1 ? GAP : 0;
  const total = drawn.reduce((sum, value) => sum + value, 0) || 1;
  const room = sweep - (half ? Math.max(0, count - 1) : count) * gap;
  /* What the smallest slices need is taken from the others by their size. */
  const thin = drawn.filter((value) => value && (value / total) * room < LEAST);
  const scale = (room - thin.length * LEAST) / (total - thin.reduce((sum, value) => sum + value, 0) || 1);
  let at = from;
  return drawn.map((value) => {
    const start = at;
    if (!value) return { start, end: start };
    const end = start + ((value / total) * room < LEAST ? LEAST : value * scale);
    at = end + gap;
    return { start, end };
  });
}

/** Parts of a whole. The middle shows the total, or the slice that was touched. */
export function DonutChart({ data, caption, thickness = 0.32, half = false, legend = true, onSelect, ...frame }: DonutChartProps) {
  const total = data.reduce((sum, slice) => sum + (Math.max(0, slice.value) || 0), 0);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const share = (slice: ChartSlice) => percent(total ? (slice.value || 0) / total : 0);
  return (
    <ChartFrame
      {...frame} kind="donut" series={data.map((slice) => ({ ...slice, value: share(slice) }))} legend={legend} toggleable={false}
      table={{ head: ["", typeof caption === "string" ? caption : "Σ", "%"], rows: data.map((s) => [seriesLabel(s), write(s.value), share(s)]) }}
      summary={data.map((s) => `${seriesLabel(s)} ${write(s.value)} (${share(s)})`).join(", ")}
    >
      {(state) => <DonutPlot data={data} total={total} caption={caption} thickness={thickness} half={half} state={state} frame={frame} onSelect={onSelect} words={(s) => `${seriesLabel(s)}, ${write(s.value)}, ${share(s)}`} />}
    </ChartFrame>
  );
}

function DonutPlot({ data, total, caption, thickness, half, state, frame, onSelect, words }: {
  data: readonly ChartSlice[]; total: number; caption?: ReactNode; thickness: number; half: boolean; state: FrameState; frame: ChartBaseProps;
  onSelect?: DonutChartProps["onSelect"]; words: (slice: ChartSlice) => string;
}) {
  const { height, rtl, focus, theme } = state;
  const angles = sliceAngles(data.map((slice) => slice.value), half);
  const active = data.findIndex((slice) => slice.key === focus);
  const shown = data[active];
  const morph = useMorph([angles.map((a) => a.start), angles.map((a) => a.end)], { easing: "fluid" });
  const layout = (width: number) => {
    const outer = half ? Math.min(width / 2 - 8, (height - 10) * 0.75) : Math.min(width, height) / 2 - 10;
    return { cx: width / 2, cy: half ? height * 0.86 : height / 2, outer, inner: outer * (1 - thickness) };
  };
  const point = (index: number | null) => {
    const slice = index === null ? undefined : data[index];
    state.setFocus(slice?.key ?? null);
    state.setActive(slice && index !== null ? { index, label: seriesLabel(slice), value: slice.value, row: { ...slice } } : null);
  };
  return (
    <MarkPlot
      state={state} height={height} count={data.length} active={active < 0 ? null : active} onActive={point} words={shown && words(shown)}
      onPress={onSelect && ((index) => { const slice = data[index]; if (slice) onSelect(slice, index); })}
      hit={(x, y, width) => {
        const { cx, cy, outer, inner } = layout(width);
        const reach = Math.hypot(x - cx, y - cy);
        if (reach < inner * 0.7 || reach > outer + 16) return null;
        const turn = (Math.atan2((x - cx) * (rtl ? -1 : 1), cy - y) * 180) / Math.PI;
        const degrees = half || turn >= 0 ? turn : turn + 360;
        const found = angles.findIndex((a) => degrees >= a.start - GAP / 2 && degrees <= a.end + GAP / 2);
        return found < 0 ? null : found;
      }}
      overlay={(width) => {
        const { cy, inner } = layout(width);
        return <CenterValue value={shown?.value ?? total} caption={shown ? seriesLabel(shown) : caption} format={frame.format} locale={frame.locale} top={half ? cy - inner * 0.62 : 0} bottom={half ? height - cy : undefined} />;
      }}
    >
      {(width) => {
        const place = layout(width);
        return data.map((slice, i) => (
          <Slice key={slice.key} {...place} morph={morph} index={i} rtl={rtl} reduced={state.reduced} on={active === i} dim={active >= 0 && active !== i} color={chartColor(theme, slice.color, i)} />
        ));
      }}
    </MarkPlot>
  );
}

function Slice({ cx, cy, inner, outer, morph, index, rtl, reduced, on, dim, color }: {
  cx: number; cy: number; inner: number; outer: number; morph: Morph; index: number; rtl: boolean; reduced: boolean; on: boolean; dim: boolean; color: string;
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  useEffect(() => { scale.value = springTo(on && !reduced ? 1.035 : 1, "settle", reduced); }, [on, reduced, scale]);
  useEffect(() => { opacity.value = fadeTo(dim ? CHART_MARKS.dim : 1, "normal"); }, [dim, opacity]);
  const path = useDerivedValue(() => {
    const [starts, ends] = morphed(morph);
    const open = entrance(morph);
    const origin = starts![0]!;
    const start = origin + (starts![index]! - origin) * open;
    const end = origin + (ends![index]! - origin) * open;
    const builder = Skia.PathBuilder.Make();
    if (rtl) sector(builder, cx, cy, inner, outer, -end, -start, 6);
    else sector(builder, cx, cy, inner, outer, start, end, 6);
    return builder.detach();
  });
  const transform = useDerivedValue(() => [{ scale: scale.value }]);
  return <Group transform={transform} origin={{ x: cx, y: cy }} opacity={opacity}><Path path={path} color={color} /></Group>;
}
