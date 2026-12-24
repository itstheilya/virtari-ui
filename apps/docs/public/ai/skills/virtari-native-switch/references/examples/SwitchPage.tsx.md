# Original documentation page

Source ID: `native/apps/example/src/pages/SwitchPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Switch } from "@virtari-packages/native-switch";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SETTINGS = [["Push notifications", "Messages and mentions"], ["Sounds", "Only while the app is open"], ["Weekly summary", "Every Monday by email"]] as const;

export function SwitchPage() {
  const theme = useTheme();
  const [on, setOn] = useState<Record<string, boolean>>({ "Push notifications": true });
  return (
    <>
      <Demo title="Settings" description="Tap, or drag the knob.">
        <Surface radius={theme.radius.card} style={{ paddingHorizontal: theme.space[4], paddingVertical: theme.space[2] }}>
          {SETTINGS.map(([name, help]) => (
            <View key={name} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.slotGap, paddingVertical: theme.space[2.5] }}>
              <View style={{ flex: 1 }}>
                <Text size="3" weight="medium">{name}</Text>
                <Text size="2" tone="muted">{help}</Text>
              </View>
              <Switch accessibilityLabel={name} accessibilityHint={help} checked={on[name] ?? false} onCheckedChange={(next) => setOn((now) => ({ ...now, [name]: next }))} />
            </View>
          ))}
        </Surface>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>{(["sm", "md", "lg"] as const).map((size) => <Switch key={size} size={size} defaultChecked accessibilityLabel={`Size ${size}`} />)}</DemoRow>
        <DemoRow>{(["sm", "md", "lg"] as const).map((size) => <Switch key={size} size={size} accessibilityLabel={`Off ${size}`} />)}</DemoRow>
      </Demo>
      <Demo title="States" description="Disabled, read-only and invalid.">
        <DemoRow>
          <Switch disabled accessibilityLabel="Disabled off" />
          <Switch disabled defaultChecked accessibilityLabel="Disabled on" />
          <Switch readOnly defaultChecked accessibilityLabel="Read only" />
          <Switch invalid accessibilityLabel="Invalid" />
          <Switch checked={false} accessibilityLabel="Refuses" />
        </DemoRow>
      </Demo>
    </>
  );
}

```
