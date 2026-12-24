# Original documentation page

Source ID: `native/apps/example/src/pages/FlagPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Flag, countryCodes, type CountryCode, type FlagSize } from "@virtari-packages/native-flag";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SIZES: FlagSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
const OFFICES: [CountryCode, string, string][] = [["ir", "Tehran", "Iran"], ["de", "Berlin", "Germany"], ["jp", "Osaka", "Japan"], ["br", "São Paulo", "Brazil"]];

export function FlagPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Sizes">
        <DemoRow>{SIZES.map((size) => <Flag key={size} code="se" size={size} />)}</DemoRow>
        <DemoRow>{SIZES.map((size) => <Flag key={size} code="ir" size={size} />)}</DemoRow>
      </Demo>
      <Demo title="Shape" description="A small corner, a circle or a hard corner.">
        <DemoRow>
          {([true, "full", false] as const).map((rounded) => (["fr", "jp", "ir", "us"] as const).map((code) => <Flag key={`${rounded}${code}`} code={code} size="lg" rounded={rounded} />))}
        </DemoRow>
      </Demo>
      <Demo title="With words" description="The name carries the meaning. The flag helps the eye.">
        <View style={{ gap: theme.spacing.stackGap }}>
          {OFFICES.map(([code, city, country]) => (
            <View key={code} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>
              <Flag code={code} size="xl" />
              <View><Text size="2" weight="medium">{city}</Text><Text size="1" tone="muted">{country}</Text></View>
            </View>
          ))}
        </View>
      </Demo>
      <Demo title="All codes">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] }}>
          {countryCodes.map((code) => <Flag key={code} code={code} size="lg" title={code} />)}
        </View>
      </Demo>
    </>
  );
}

```
