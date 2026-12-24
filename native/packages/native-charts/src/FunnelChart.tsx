import { createFormatter, funnelPath, seriesLabel, type ChartColor, type ChartSlice } from "@virtari-packages/native-charts-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo } from "react";
import { Text, View } from "react-native";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { Group, Line, LinearGradient, Path, Skia, rect, vec } from "react-native-skia";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { chartColor, useChartStyles } from "./Charts.tokens";
import { MarkPlot, useMark } from "./MarkPlot";
import { growth, morphed, useMorph } from "./motion";

export interface FunnelChartProps extends ChartBaseProps {
  /** Stages in order, each no larger than the one before. */
  data: readonly ChartSlice[];
  color?: ChartColor;
  onSelect?: (stage: ChartSlice, index: number) => void;
}

/** Width where the flow turns from upright to sideways, and the room for text above a sideways one. */
const TURN = 480;
const TEXT = 52;

/** A flow that narrows from stage to stage, with the share that continues between them. Upright on phones. */
export function FunnelChart({ data, color = 1, onSelect, ...frame }: FunnelChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const kept = data.map((stage, i) => (i && data[i - 1]!.value ? stage.value / data[i - 1]!.value : 1));
  const overall = data.map((stage) => (data[0]?.value ? stage.value / data[0].value : 0));
  return (
    <ChartFrame
      {...frame} kind="funnel"
      table={{ head: ["", "Σ", "%", "→ %"], rows: data.map((s, i) => [seriesLabel(s), write(s.value), percent(overall[i]!), i ? percent(kept[i]!) : ""]) }}
      summary={data.map((s, i) => `${seriesLabel(s)} ${write(s.value)} (${percent(overall[i]!)})`).join(", ")}
    >
      {(state) => <FunnelPlot data={data} color={chartColor(state.theme, color)} kept={kept.map(percent)} overall={overall.map(percent)} state={state} onSelect={onSelect} />}
    </ChartFrame>
  );
}

function FunnelPlot({ data, color, kept, overall, state, onSelect }: {
  data: readonly ChartSlice[]; color: string; kept: readonly string[]; overall: readonly string[]; state: FrameState; onSelect?: FunnelChartProps["onSelect"];
}) {
  const styles = useChartStyles();
  const { height, rtl, theme } = state;
  const count = data.length;
  const { active, onActive } = useMark(state, (i) => {
    const stage = data[i];
    return stage ? { label: seriesLabel(stage), value: stage.value, row: { ...stage } } : null;
  });
  const stage = active === null ? undefined : data[active];
  return (
    <MarkPlot
      state={state} height={height} count={count} active={active} onActive={onActive}
      words={stage && [seriesLabel(stage), state.format(stage.value), overall[active!]].join(", ")}
      onPress={onSelect && ((i) => { const item = data[i]; if (item) onSelect(item, i); })}
      hit={(x, y, width) => {
        const share = width < TURN ? y / height : rtl ? 1 - x / width : x / width;
        return share >= 0 && share < 1 ? Math.floor(share * count) : null;
      }}
      overlay={(width) => {
        const upright = width < TURN;
        const step = (upright ? height : width) / count;
        const start = (value: number) => (rtl ? { right: value } : { left: value });
        return data.map((item, i) => (
          <View key={item.key} style={{ position: "absolute", opacity: active !== null && active !== i ? 0.55 : 1, ...(upright ? { top: i * step, height: step, left: 0, right: 0 } : { top: 0, bottom: 0, width: step, ...start(i * step) }) }}>
            <View style={[{ position: "absolute", top: 0, alignItems: rtl ? "flex-end" : "flex-start" }, start(upright ? width * 0.6 + theme.space[3] : i ? theme.space[3] : 0), rtl ? { left: 0 } : { right: 0 }]}>
              <Text numberOfLines={1} style={styles.funnelCaption}>{seriesLabel(item)}</Text>
              <View style={{ flexDirection: rtl ? "row-reverse" : "row", alignItems: "baseline", gap: theme.space[2] }}>
                <Text style={styles.funnelValue}>{state.format(item.value)}</Text>
                <Text style={styles.funnelCaption}>{overall[i]}</Text>
              </View>
            </View>
            {i > 0 && (
              <View style={[{ position: "absolute", width: 72, alignItems: "center", justifyContent: "center", height: 24 }, upright ? { top: -12, ...start(width * 0.28 - 36) } : { top: height / 2 + TEXT / 2 - 12, ...start(-36) }]}>
                <View style={styles.funnelKept}><Text style={styles.funnelKeptText}>{kept[i]}</Text></View>
              </View>
            )}
          </View>
        ));
      }}
    >
      {(width) => <Flow key={String(width < TURN)} values={data.map((item) => item.value)} width={width} height={height} active={active} rtl={rtl} reduced={state.reduced} color={color} grid={theme.color.chartGrid} />}
    </MarkPlot>
  );
}

function Flow({ values, width, height, active, rtl, reduced, color, grid }: { values: number[]; width: number; height: number; active: number | null; rtl: boolean; reduced: boolean; color: string; grid: string }) {
  const count = values.length;
  const upright = width < TURN;
  const text = upright ? 0 : TEXT;
  const length = upright ? height : width;
  const thickness = upright ? width * 0.56 : height - text;
  const step = length / Math.max(1, count);
  const morph = useMorph([values]);
  const shape = useDerivedValue(() => {
    const now = morphed(morph)[0]!;
    const goal = Math.max(...now, 1e-9);
    const grown = now.map((value, i) => value * growth(morph, i, count));
    /* funnelPath fills its thickness with the largest stage, so the thickness itself grows too. */
    const size = Math.max(0, (Math.max(...grown) / goal) * thickness);
    const path = Skia.Path.MakeFromSVGString(funnelPath(grown, length, size, upright)) ?? Skia.PathBuilder.Make().detach();
    const matrix = Skia.Matrix();
    matrix.translate(upright ? (thickness - size) / 2 : 0, upright ? 0 : text + (thickness - size) / 2);
    return Skia.PathBuilder.MakeFromPath(path).transform(matrix).detach();
  });
  const lens = useSharedValue(active ?? 0);
  const dim = useSharedValue(1);
  const lit = useSharedValue(0);
  useEffect(() => {
    dim.value = fadeTo(active === null ? 1 : 0.35, "normal");
    if (active !== null) lens.value = lit.value ? springTo(active, "settle", reduced) : active;
    lit.value = active === null ? 0 : 1;
  }, [active, dim, lens, lit, reduced]);
  const clip = useDerivedValue(() => (upright ? rect(0, lens.value * step, thickness, step) : rect(lens.value * step, text, step, thickness)));
  /* Right to left mirrors the whole drawing. */
  return (
    <Group transform={rtl ? [{ translateX: width }, { scaleX: -1 }] : []}>
      {values.slice(1).map((_, i) => (upright
        ? <Line key={i} p1={vec(0, (i + 1) * step)} p2={vec(width, (i + 1) * step)} color={grid} strokeWidth={1} />
        : <Line key={i} p1={vec((i + 1) * step, 0)} p2={vec((i + 1) * step, height)} color={grid} strokeWidth={1} />))}
      <Path path={shape} opacity={dim}>
        <LinearGradient start={vec(0, 0)} end={upright ? vec(0, length) : vec(length, 0)} colors={[color, fade(color, 0.45)]} />
      </Path>
      <Group clip={clip} opacity={lit}><Path path={shape} color={color} /></Group>
    </Group>
  );
}

function fade(color: string, alpha: number) {
  const parts = Skia.Color(color);
  return `rgba(${[0, 1, 2].map((i) => Math.round((parts[i] ?? 0) * 255)).join(", ")}, ${alpha})`;
}
