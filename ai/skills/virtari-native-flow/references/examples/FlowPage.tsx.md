# Original documentation page

Source ID: `native/apps/example/src/pages/FlowPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useRef, useState } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import {
  FlowCanvas, FlowHandle, FlowNodeBody, FlowNodeEyebrow, FlowNodeHeader, FlowNodeShell, FlowNodeStat, FlowNodeStatLabel, FlowNodeStatValue,
  FlowNodeStats, FlowNodeTitle, layoutElements,
  type FlowCanvasHandle, type FlowEdge, type FlowNode, type FlowNodeProps, type FlowTone,
} from "@virtari-packages/native-flow";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

type StepData = { eyebrow: string; title: string; text: string; tone: FlowTone; runs: string; rate: string };

function StepNode({ data }: FlowNodeProps<StepData>) {
  return (
    <FlowNodeShell tone={data.tone}>
      <FlowHandle type="target" tone={data.tone} />
      <FlowNodeHeader>
        <View style={{ flexShrink: 1 }}>
          <FlowNodeEyebrow>{data.eyebrow}</FlowNodeEyebrow>
          <FlowNodeTitle>{data.title}</FlowNodeTitle>
        </View>
      </FlowNodeHeader>
      <FlowNodeBody>{data.text}</FlowNodeBody>
      <FlowNodeStats>
        <FlowNodeStat tone={data.tone}><FlowNodeStatLabel>Runs</FlowNodeStatLabel><FlowNodeStatValue>{data.runs}</FlowNodeStatValue></FlowNodeStat>
        <FlowNodeStat tone={data.tone}><FlowNodeStatLabel>Success</FlowNodeStatLabel><FlowNodeStatValue>{data.rate}</FlowNodeStatValue></FlowNodeStat>
      </FlowNodeStats>
      <FlowHandle type="source" tone={data.tone} />
    </FlowNodeShell>
  );
}
const nodeTypes = { step: StepNode };

const PIPELINE: FlowNode[] = [
  { id: "trigger", type: "step", position: { x: 0, y: 0 }, data: { eyebrow: "Trigger", title: "New signup", text: "Starts when an account is created.", tone: "primary", runs: "1,284", rate: "100%" } },
  { id: "enrich", type: "step", position: { x: -168, y: 264 }, data: { eyebrow: "Action", title: "Enrich profile", text: "Looks up company and role.", tone: "info", runs: "1,201", rate: "93.5%" } },
  { id: "score", type: "step", position: { x: 168, y: 264 }, data: { eyebrow: "Action", title: "Score lead", text: "Ranks the account from 0 to 100.", tone: "accent", runs: "1,284", rate: "99.1%" } },
  { id: "notify", type: "step", position: { x: 0, y: 528 }, data: { eyebrow: "Output", title: "Notify sales", text: "Posts hot leads to the team channel.", tone: "success", runs: "412", rate: "98.8%" } },
];
const PIPELINE_EDGES: FlowEdge[] = [
  { id: "e1", source: "trigger", target: "enrich", type: "badge", data: { label: "always", tone: "info" } },
  { id: "e2", source: "trigger", target: "score", type: "badge", data: { label: "always", tone: "accent" } },
  { id: "e3", source: "enrich", target: "notify", type: "badge", animated: true, data: { label: "score > 80", tone: "success" } },
  { id: "e4", source: "score", target: "notify", type: "badge", data: { label: "on error", tone: "danger" } },
];

const SIMPLE: FlowNode[] = [
  { id: "a", position: { x: 0, y: 0 }, data: { label: "Draft" } },
  { id: "b", position: { x: -120, y: 120 }, data: { label: "Review" } },
  { id: "c", position: { x: 120, y: 120 }, data: { label: "Legal" } },
  { id: "d", position: { x: 0, y: 240 }, data: { label: "Publish" } },
];
const SIMPLE_EDGES: FlowEdge[] = [
  { id: "ab", source: "a", target: "b", type: "bezier" },
  { id: "ac", source: "a", target: "c", type: "bezier" },
  { id: "bd", source: "b", target: "d" },
  { id: "cd", source: "c", target: "d", type: "straight", markerEnd: null },
];

export function FlowPage() {
  const theme = useTheme();
  const flow = useRef<FlowCanvasHandle>(null);
  const [nodes, setNodes] = useState(PIPELINE);
  const [picked, setPicked] = useState("Nothing selected");
  const [simple, setSimple] = useState(SIMPLE);
  const [links, setLinks] = useState(SIMPLE_EDGES);

  const arrange = async (direction: "TB" | "LR") => {
    const laid = await layoutElements(nodes, PIPELINE_EDGES, { direction, defaultWidth: 272, defaultHeight: 200 });
    setNodes(laid.nodes);
    requestAnimationFrame(() => flow.current?.fitView());
  };

  return (
    <>
      <Demo title="Pipeline" description="Drag the canvas, pinch to zoom, drag a node. Nodes snap to the grid when dropped.">
        <FlowCanvas
          ref={flow}
          nodes={nodes}
          onNodesChange={setNodes}
          edges={PIPELINE_EDGES}
          nodeTypes={nodeTypes}
          showMiniMap
          onSelectionChange={({ nodes: chosen, edges }) => setPicked(chosen[0] ? `Node: ${String(chosen[0].data.title)}` : edges[0] ? `Edge: ${edges[0].data?.label ?? edges[0].id}` : "Nothing selected")}
          // virtari-allow VDN003: sample viewport for the canvas
          style={{ height: 420 }}
        />
        <Text size="2" tone="muted">{picked}</Text>
        <DemoRow>
          <Button size="sm" variant="soft" onPress={() => arrange("TB")}>Lay out down</Button>
          <Button size="sm" variant="soft" onPress={() => arrange("LR")}>Lay out across</Button>
          <Button size="sm" variant="ghost" onPress={() => { setNodes(PIPELINE); requestAnimationFrame(() => flow.current?.fitView()); }}>Reset</Button>
        </DemoRow>
      </Demo>

      <Demo title="Connect" description="Default nodes with curved, stepped and straight edges. Drag from the dot under a node to another node to connect them.">
        <FlowCanvas
          nodes={simple}
          onNodesChange={setSimple}
          edges={links}
          backgroundVariant="lines"
          onConnect={({ source, target }) => setLinks((now) => (now.some((edge) => edge.source === source && edge.target === target) ? now : [...now, { id: `${source}-${target}`, source, target, animated: true }]))}
          // virtari-allow VDN003: sample viewport for the canvas
          style={{ height: 320 }}
        />
        <Text size="2" tone="muted">{`${links.length} edges`}</Text>
      </Demo>

      <Demo title="Read only" description="No dragging, no controls, no grid.">
        <View style={{ gap: theme.spacing.stackGap }}>
          {/* virtari-allow VDN003: sample viewport for the canvas */}
          <FlowCanvas defaultNodes={SIMPLE} edges={SIMPLE_EDGES} nodesDraggable={false} panOnDrag={false} zoomOnPinch={false} showControls={false} showBackground={false} elementsSelectable={false} style={{ height: 220 }} />
        </View>
      </Demo>
    </>
  );
}

```
