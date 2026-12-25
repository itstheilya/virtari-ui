import { useMemo, type ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { ContentStyleContext, Surface, controlText, useTheme, useCorner, CornerInside, type SurfaceProps } from "@virtari-packages/native-core";
import { FLOW, toneSolid, toneTint } from "./Flow.tokens";
import { useFlowNode } from "./context";
import type { FlowTone } from "./types";

export interface FlowNodeShellProps extends Omit<SurfaceProps, "role" | "radius"> {
  /** Defaults to the selection of the node it is rendered in. */
  selected?: boolean;
  tone?: FlowTone;
}

/** The card a custom node is built in: a tone strip on top and a ring when selected. */
export function FlowNodeShell({ selected: ownSelected, tone = "primary", style, children, ...props }: FlowNodeShellProps) {
  const theme = useTheme();
  const node = useFlowNode();
  const selected = ownSelected ?? node?.selected ?? false;
  const radius = theme.radius.card;
  return (
    <Surface
      {...props}
      role="surface"
      radius={radius}
      style={[
        { width: FLOW.nodeWidth, padding: theme.space[4], gap: theme.space[3] },
        selected ? { borderWidth: 1, borderColor: toneSolid(theme, tone), outlineStyle: "solid", outlineWidth: 2, outlineColor: toneSolid(theme, tone), outlineOffset: 0 } : null,
        style,
      ]}
    >
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: radius, borderTopLeftRadius: radius, borderTopRightRadius: radius, overflow: "hidden" }}>
        <View style={{ height: FLOW.strip, backgroundColor: toneSolid(theme, tone) }} />
      </View>
      <CornerInside outer={radius} gap={theme.space[4]}>{children}</CornerInside>
    </Surface>
  );
}

function Words({ children, text }: { children: ReactNode; text: "eyebrow" | "title" | "meta" | "label" | "value" }) {
  const theme = useTheme();
  const value = useMemo(() => {
    const { color } = theme;
    switch (text) {
      case "eyebrow": return { color: color.textMuted, text: [theme.type("xs", "medium"), { letterSpacing: theme.fontSize.xs * theme.tracking.wide, textTransform: "uppercase" as const }] };
      case "title": return { color: color.text, text: theme.type("base", "semibold", "tight") };
      case "meta": return { color: color.textMuted, text: theme.type("sm", "normal", "relaxed") };
      case "label": return { color: color.textMuted, text: theme.type("xs") };
      case "value": return { color: color.text, text: theme.type("sm", "semibold") };
    }
  }, [theme, text]);
  return <ContentStyleContext.Provider value={value}>{controlText(children)}</ContentStyleContext.Provider>;
}

const part = (text: Parameters<typeof Words>[0]["text"]) => function Part({ children, ...props }: ViewProps) {
  return <View {...props}><Words text={text}>{children}</Words></View>;
};

export function FlowNodeHeader({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: theme.space[2] }, style]} />;
}
export function FlowNodeFooter({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: theme.space[2] }, style]} />;
}
export function FlowNodeBody({ style, children, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ gap: theme.space[3] }, style]}><Words text="meta">{children}</Words></View>;
}
export const FlowNodeEyebrow = part("eyebrow");
export const FlowNodeTitle = part("title");
export const FlowNodeMeta = part("meta");
export const FlowNodeDescription = part("meta");
export const FlowNodeStatLabel = part("label");
export const FlowNodeStatValue = part("value");

/** Two stats side by side. */
export function FlowNodeStats({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ flexDirection: "row", gap: theme.space[2] }, style]} />;
}
export function FlowNodeStat({ tone = "neutral", style, ...props }: ViewProps & { tone?: FlowTone }) {
  const theme = useTheme();
  const radius = useCorner(theme.radius.md);
  return (
    <View
      {...props}
      style={[{ flex: 1, gap: theme.space[0.5], padding: theme.space[2.5], borderRadius: radius, borderWidth: 1, borderColor: theme.color.borderSubtle, backgroundColor: toneTint(theme, tone) }, style]}
    />
  );
}
export function FlowNodeActions({ style, ...props }: ViewProps) {
  const theme = useTheme();
  return <View {...props} style={[{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] }, style]} />;
}
