# Original documentation page

Source ID: `native/apps/example/src/pages/ColorRingPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { ColorRing, hueColor } from "@virtari-packages/native-color-ring";
import { useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const BRANDS = [["Rose", 5], ["Clay", 45], ["Lime", 128], ["Teal", 185], ["Blue", 255], ["Violet", 292]] as const;
const HUES = BRANDS.map(([, hue]) => hue);

export function ColorRingPage() {
  const theme = useTheme();
  const [hue, setHue] = useState(292);
  const [brand, setBrand] = useState(185);
  return (
    <>
      <Demo title="Basic" description="Drag the ring, throw it, or tap a color. A touch on the middle scrolls the page.">
        <View style={{ alignItems: "center", gap: theme.spacing.stackGap }}>
          <ColorRing size="lg" label="Accent" value={hue} onValueChange={setHue} />
          <Text size="2" tone="muted" testID="hue">{`${hue}° is ${hueColor(hue)}`}</Text>
        </View>
      </Demo>
      <Demo title="Marks" description="Let go near a dot and the bead rests on it.">
        <View style={{ alignItems: "center", gap: theme.spacing.stackGap }}>
          <ColorRing label="Brand" marks={HUES} value={brand} onValueChange={setBrand} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: theme.spacing.clusterGap }}>
            {BRANDS.map(([name, at]) => <Button key={at} size="sm" variant={brand === at ? "soft" : "outline"} onPress={() => setBrand(at)}>{name}</Button>)}
          </View>
        </View>
      </Demo>
      <Demo title="Your own middle">
        <ColorRing size="sm" accessibilityLabel="Tag color" defaultValue={330}>{(shown) => hueColor(shown)}</ColorRing>
      </Demo>
      <Demo title="Disabled">
        <ColorRing size="sm" label="Locked" defaultValue={200} disabled />
      </Demo>
    </>
  );
}

```
