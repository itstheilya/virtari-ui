import { CHART_MARKS } from "@virtari-packages/native-charts-core";
import { useMemo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";
import { Circle, DashPathEffect, Group, LinearGradient, Path, Skia, vec } from "react-native-skia";
import { withAlpha } from "@virtari-packages/native-utils";
import type { Box } from "./CartesianPlot";
import { entrance, growth, morphed, useMorph, type Morph } from "./motion";
import { bar, curvePath, type BarLook, type ChartCurve } from "./shapes";

const DASH = [5, 5];

interface CurveProps {
  box: Box;
  /** Shares of the plot, from the first row to the last. */
  xs: readonly number[];
  ys: readonly number[];
  color: string;
  curve: ChartCurve;
  rtl: boolean;
  dashed?: boolean;
  dots?: boolean;
  surface: string;
  width?: number;
}

const inBox = (morph: Morph, box: Box) => {
  "worklet";
  const [xs, ...rest] = morphed(morph);
  return [xs!.map((x) => box.left + x * box.width), ...rest.map((list) => list.map((y) => box.top + y * box.height))];
};

/** A series line. It is drawn from the first point on, then every change lands on a spring. */
export function CurveMark({ box, xs, ys, color, curve, dashed, dots, surface, width = CHART_MARKS.line }: CurveProps) {
  const morph = useMorph([xs, ys], { easing: "fluid" });
  const path = useDerivedValue(() => {
    const [x, y] = inBox(morph, box);
    return curvePath(x!, y!, curve);
  });
  const end = useDerivedValue(() => entrance(morph));
  const points = useDerivedValue(() => {
    const builder = Skia.PathBuilder.Make();
    if (!dots) return builder.detach();
    const [x, y] = inBox(morph, box);
    const shown = entrance(morph) * x!.length;
    x!.forEach((cx, i) => { if (i <= shown && !Number.isNaN(y![i]!)) builder.addCircle(cx, y![i]!, CHART_MARKS.dot); });
    return builder.detach();
  });
  return (
    <>
      <Path path={path} style="stroke" strokeWidth={width} strokeCap={dashed ? "butt" : "round"} strokeJoin="round" color={color} end={end}>
        {dashed && <DashPathEffect intervals={DASH} />}
      </Path>
      {dots && (
        <>
          <Path path={points} style="stroke" strokeWidth={CHART_MARKS.gap * 2} color={surface} />
          <Path path={points} color={color} />
        </>
      )}
    </>
  );
}

interface BandProps {
  box: Box;
  xs: readonly number[];
  ys: readonly number[];
  /** Lower edge. */
  floor: readonly number[];
  color: string;
  curve: ChartCurve;
  rtl: boolean;
  from: number;
  to: number;
}

/** A fill that fades toward its lower edge and opens from the reading edge. */
export function BandMark({ box, xs, ys, floor, color, curve, rtl, from, to }: BandProps) {
  const morph = useMorph([xs, ys, floor], { easing: "fluid" });
  const path = useDerivedValue(() => {
    const [x, y, base] = inBox(morph, box);
    return curvePath(x!, y!, curve, base);
  });
  const clip = useDerivedValue(() => {
    const width = box.width * entrance(morph);
    return Skia.XYWHRect(rtl ? box.left + box.width - width : box.left, 0, width, box.top + box.height + 1);
  });
  const known = ys.filter((v) => !Number.isNaN(v));
  const top = known.length ? Math.min(...known) : 0;
  const bottom = Math.max(...floor.filter((v) => !Number.isNaN(v)), top);
  return (
    <Group clip={clip}>
      <Path path={path}>
        <LinearGradient start={vec(0, box.top + top * box.height)} end={vec(0, box.top + bottom * box.height)} colors={[withAlpha(color, from), withAlpha(color, to)]} />
      </Path>
    </Group>
  );
}

export interface BarRect {
  /** Shares of the plot. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Where it grows from, along its length. */
  base: number;
  /** Place in the row of bars, which sets when it starts to grow. */
  order: number;
  negative?: boolean;
  /** 0 alone, 1 outer end of a stack, 2 inside a stack. */
  segment?: 0 | 1 | 2;
}

interface BarsProps {
  box: Box;
  bars: readonly BarRect[];
  count: number;
  color: string;
  look: BarLook;
  /** Only this bar keeps its full color. */
  only?: number;
}

type BarFacts = readonly (readonly [order: number, negative: number, segment: 0 | 1 | 2])[];

function barsPath(morph: Morph, box: Box, facts: BarFacts, count: number, look: BarLook, keep: number, skip: number) {
  "worklet";
  const [xs, ys, widths, heights, bases] = morphed(morph);
  const builder = Skia.PathBuilder.Make();
  facts.forEach(([order, negative, segment], i) => {
    if ((keep >= 0 && i !== keep) || i === skip || xs![i] === undefined) return;
    const t = growth(morph, order, count);
    let x = xs![i]!;
    let y = ys![i]!;
    let w = widths![i]!;
    let h = heights![i]!;
    const base = bases![i]!;
    if (t !== 1) {
      if (look.sideways) {
        x = base + (x - base) * t;
        w *= t;
      } else {
        y = base + (y - base) * t;
        h *= t;
      }
    }
    bar(builder, box.left + x * box.width, box.top + y * box.height, w * box.width, h * box.height, negative === 1, segment, look);
  });
  return builder.detach();
}

/** All bars of one series in one path, built on the UI thread. */
export function BarsMark({ box, bars, count, color, look, only }: BarsProps) {
  const morph = useMorph([bars.map((b) => b.x), bars.map((b) => b.y), bars.map((b) => b.width), bars.map((b) => b.height), bars.map((b) => b.base)]);
  const facts = useMemo(() => bars.map((b) => [b.order, b.negative ? 1 : 0, b.segment ?? 0] as const), [bars]);
  const path = useDerivedValue(() => barsPath(morph, box, facts, count, look, only ?? -1, -1));
  const rest = useDerivedValue(() => (only === undefined ? Skia.PathBuilder.Make().detach() : barsPath(morph, box, facts, count, look, -1, only)));
  const soft = look.variant === "soft";
  const top = Math.min(...bars.map((b) => (look.sideways ? b.x : b.y)));
  const bottom = Math.max(...bars.map((b) => (look.sideways ? b.x + b.width : b.y + b.height)));
  const gradient = look.variant === "gradient" && (look.sideways
    ? (
      <LinearGradient
        start={vec(box.left + (look.rtl ? top : bottom) * box.width, 0)} end={vec(box.left + (look.rtl ? bottom : top) * box.width, 0)}
        colors={[color, withAlpha(color, 0.35)]}
      />
    )
    : <LinearGradient start={vec(0, box.top + top * box.height)} end={vec(0, box.top + bottom * box.height)} colors={[color, withAlpha(color, 0.35)]} />);
  return (
    <>
      {only !== undefined && <Path path={rest} color={color} opacity={CHART_MARKS.dim} />}
      <Path path={path} color={color} opacity={soft ? 0.22 : 1}>{gradient}</Path>
      {soft && <Path path={path} style="stroke" strokeWidth={1.5} color={color} />}
    </>
  );
}

export function EndDot({ x, y, r, color, surface }: { x: number | SharedValue<number>; y: number | SharedValue<number>; r: number; color: string; surface: string }) {
  return (
    <>
      <Circle cx={x} cy={y} r={r + 1} color={surface} />
      <Circle cx={x} cy={y} r={r - 1 + 0.5} color={color} />
    </>
  );
}
