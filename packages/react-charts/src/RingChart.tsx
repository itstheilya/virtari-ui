import { createFormatter, seriesLabel, type ChartSlice } from "@virtari-packages/charts-core";
import { useMemo, type ReactNode } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, Sector, type RadialBarSectorProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ChartValue } from "./ChartValue";
import { useCurveMotion } from "./parts";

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
  const motion = useCurveMotion();
  /* Recharts draws the first row innermost. */
  const rings = useMemo(() => data.map((slice, i) => ({ ...slice, label: seriesLabel(slice), paint: chartColor(slice.color, i), index: i })).reverse(), [data]);
  return (
    <ChartFrame
      {...frame}
      kind="ring"
      series={data.map((slice) => ({ ...slice, value: write(slice.value) }))}
      legend={legend}
      toggleable={false}
      table={{ head: ["", write(max)], rows: data.map((s) => [seriesLabel(s), write(s.value)]) }}
      summary={data.map((s) => `${seriesLabel(s)} ${write(s.value)} / ${write(max)}`).join(", ")}
    >
      {({ focus, setFocus, setActive, dim, height, rtl }) => {
        const shown = data.find((slice) => slice.key === focus) ?? data[0];
        const point = (index: number | null) => {
          const slice = index === null ? undefined : data[index];
          setFocus(slice?.key ?? null);
          setActive(slice && index !== null ? { index, label: seriesLabel(slice), value: slice.value, row: { ...slice } } : null);
        };
        return (
          <>
            <RadialBarChart
              responsive width="100%" height={height} data={rings} innerRadius="46%" outerRadius="100%" startAngle={90} endAngle={rtl ? 450 : -270}
              margin={{ top: 4, right: 4, bottom: 4, left: 4 }} barCategoryGap={3} accessibilityLayer={false}
            >
              <PolarAngleAxis type="number" domain={[0, max]} tick={false} axisLine={false} />
              <RadialBar
                {...motion}
                dataKey="value"
                cornerRadius={99}
                background={{ fill: "var(--vds-color-chart-track)" }}
                onMouseEnter={(_, index) => point(rings[index]?.index ?? null)}
                onMouseLeave={() => point(null)}
                shape={(ring: RadialBarSectorProps) => {
                  const slice = rings[ring.index];
                  return slice ? (
                    <g className="vds-chart-slice" data-dim={dim(slice.key) || undefined}>
                      <Sector
                        cx={ring.cx} cy={ring.cy} innerRadius={ring.innerRadius} outerRadius={ring.outerRadius} startAngle={ring.startAngle} endAngle={ring.endAngle}
                        cornerRadius={99} fill={slice.paint}
                      />
                    </g>
                  ) : <g />;
                }}
              />
            </RadialBarChart>
            {shown && (
              <div className="vds-chart-center" data-ring dir={rtl ? "rtl" : "ltr"} data-vds-dir="">
                <ChartValue tight value={shown.value} format={frame.format} locale={frame.locale} />
                <span className="vds-chart-caption vds-bidi">{focus === null && caption ? caption : seriesLabel(shown)}</span>
              </div>
            )}
          </>
        );
      }}
    </ChartFrame>
  );
}
