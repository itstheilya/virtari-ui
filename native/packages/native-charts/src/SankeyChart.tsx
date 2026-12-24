import { createFormatter, resolveSankey, seriesLabel, type SankeyLinkInput, type SankeyNodeInput } from "@virtari-packages/charts-core";
import { sankey, sankeyJustify } from "d3-sankey";
import { fadeTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, useState } from "react";
import { PixelRatio, Text } from "react-native";
import { ReduceMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { Group, LinearGradient, Path, RoundedRect, Skia, vec } from "react-native-skia";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { CHART, STAGGER, chartColor, useChartStyles } from "./Charts.tokens";
import { MarkPlot, useMark } from "./MarkPlot";
import { FLUID } from "./motion";

export interface SankeyChartProps extends ChartBaseProps {
  nodes: readonly SankeyNodeInput[];
  links: readonly SankeyLinkInput[];
}

type Flow = ReturnType<typeof resolveSankey>[number];
interface NodeShape { x: number; y: number; width: number; height: number; value: number }
interface FlowShape { x0: number; x1: number; y0: number; y1: number; width: number }

function arrange(count: number, flows: readonly Flow[], width: number, height: number, rtl: boolean): { nodes: NodeShape[]; flows: FlowShape[] } {
  if (!flows.length || !(width > 0)) return { nodes: [], flows: [] };
  const graph = sankey<{ id: number }, object>()
    .nodeId((node) => node.id).nodeAlign(sankeyJustify).nodeSort(null).linkSort(null)
    .nodeWidth(CHART.sankeyNode).nodePadding(width < 480 ? 14 : 22).extent([[2, 8], [width - 2, height - 8]]).iterations(48)({
      nodes: Array.from({ length: count }, (_, id) => ({ id })), links: flows.map((flow) => ({ ...flow })),
    });
  const flip = (x: number) => (rtl ? width - x : x);
  return {
    nodes: graph.nodes.map((n) => ({ x: rtl ? width - n.x1! : n.x0!, y: n.y0!, width: n.x1! - n.x0!, height: Math.max(2, n.y1! - n.y0!), value: n.value ?? 0 })),
    flows: graph.links.map((l) => ({
      x0: flip((l.source as { x1?: number }).x1!), x1: flip((l.target as { x0?: number }).x0!), y0: l.y0!, y1: l.y1!, width: Math.max(1, l.width ?? 1),
    })),
  };
}

/** Height of the middle of a flow at x. */
function flowAt({ x0, x1, y0, y1 }: FlowShape, x: number) {
  /* With both controls at half way, x is a cubic in t; a few halvings are close enough for a finger. */
  const goal = (x - x0) / (x1 - x0);
  let low = 0;
  let high = 1;
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    if (1.5 * t * (1 - t) + t * t * t < goal) low = t;
    else high = t;
  }
  return y0 + (y1 - y0) * low * low * (3 - 2 * low);
}

/** How amounts flow from sources to targets. A touched node or flow fades everything it does not meet. */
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

/** Nodes come first and flows after them, so one number can stand for either. */
function SankeyPlot({ nodes, links, state }: { nodes: readonly SankeyNodeInput[]; links: readonly SankeyLinkInput[]; state: FrameState }) {
  const styles = useChartStyles();
  const { theme, height, rtl } = state;
  const [size, setSize] = useState(0);
  const flows = useMemo(() => resolveSankey(nodes, links), [nodes, links]);
  const shape = useMemo(() => arrange(nodes.length, flows, size, height, rtl), [nodes.length, flows, size, height, rtl]);
  const color = (index: number) => chartColor(theme, nodes[index]?.color, index);
  const count = nodes.length;
  const nameOf = (i: number) => {
    const flow = flows[i - count];
    return flow ? `${seriesLabel(nodes[flow.source]!)} → ${seriesLabel(nodes[flow.target]!)}` : seriesLabel(nodes[i] ?? { key: "" });
  };
  const valueOf = (i: number) => (i < count ? shape.nodes[i]?.value : flows[i - count]?.value) ?? 0;
  const { active, onActive } = useMark(state, (i) => ({ label: nameOf(i), value: valueOf(i), row: { ...(i < count ? nodes[i] : flows[i - count]) } }));
  const meets = (flow: number) => active === null || active === flow + count || flows[flow]!.source === active || flows[flow]!.target === active;
  const joined = (node: number) => active === null || active === node || flows.some((f, i) => meets(i) && (f.source === node || f.target === node));
  const line = theme.fontSize.xs * PixelRatio.getFontScale() * 1.4;
  const node = active === null ? undefined : shape.nodes[active];
  const flow = active === null ? undefined : shape.flows[active - count];

  return (
    <MarkPlot
      state={state} height={height} count={count + flows.length} active={active} onActive={onActive} onWidth={setSize}
      words={active === null ? undefined : `${nameOf(active)}, ${state.format(valueOf(active))}`}
      hit={(x, y) => {
        const found = shape.nodes.findIndex((n) => x >= n.x - 14 && x <= n.x + n.width + 14 && y >= n.y - 4 && y <= n.y + n.height + 4);
        if (found >= 0) return found;
        let best: number | null = null;
        let near = 10;
        shape.flows.forEach((f, i) => {
          if ((x - f.x0) * (x - f.x1) > 0) return;
          const away = Math.max(0, Math.abs(flowAt(f, x) - y) - f.width / 2);
          if (away < near) { near = away; best = i + count; }
        });
        return best;
      }}
      overlay={(width) => (
        <>
          {shape.nodes.map((n, i) => {
            if (n.height <= 12) return null;
            const right = n.x + n.width / 2 > width * 0.7;
            const left = n.x + n.width / 2 < width * 0.3;
            /* Names stand on the side toward the middle, so they stay inside the plot. */
            const before = rtl ? !left : right;
            return (
              <Text
                key={nodes[i]!.key} numberOfLines={1}
                style={[styles.nodeName, { position: "absolute", top: n.y + n.height / 2 - line / 2, lineHeight: line, opacity: joined(i) ? 1 : 0.22 }, before ? { right: width - n.x + 8, textAlign: "right" } : { left: n.x + n.width + 8, textAlign: "left" }]}
              >
                {seriesLabel(nodes[i]!)}
                {width >= 480 && <Text style={styles.funnelCaption}>{`  ${state.format(n.value)}`}</Text>}
              </Text>
            );
          })}
          <MarkTip
            tip={active === null || !(node || flow) ? null : {
              x: node ? node.x + node.width / 2 : (flow!.x0 + flow!.x1) / 2, y: node ? node.y : (flow!.y0 + flow!.y1 - flow!.width) / 2, title: nameOf(active),
              rows: [{ key: "v", label: "", value: state.format(valueOf(active)), color: color(active < count ? active : flows[active - count]!.source) }],
            }}
            width={width} reduced={state.reduced}
          />
        </>
      )}
    >
      {() => (
        <>
          {shape.flows.map((f, i) => (
            <FlowMark key={`${links[i]?.source} ${links[i]?.target} ${i}`} {...f} index={i} reduced={state.reduced} from={color(flows[i]!.source)} to={color(flows[i]!.target)} opacity={active === null ? 0.32 : meets(i) ? 0.62 : 0.08} />
          ))}
          {shape.nodes.map((n, i) => <NodeMark key={nodes[i]!.key} {...n} color={color(i)} dim={!joined(i)} />)}
        </>
      )}
    </MarkPlot>
  );
}

function NodeMark({ x, y, width, height, color, dim }: NodeShape & { color: string; dim: boolean }) {
  const opacity = useSharedValue(1);
  useEffect(() => { opacity.value = fadeTo(dim ? 0.22 : 1, "normal"); }, [dim, opacity]);
  return <RoundedRect x={x} y={y} width={width} height={height} r={4} color={color} opacity={opacity} />;
}

function FlowMark({ x0, x1, y0, y1, width, index, reduced, from, to, opacity }: FlowShape & { index: number; reduced: boolean; from: string; to: string; opacity: number }) {
  const drawn = useSharedValue(reduced ? 1 : 0);
  const seen = useSharedValue(opacity);
  useEffect(() => {
    if (!reduced) drawn.value = withDelay(index * STAGGER.flow, withTiming(1, { duration: 900, easing: FLUID, reduceMotion: ReduceMotion.Never }), ReduceMotion.Never);
  }, [drawn, index, reduced]);
  useEffect(() => { seen.value = fadeTo(opacity, "normal"); }, [opacity, seen]);
  const middle = (x0 + x1) / 2;
  const path = useMemo(() => Skia.PathBuilder.Make().moveTo(x0, y0).cubicTo(middle, y0, middle, y1, x1, y1).detach(), [x0, y0, x1, y1, middle]);
  return (
    <Group opacity={seen}>
      <Path path={path} style="stroke" strokeWidth={width} start={0} end={drawn}>
        <LinearGradient start={vec(x0, 0)} end={vec(x1, 0)} colors={[from, to]} />
      </Path>
    </Group>
  );
}
