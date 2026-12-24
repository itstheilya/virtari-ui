import type { Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";
import type { FlowTone } from "./types";

export type FlowHandleSize = "sm" | "md";

export const FLOW = {
  /** Nodes live in a layer this far from the origin on every side, so a node at a negative position can still be touched. */
  reach: 5000,
  grid: 24,
  fitPadding: 0.18,
  minZoom: 0.25,
  maxZoom: 1.5,
  zoomStep: 1.3,
  nodeWidth: 272,
  simpleWidth: 160,
  strip: 3,
  lift: 1.03,
  handle: { sm: 13, md: 15 } as Record<FlowHandleSize, number>,
  /** How near a finger must land to a source handle to start a connection. */
  handleReach: 22,
  edge: 2,
  badgeEdge: 4.5,
  halo: 10,
  arrow: 9,
  edgeReach: 14,
  dash: [10, 8] as const,
  dashTime: 950,
  labelLift: 22,
  dot: 8,
  control: 40,
  miniMap: { width: 120, height: 84, padding: 8 },
};

export function toneSolid({ color }: Theme, tone: FlowTone): string {
  return tone === "neutral" ? color.textMuted : color[`${tone}Solid`];
}
export function toneText({ color }: Theme, tone: FlowTone): string {
  return tone === "neutral" ? color.text : color[`${tone}Text`];
}
export function toneTint({ color }: Theme, tone: FlowTone): string {
  return withAlpha(tone === "neutral" ? color.bgSubtle : color[`${tone}BgSubtle`], 0.6);
}
