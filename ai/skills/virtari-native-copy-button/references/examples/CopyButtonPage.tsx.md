# Original documentation page

Source ID: `native/apps/example/src/pages/CopyButtonPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { CopyButton } from "@virtari-packages/native-copy-button";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

export function CopyButtonPage() {
  const theme = useTheme();
  const link = "virtari.app/s/9f3k2";
  return (
    <>
      <Demo title="On a value">
        <Surface radius={theme.radius.card} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIcon, paddingVertical: theme.space[2], paddingStart: theme.space[4], paddingEnd: theme.space[2] }}>
          <View style={{ flex: 1 }}><Text truncate>{link}</Text></View>
          <CopyButton text={link} copyLabel="Copy link" />
        </Surface>
      </Demo>
      <Demo title="Variants">
        <DemoRow>{(["ghost", "outline", "soft"] as const).map((variant) => <CopyButton key={variant} variant={variant} text={variant} label={`Copy ${variant}`} />)}</DemoRow>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>{(["2xs", "xs", "sm", "md", "lg"] as const).map((size) => <CopyButton key={size} size={size} variant="outline" text={size} copyLabel={`Copy ${size}`} />)}</DemoRow>
        <DemoRow><CopyButton size="xs" variant="soft" text="a" label="Small" /><CopyButton size="lg" variant="soft" text="b" label="Large" /><CopyButton disabled text="c" label="Disabled" /></DemoRow>
      </Demo>
    </>
  );
}

```
