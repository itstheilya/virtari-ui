import { CHART_MARKS, createFormatter, describeSeries, toNumber, type ChartColor } from "@virtari-packages/native-charts-core";
import { useTheme } from "@virtari-packages/native-core";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useDerivedValue, useSharedValue, withDelay } from "react-native-reanimated";
import { Canvas, Group } from "react-native-skia";
import { fadeTo } from "@virtari-packages/native-utils";
import type { Box } from "./CartesianPlot";
import type { ChartBaseProps } from "./ChartFrame";
import { chartColor, chartSurface } from "./Charts.tokens";
import { BandMark, BarsMark, CurveMark, EndDot } from "./marks";
import { useGlide } from "./motion";

export interface SparklineProps extends Pick<ChartBaseProps, "format" | "locale" | "style"> {
  /** What the numbers are, for screen readers. */
  label: string;
  values: readonly number[];
  variant?: "line" | "area" | "bars";
  color?: ChartColor;
  height?: number;
}

/** A trend at the size of a word. No axes and no tooltip: put the current value beside it as text. */
export function Sparkline({ label, values, variant = "area", color, height = 36, format, locale, style }: SparklineProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const write = useMemo(() => createFormatter(format, locale), [format, locale]);
  const rows = values.map((value, i) => ({ at: String(i + 1), value }));
  const box: Box = { left: 2, top: 5, width: Math.max(0, width - 8), height: height - 8 };
  const paint = chartColor(theme, color);
  const surface = chartSurface(theme);
  const count = values.length;
  /* A missing value is a gap in the line. It must not take the scale with it. */
  const numbers = values.map(toNumber);
  const known = numbers.filter((value) => !Number.isNaN(value));
  const low = variant === "bars" ? 0 : Math.min(...known);
  const span = Math.max(...known) - low || 1;
  const ys = numbers.map((value) => 1 - (value - low) / span);
  const xs = values.map((_, i) => (count > 1 ? i / (count - 1) : 0.5));
  const curve = { box, xs, ys, color: paint, curve: "smooth" as const, rtl: false };
  return (
    <View
      accessible accessibilityRole="image" accessibilityLabel={`${label}. ${describeSeries(rows, "at", [{ key: "value", label }], write)}`}
      style={[{ height, minWidth: 64, alignSelf: "stretch" }, style]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && known.length > 0 && (
        <Canvas style={{ width, height }}>
          {variant === "bars" ? (
            <BarsMark
              box={box} count={count} color={paint} only={count - 1} look={{ variant: "solid", sideways: false, rtl: false }}
              bars={ys.map((y, i) => ({ x: i / count + 1 / box.width, width: 1 / count - 2 / box.width, y, height: 1 - y, base: 1, order: i }))}
            />
          ) : (
            <>
              {variant === "area" && <BandMark {...curve} floor={ys.map(() => 1)} from={0.3} to={0} />}
              <CurveMark {...curve} surface={surface} width={2} />
              <LastDot box={box} y={ys[count - 1]!} color={paint} surface={surface} />
            </>
          )}
        </Canvas>
      )}
    </View>
  );
}

function LastDot({ box, y, color, surface }: { box: Box; y: number; color: string; surface: string }) {
  const shown = useSharedValue(0);
  useEffect(() => { shown.value = withDelay(500, fadeTo(1, "slow")); }, [shown]);
  const share = useGlide(y, 460);
  const cy = useDerivedValue(() => box.top + share.value * box.height);
  return <Group opacity={shown}><EndDot x={box.left + box.width} y={cy} r={CHART_MARKS.dot - 0.5} color={color} surface={surface} /></Group>;
}
