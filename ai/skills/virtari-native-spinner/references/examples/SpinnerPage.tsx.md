# Original documentation page

Source ID: `native/apps/example/src/pages/SpinnerPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Spinner, type SpinnerColor, type SpinnerSize, type SpinnerSpeed, type SpinnerVariant } from "@virtari-packages/native-spinner";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const VARIANTS: SpinnerVariant[] = ["ring", "segments", "dots", "bars", "ripple", "orbit"];
const SIZES: SpinnerSize[] = ["xs", "sm", "md", "lg", "xl"];
const COLORS: SpinnerColor[] = ["primary", "success", "warning", "danger", "info", "accent", "neutral"];
const SPEEDS: SpinnerSpeed[] = ["slow", "normal", "fast"];

export function SpinnerPage() {
  const theme = useTheme();
  return (
    <>
      {VARIANTS.map((variant) => (
        <Demo key={variant} title={variant}><DemoRow>{SIZES.map((size) => <Spinner key={size} variant={variant} size={size} />)}</DemoRow></Demo>
      ))}
      <Demo title="Colors"><DemoRow>{COLORS.map((color) => <Spinner key={color} color={color} size="lg" />)}</DemoRow></Demo>
      <Demo title="Speeds"><DemoRow>{SPEEDS.map((speed) => <Spinner key={speed} speed={speed} size="lg" variant="segments" />)}</DemoRow></Demo>
      <Demo title="With words" description="The words are read, so the spinner is silent.">
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[2] }}>
          <Spinner size="sm" label="" /><Text tone="muted">Syncing 12 files</Text>
        </View>
        <View style={{ padding: theme.space[4], borderRadius: theme.radius.card, backgroundColor: theme.color.primarySolid, alignItems: "center" }}>
          <ContentStyleContext.Provider value={{ color: theme.color.onPrimary }}><Spinner color="current" variant="dots" size="lg" label="Connecting" /></ContentStyleContext.Provider>
        </View>
      </Demo>
    </>
  );
}

```
