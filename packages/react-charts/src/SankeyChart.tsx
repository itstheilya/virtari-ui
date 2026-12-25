import { createFormatter, resolveSankey, seriesLabel, type SankeyLinkInput, type SankeyNodeInput } from "@virtari-packages/charts-core";
import { useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { Sankey, type SankeyLinkProps, type SankeyNodeProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { FloatingTip, type TipState } from "./ChartTooltip";
import { useWidth } from "./useWidth";

export interface SankeyChartProps extends ChartBaseProps {
  nodes: readonly SankeyNodeInput[];
  links: readonly SankeyLinkInput[];
}

/** How amounts flow from sources to targets. Pointing at a node or a flow fades everything it does not touch. */
export function SankeyChart({ nodes, links, height = 320, ...frame }: SankeyChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const name = new Map(nodes.map((node) => [node.key, seriesLabel(node)]));
  const rows = links.map((l) => [`${name.get(l.source) ?? l.source} → ${name.get(l.target) ?? l.target}`, write(l.value)]);
  return (
    <ChartFrame {...frame} height={height} kind="sankey" table={{ head: ["", "Σ"], rows }} summary={rows.map((row) => row.join(" ")).join(", ")}>
      {(state) => <SankeyPlot nodes={nodes} links={links} state={state} />}
    </ChartFrame>
  );
}

function SankeyPlot({ nodes, links, state }: { nodes: readonly SankeyNodeInput[]; links: readonly SankeyLinkInput[]; state: FrameState }) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<TipState | null>(null);
  const [focus, setFocus] = useState<{ node?: number; link?: number } | null>(null);
  const plot = useRef<HTMLElement | null>(null);
  const flows = useMemo(() => resolveSankey(nodes, links), [nodes, links]);
  const data = useMemo(() => ({ nodes: nodes.map((node) => ({ ...node, name: seriesLabel(node) })), links: flows }), [nodes, flows]);
  const color = (index: number) => chartColor(nodes[index]?.color, index);
  const total = Math.max(1, Math.max(...nodes.map((_, i) => flows.reduce((sum, f) => sum + (f.source === i ? f.value : 0), 0))));
  const compact = width < 480;
  const touches = (link: number) => {
    if (!focus) return true;
    const flow = flows[link];
    return focus.link !== undefined ? focus.link === link : flow?.source === focus.node || flow?.target === focus.node;
  };
  const leave = () => {
    setFocus(null);
    setTip(null);
    state.setActive(null);
  };
  const { rtl } = state;
  /* The drawing is mirrored for right to left, so labels are mirrored back and tips use the flipped position. */
  const screenX = (x: number) => (rtl ? width - x : x);

  const Node = ({ x, y, width: w, height: h, index, payload }: SankeyNodeProps) => {
    const value = Number(payload.value);
    const ends = x + w > width * 0.7;
    const connected = !focus || focus.node === index || flows.some((f, i) => touches(i) && (f.source === index || f.target === index));
    const label = seriesLabel(nodes[index] ?? { key: "" });
    const anchor = ends !== rtl ? "end" : "start";
    const enter = () => {
      setFocus({ node: index });
      setTip({ x: screenX(x + w / 2), y, title: label, rows: [{ key: "v", label: "", value: state.format(value), color: color(index) }] });
      state.setActive({ index, label, value, row: { ...nodes[index] } });
    };
    return (
      <g className="vds-chart-sankey-node" data-dim={!connected || undefined} onPointerEnter={enter} onPointerLeave={leave}>
        <rect x={x - 6} y={y} width={w + 12} height={h} fill="transparent" />
        <rect x={x} y={y} width={w} height={Math.max(h, 2)} rx={Math.min(4, w / 2)} fill={color(index)} />
        {h > 12 && (
          <text x={0} y={0} transform={`translate(${ends ? x - 8 : x + w + 8} ${y + h / 2})${rtl ? " scale(-1 1)" : ""}`} textAnchor={anchor} dominantBaseline="middle">
            <tspan className="vds-chart-sankey-name">{label}</tspan>
            {!compact && <tspan className="vds-chart-sankey-value" dx={6}>{state.format(value)}</tspan>}
          </text>
        )}
      </g>
    );
  };

  const Link = (link: SankeyLinkProps) => {
    const { index, sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth, payload } = link;
    const flow = flows[index];
    if (!flow) return <path d="" />;
    const on = touches(index);
    return (
      <g onPointerEnter={() => {
        setFocus({ link: index });
        const title = `${seriesLabel(nodes[flow.source]!)} → ${seriesLabel(nodes[flow.target]!)}`;
        setTip({ x: screenX((sourceX + targetX) / 2), y: (sourceY + targetY) / 2 - linkWidth / 2, title, rows: [{ key: "v", label: "", value: state.format(payload.value), color: color(flow.source) }] });
        state.setActive({ index, label: title, value: payload.value, row: { ...flow } });
      }} onPointerLeave={leave}>
        <linearGradient id={`${id}${index}`} gradientUnits="userSpaceOnUse" x1={sourceX} x2={targetX} y1={0} y2={0}>
          <stop offset="0%" stopColor={color(flow.source)} />
          <stop offset="100%" stopColor={color(flow.target)} />
        </linearGradient>
        <path
          className="vds-chart-sankey-link"
          data-on={(focus && on) || undefined}
          data-dim={!on || undefined}
          pathLength={1}
          d={`M${sourceX},${sourceY}C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`}
          stroke={`url(#${id}${index})`}
          strokeWidth={Math.max(1, linkWidth)}
          style={{ "--_i": index, "--_share": payload.value / total } as CSSProperties}
        />
      </g>
    );
  };

  return (
    <div ref={(node) => { ref.current = node; plot.current = node; }} className="vds-chart-fill">
      {/* Recharts lays an empty flow list out as NaN. */}
      {width > 0 && flows.length > 0 && (
        <div style={{ transform: rtl ? "scaleX(-1)" : undefined }}>
          <Sankey
            width={width} height={state.height} data={data} node={Node} link={Link} nodeWidth={10} nodePadding={compact ? 14 : 22} linkCurvature={0.5} iterations={48} sort={false}
            margin={{ top: 8, right: 2, bottom: 8, left: 2 }}
          />
        </div>
      )}
      <FloatingTip tip={tip} />
    </div>
  );
}
