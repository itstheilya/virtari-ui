# Original documentation page

Source ID: `native/apps/example/src/pages/VisuallyHiddenPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { VisuallyHidden } from "@virtari-packages/native-visually-hidden";
import { Demo } from "../Demo";

const DAYS = [["Mon", 32], ["Tue", 48], ["Wed", 40], ["Thu", 64], ["Fri", 56]] as const;

export function VisuallyHiddenPage() {
  const theme = useTheme();
  return (
    <Demo title="Words behind a drawing" description="A screen reader hears one sentence. The bars stay silent.">
      <View>
        <VisuallyHidden>Sales rose from 32 on Monday to 56 on Friday, with a high of 64 on Thursday.</VisuallyHidden>
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flexDirection: "row", alignItems: "flex-end", gap: theme.spacing.clusterGap }}>
          {DAYS.map(([day, sales]) => (
            <View key={day} style={{ flex: 1, alignItems: "center", gap: theme.space[1] }}>
              <View style={{ width: "100%", height: sales * 1.5, borderRadius: theme.radius.xs, backgroundColor: theme.color.chart1 }} />
              <Text size="1" tone="muted">{day}</Text>
            </View>
          ))}
        </View>
      </View>
    </Demo>
  );
}

```
