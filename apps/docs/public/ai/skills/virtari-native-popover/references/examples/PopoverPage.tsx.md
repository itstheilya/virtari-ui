# Original documentation page

Source ID: `native/apps/example/src/pages/PopoverPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconDots from "@tabler/icons-react-native/IconDots";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger, type PopoverContentProps, type PopoverSize } from "@virtari-packages/native-popover";
import { Heading, Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SIZES: PopoverSize[] = ["sm", "md", "lg", "xl"];
const SIDES = ["top", "bottom", "start", "end"] as const;
const ALIGN = ["start", "center", "end"] as const;

function Info({ label, ...props }: { label: string } & PopoverContentProps) {
  return (
    <Popover>
      <PopoverTrigger asChild><Button size="sm" variant="soft">{label}</Button></PopoverTrigger>
      <PopoverContent {...props}>Anyone with the link can view this board, but only members can comment.</PopoverContent>
    </Popover>
  );
}

export function PopoverPage() {
  const theme = useTheme();
  const [access, setAccess] = useState("Members only");
  return (
    <>
      <Demo title="Share a board" description="It grows out of its trigger and flips when there is no room.">
        <Popover>
          <PopoverTrigger asChild><Button style={{ alignSelf: "flex-start" }}>Share board</Button></PopoverTrigger>
          <PopoverContent align="start" accessibilityLabel="Share board" contentStyle={{ gap: theme.space[3] }}>
            <View style={{ gap: theme.spacing.labelGap }}>
              <Heading level={2} size="2">Who can open it?</Heading>
              <Text size="2" tone="muted">{`Now: ${access}`}</Text>
            </View>
            {["Members only", "Anyone with the link"].map((option) => (
              <PopoverClose key={option} asChild><Button variant="soft" onPress={() => setAccess(option)}>{option}</Button></PopoverClose>
            ))}
          </PopoverContent>
        </Popover>
      </Demo>
      <Demo title="Sizes" description="The widest it may grow. Short content stays narrow.">
        <DemoRow>{SIZES.map((size) => <Info key={size} label={size} size={size} />)}</DemoRow>
      </Demo>
      <Demo title="Placement">
        <DemoRow>{SIDES.map((side) => <Info key={side} label={side} side={side} size="sm" />)}</DemoRow>
        <DemoRow>{ALIGN.map((align) => <Info key={align} label={`align ${align}`} align={align} size="sm" />)}</DemoRow>
      </Demo>
      <Demo title="Own anchor" description="It opens next to the row, not the button.">
        <Popover>
          <PopoverAnchor style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text>Studio North</Text>
            <PopoverTrigger asChild><Button variant="ghost" color="contrast" accessibilityLabel="About Studio North"><Icon icon={IconDots} /></Button></PopoverTrigger>
          </PopoverAnchor>
          <PopoverContent>24 boards, 8 members.</PopoverContent>
        </Popover>
      </Demo>
      <Demo title="Long content" description="It scrolls inside the room it has.">
        <Popover>
          <PopoverTrigger asChild><Button variant="outline">Release notes</Button></PopoverTrigger>
          <PopoverContent contentStyle={{ gap: theme.space[2] }}>{Array.from({ length: 30 }, (_, i) => <Text key={i} size="2">{`Version 2.${30 - i}: faster search and fewer taps.`}</Text>)}</PopoverContent>
        </Popover>
      </Demo>
    </>
  );
}

```
