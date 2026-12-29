import { createFormatter, seriesLabel, type ChartSlice } from "@virtari-packages/charts-core";
import { useMemo, useState, type CSSProperties } from "react";
import { Treemap, type TreemapNode } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { FloatingTip, type TipState } from "./ChartTooltip";
import { useWidth } from "./useWidth";

export interface TreemapChartProps extends ChartBaseProps {
  data: readonly ChartSlice[];
  /** "scale" shades one hue by value. "categorical" uses the color of each item. */
  coloring?: "scale" | "categorical";
  onSelect?: (item: ChartSlice, index: number) => void;
}

/** Parts of a whole when there are too many for a donut. */
export function TreemapChart({ data, coloring = "scale", onSelect, ...frame }: TreemapChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const rows = data.map((item) => [seriesLabel(item), write(item.value), percent(item.value / total)]);
  return (
    <ChartFrame {...frame} kind="treemap" table={{ head: ["", "Σ", "%"], rows }} summary={rows.map((row) => row.join(" ")).join(", ")}>
      {(state) => <TreemapPlot data={data} coloring={coloring} percent={(value) => percent(value / total)} state={state} onSelect={onSelect} />}
    </ChartFrame>
  );
}

function TreemapPlot({ data, coloring, percent, state, onSelect }: {
  data: readonly ChartSlice[]; coloring: "scale" | "categorical"; percent: (value: number) => string; state: FrameState; onSelect?: TreemapChartProps["onSelect"];
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<TipState | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const items = useMemo(() => data.map((item) => ({ key: item.key, name: item.key, value: item.value })), [data]);
  const max = Math.max(...data.map((item) => item.value), 1);
  const leave = () => {
    setTip(null);
    setActive(null);
    state.setActive(null);
  };

  const Tile = (node: TreemapNode) => {
    const index = data.findIndex((item) => item.key === node.name);
    const item = data[index];
    if (!item || node.depth === 0) return <g />;
    const w = Math.max(0, node.width - 3);
    const h = Math.max(0, node.height - 3);
    /* Mixed into the surface, so one hue runs from quiet to full in every theme. */
    const share = Math.round(22 + 78 * Math.sqrt(Math.max(0, item.value) / max));
    const fill = coloring === "categorical" ? chartColor(item.color, index) : `color-mix(in oklab, var(--vds-color-chart-1) ${share}%, var(--_chart-surface))`;
    const x = state.rtl ? width - node.x - node.width : node.x;
    const label = seriesLabel(item);
    return (
      <g
        className="vds-chart-tile"
        data-dim={(active !== null && active !== item.key) || undefined}
        data-pressable={onSelect ? true : undefined}
        style={{ transform: `translate(${x}px, ${node.y}px)` }}
        onClick={() => onSelect?.(item, index)}
        onPointerEnter={() => {
          setActive(item.key);
          setTip({ x: x + node.width / 2, y: node.y + 8, title: label, rows: [{ key: "v", label: percent(item.value), value: state.format(item.value), color: fill }] });
          state.setActive({ index, label, value: item.value, row: { ...item } });
        }}
        onPointerLeave={leave}
      >
        <rect width={w} height={h} rx={Math.min(8, w / 4, h / 4)} fill={fill} />
        {w > 64 && h > 36 && (
          <foreignObject width={w} height={h}>
            <div className="vds-chart-tile-text" style={{ "--_fill": fill } as CSSProperties} dir={state.rtl ? "rtl" : "ltr"} data-vds-dir="">
              <span>{label}</span>
              {h > 52 && <span>{state.format(item.value)}</span>}
            </div>
          </foreignObject>
        )}
      </g>
    );
  };

  return (
    <div ref={ref} className="vds-chart-fill">
      {width > 0 && (
        <Treemap width={width} height={state.height} data={items} dataKey="value" nameKey="name" aspectRatio={1.5} isAnimationActive={false} content={Tile} />
      )}
      <FloatingTip tip={tip} />
    </div>
  );
}
