# Original documentation page

Source ID: `native/apps/example/src/pages/SkeletonPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Avatar } from "@virtari-packages/native-avatar";
import { Button } from "@virtari-packages/native-button";
import { Card } from "@virtari-packages/native-card";
import { useTheme } from "@virtari-packages/native-core";
import { Skeleton, SkeletonSwap } from "@virtari-packages/native-skeleton";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

export function SkeletonPage() {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const row = { flexDirection: "row", alignItems: "center", gap: theme.space[3] } as const;
  return (
    <>
      <Demo title="Shapes">
        <Skeleton />
        <Skeleton width="75%" />
        <Skeleton width="50%" height={12} />
        <DemoRow><Skeleton circle width={48} /><Skeleton width={96} height={36} /></DemoRow>
      </Demo>
      <Demo title="Swap" description="The placeholder dissolves over the content that replaces it.">
        <Card>
          <SkeletonSwap
            loading={loading}
            placeholder={(
              <View style={row}>
                <Skeleton circle width={40} />
                <View style={{ flex: 1, gap: theme.space[1], paddingVertical: theme.space[1] }}><Skeleton width="55%" /><Skeleton width="85%" height={14} /></View>
              </View>
            )}
          >
            <View style={row}>
              <Avatar alt="" fallback="AH" color="auto" />
              <View style={{ flex: 1 }}><Text weight="medium">Aria Hosseini</Text><Text size="2" tone="muted">Shared the final mockups</Text></View>
            </View>
          </SkeletonSwap>
        </Card>
        <Button variant="soft" onPress={() => setLoading(!loading)}>{loading ? "Finish loading" : "Load again"}</Button>
      </Demo>
    </>
  );
}

```
