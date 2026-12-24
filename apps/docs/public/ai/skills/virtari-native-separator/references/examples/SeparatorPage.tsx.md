# Original documentation page

Source ID: `native/apps/example/src/pages/SeparatorPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Separator } from "@virtari-packages/native-separator";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

export function SeparatorPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Horizontal">
        <Text>Account</Text>
        <Separator />
        <Text>Notifications</Text>
      </Demo>
      <Demo title="Vertical">
        <View style={{ flexDirection: "row", gap: theme.space[3] }}>
          <Text size="2">Edit</Text><Separator orientation="vertical" /><Text size="2">Share</Text><Separator orientation="vertical" /><Text size="2">Move</Text>
        </View>
      </Demo>
      <Demo title="With words">
        <Button fullWidth>Continue with email</Button>
        <Separator label="or" />
        <Button fullWidth variant="outline">Use a passkey</Button>
        <Separator label="A longer label that has to wrap on a narrow phone screen" />
      </Demo>
    </>
  );
}

```
