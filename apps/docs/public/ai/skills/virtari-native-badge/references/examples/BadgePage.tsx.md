# Original documentation page

Source ID: `native/apps/example/src/pages/BadgePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconArrowRight from "@tabler/icons-react-native/IconArrowRight";
import { Badge, type BadgeColor, type BadgeSize, type BadgeVariant } from "@virtari-packages/native-badge";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const COLORS: BadgeColor[] = ["primary", "success", "warning", "danger", "info", "accent", "neutral"];
const VARIANTS: BadgeVariant[] = ["soft", "solid", "outline", "soft-outline", "subtle"];
const SIZES: BadgeSize[] = ["xs", "sm", "md", "lg"];
const START = ["Design", "Research", "Handoff"];

export function BadgePage() {
  const theme = useTheme();
  const [unread, setUnread] = useState(8);
  const [tags, setTags] = useState(START);
  return (
    <>
      {VARIANTS.map((variant) => (
        <Demo key={variant} title={variant}>
          <DemoRow>{COLORS.map((color) => <Badge key={color} color={color} variant={variant} dot={variant === "subtle"}>{color}</Badge>)}</DemoRow>
        </Demo>
      ))}
      <Demo title="Sizes and shapes">
        <DemoRow>{SIZES.map((size) => <Badge key={size} size={size} dot>{size}</Badge>)}</DemoRow>
        <DemoRow>{SIZES.map((size) => <Badge key={size} size={size} shape="square" color="neutral">{`v2.${size}`}</Badge>)}</DemoRow>
      </Demo>
      <Demo title="Sections">
        <DemoRow>
          <Badge color="success" leftSection={<Icon icon={IconCheck} stroke={2.5} />}>Paid</Badge>
          <Badge size="lg" rightSection={<Icon icon={IconArrowRight} directional />} onPress={() => {}}>Release notes</Badge>
          <Badge size="lg" variant="outline" color="neutral" onPress={() => {}} disabled>Disabled</Badge>
        </DemoRow>
      </Demo>
      <Demo title="Counts" description="A number rolls to its next value.">
        <DemoRow>
          <Text weight="medium">Inbox</Text>
          <Badge variant="solid" color="danger" accessibilityLabel={`${unread} unread`}>{unread}</Badge>
          <Button size="xs" variant="soft" accessibilityLabel="Fewer" onPress={() => setUnread(Math.max(0, unread - 1))}>−</Button>
          <Button size="xs" variant="soft" accessibilityLabel="More" onPress={() => setUnread(unread + 1)}>+</Button>
        </DemoRow>
      </Demo>
      <Demo title="Removable">
        <DemoRow>
          {tags.map((tag) => <Badge key={tag} size="lg" color="neutral" onRemove={() => setTags(tags.filter((other) => other !== tag))}>{tag}</Badge>)}
          {tags.length < START.length ? <Button size="xs" variant="ghost" onPress={() => setTags(START)}>Reset</Button> : null}
        </DemoRow>
      </Demo>
      <Demo title="Status dots">
        {(["success", "warning", "neutral"] as const).map((color, i) => (
          <View key={color} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[2] }}>
            <Badge dotOnly size="lg" color={color} />
            <Text size="2">{["Available", "Away", "Offline"][i]}</Text>
          </View>
        ))}
      </Demo>
    </>
  );
}

```
