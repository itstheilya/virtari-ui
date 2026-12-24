# Original documentation page

Source ID: `native/apps/example/src/pages/ScrollAreaPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { ScrollArea } from "@virtari-packages/native-scroll-area";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const TOPICS = ["All", "Design", "Engineering", "Research", "Marketing", "Finance", "Support", "People"];

function Tag({ children }: { children: string }) {
  const theme = useTheme();
  return <View style={{ paddingHorizontal: theme.space[4], paddingVertical: theme.space[2], borderRadius: theme.radius.full, backgroundColor: theme.color.bgMuted }}><Text size="2" weight="medium">{children}</Text></View>;
}

export function ScrollAreaPage() {
  const theme = useTheme();
  const [count, setCount] = useState(8);
  const row = { flexDirection: "row", gap: theme.spacing.clusterGap } as const;
  const tags = <View style={row}>{TOPICS.map((name) => <Tag key={name}>{name}</Tag>)}</View>;
  const rows = (length: number) => Array.from({ length }, (_, index) => (
    <View key={index} style={{ paddingVertical: theme.space[3], borderBottomWidth: 1, borderColor: theme.color.borderMuted }}><Text size="2">{`Message ${index + 1}`}</Text></View>
  ));
  return (
    <>
      <Demo title="Edge fades" description="An edge fades only while there is more behind it."><ScrollArea orientation="horizontal" mask>{tags}</ScrollArea></Demo>
      <Demo title="Arrows outside"><ScrollArea orientation="horizontal" mask arrows>{tags}</ScrollArea></Demo>
      <Demo title="Arrows inside"><ScrollArea orientation="horizontal" mask={64} arrows arrowPlacement="inner">{tags}</ScrollArea></Demo>
      <Demo title="Panel that loads more" description={`${count} messages`}>
        <Surface radius={theme.radius.card} style={{ paddingHorizontal: theme.spacing.slotGap }}>
          {/* virtari-allow VDN003: sample viewport that the list scrolls in */}
          <ScrollArea mask maskColor={theme.surface.surface.solid} style={{ height: 220 }} endThreshold={40} onEndReached={() => setCount((now) => Math.min(now + 8, 40))}>{rows(count)}</ScrollArea>
        </Surface>
      </Demo>
      <Demo title="Marquee" description="Drag it, throw it, or pause it."><ScrollArea marquee mask marqueeDuration={16}>{TOPICS.slice(1).map((name) => <Tag key={name}>{name}</Tag>)}</ScrollArea></Demo>
      <Demo title="Both directions">
        {/* virtari-allow VDN003: sample viewport that the list scrolls in */}
        <ScrollArea orientation="both" style={{ height: 160 }}>
          {/* virtari-allow VDN003: wider than the screen to show scrolling */}
          <View style={{ width: 640, gap: theme.space[2] }}>{Array.from({ length: 6 }, (_, line) => <View key={line} style={row}>{TOPICS.map((name) => <Tag key={name}>{`${name} ${line + 1}`}</Tag>)}</View>)}</View>
        </ScrollArea>
      </Demo>
    </>
  );
}

```
