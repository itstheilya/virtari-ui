import { createFormatter, polar, type ChartColor } from "@virtari-packages/native-charts-core";
import { springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import { Canvas, Line, Path, Skia, vec } from "react-native-skia";
import { CenterValue } from "./CenterValue";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { chartColor } from "./Charts.tokens";
import { useFadedColor } from "./motion";
import { capArc } from "./shapes";

export interface GaugeZone {
  /** The zone reaches up to this value. */
  to: number;
  label: string;
  color: ChartColor;
}

export interface GaugeChartProps extends Omit<ChartBaseProps, "onActiveChange"> {
  value: number;
  min?: number;
  max?: number;
  variant?: "arc" | "ticks";
  color?: ChartColor;
  /** Named bands from low to high. The gauge takes the color and name of the band the value is in. */
  zones?: readonly GaugeZone[];
  /** Text under the number. Defaults to the name of the current zone. */
  caption?: ReactNode;
}

const FROM = -120;
const SWEEP = 240;
const TICKS = 48;

export function GaugeChart({ value, min = 0, max = 100, variant = "arc", color = 1, zones, caption, height = 200, ...frame }: GaugeChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const zone = zones?.find((z) => value <= z.to) ?? zones?.[zones.length - 1];
  const span = max - min || 1;
  const text = caption ?? zone?.label;
  return (
    <ChartFrame
      {...frame} height={height} kind="gauge"
      table={{ head: ["", write(max)], rows: [[typeof text === "string" ? text : "", write(value)]] }}
      summary={`${write(value)} / ${write(max)}${zone ? `, ${zone.label}` : ""}`}
    >
      {(state) => (
        <View accessible accessibilityRole="progressbar" accessibilityLabel={state.description} accessibilityValue={{ min, max, now: value, text: write(value) }} style={{ height }}>
          <GaugeDial
            state={state} share={Math.min(1, Math.max(0, (value - min) / span)) || 0} variant={variant} color={chartColor(state.theme, zone?.color ?? color)}
            marks={zones?.slice(0, -1).map((z) => (z.to - min) / span) ?? []}
          />
          <CenterValue value={value} caption={text} format={frame.format} locale={frame.locale} top={height * 0.14} large />
        </View>
      )}
    </ChartFrame>
  );
}

function ticksPath(cx: number, cy: number, radius: number, thickness: number, now: SharedValue<number>, rtl: boolean, lit: boolean) {
  "worklet";
  const builder = Skia.PathBuilder.Make();
  for (let i = 0; i < TICKS; i++) {
    const at = i / (TICKS - 1);
    if ((now.value > 0.001 && at <= now.value + 1e-6) !== lit) continue;
    const angle = (FROM + SWEEP * at) * (rtl ? -1 : 1);
    const a = polar(cx, cy, radius - thickness, angle);
    const b = polar(cx, cy, radius, angle);
    builder.moveTo(a[0], a[1]).lineTo(b[0], b[1]);
  }
  return builder.detach();
}

function GaugeDial({ state, share, variant, color, marks }: { state: FrameState; share: number; variant: "arc" | "ticks"; color: string; marks: readonly number[] }) {
  const { height, rtl, reduced, theme } = state;
  const [width, setWidth] = useState(0);
  const now = useSharedValue(0);
  useEffect(() => { now.value = springTo(share, "settle", reduced); }, [now, share, reduced]);
  const paint = useFadedColor(color);
  /* 240 degrees leave a quarter of the diameter free below the center. */
  const radius = Math.max(0, Math.min(width / 2 - 4, (height - 8) / 1.5));
  const cx = width / 2;
  const cy = radius + 4;
  const thickness = radius * 0.17;
  const side = rtl ? -1 : 1;
  const track = theme.color.chartTrack;
  const rail = radius ? capArc(cx, cy, radius - thickness / 2, thickness, FROM, FROM + SWEEP) : Skia.PathBuilder.Make().detach();
  const arc = useDerivedValue(() => {
    const sweep = SWEEP * Math.max(Math.min(1, now.value), 0.03);
    return rtl ? capArc(cx, cy, radius - thickness / 2, thickness, -FROM - sweep, -FROM) : capArc(cx, cy, radius - thickness / 2, thickness, FROM, FROM + sweep);
  });
  const lit = useDerivedValue(() => ticksPath(cx, cy, radius, thickness, now, rtl, true));
  const unlit = useDerivedValue(() => ticksPath(cx, cy, radius, thickness, now, rtl, false));
  const shown = useDerivedValue(() => (now.value > 0.001 ? 1 : 0));
  return (
    <View style={{ height }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <Canvas style={{ width, height }}>
          {variant === "arc" ? (
            <>
              <Path path={rail} style="stroke" strokeWidth={thickness} strokeCap="round" color={track} />
              <Path path={arc} style="stroke" strokeWidth={thickness} strokeCap="round" color={paint} opacity={shown} />
              {marks.map((at) => {
                const angle = (FROM + SWEEP * at) * side;
                const [x1, y1] = polar(cx, cy, radius - thickness - 4, angle);
                const [x2, y2] = polar(cx, cy, radius - thickness - 10, angle);
                return <Line key={at} p1={vec(x1, y1)} p2={vec(x2, y2)} color={theme.color.chartNeutral} strokeWidth={2} strokeCap="round" />;
              })}
            </>
          ) : (
            <>
              <Path path={unlit} style="stroke" strokeWidth={4} strokeCap="round" color={track} />
              <Path path={lit} style="stroke" strokeWidth={4} strokeCap="round" color={paint} />
            </>
          )}
        </Canvas>
      )}
    </View>
  );
}
