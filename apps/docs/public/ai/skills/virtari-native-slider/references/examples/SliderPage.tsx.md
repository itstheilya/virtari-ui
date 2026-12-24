# Original documentation page

Source ID: `native/apps/example/src/pages/SliderPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconVolume from "@tabler/icons-react-native/IconVolume";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Slider } from "@virtari-packages/native-slider";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

export function SliderPage() {
  const theme = useTheme();
  const [volume, setVolume] = useState([40]);
  const [price, setPrice] = useState([120, 480]);
  const [saved, setSaved] = useState([120, 480]);
  return (
    <>
      <Demo title="Single" description="The bubble appears while the thumb is held.">
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.stackGap }}>
          <Icon icon={IconVolume} color="muted" />
          <Slider style={{ flex: 1 }} accessibilityLabel="Volume" value={volume} onValueChange={setVolume} showValue getValueText={(v) => `${v}%`} />
          <Text size="2" tone="muted" testID="volume" align="end" style={{ minWidth: theme.size.sm }}>{`${volume[0]}%`}</Text>
        </View>
      </Demo>
      <Demo title="Range">
        <View>
          <Text size="2" weight="medium" testID="price">{`€${price[0]} to €${price[1]}`}</Text>
          <Slider accessibilityLabel="Price" min={0} max={600} step={10} minStepsBetweenThumbs={5} value={price} onValueChange={setPrice} onValueCommit={setSaved} showValue={(v) => `€${v}`} />
          <Text size="1" tone="muted" testID="saved">{`Filter applied: €${saved[0]} to €${saved[1]}`}</Text>
        </View>
      </Demo>
      <Demo title="Marks">
        <Slider accessibilityLabel="Text size" min={1} max={5} defaultValue={[3]} marks={[{ value: 1, label: "Small" }, 2, { value: 3, label: "Default" }, 4, { value: 5, label: "Very large" }]} />
        <Slider accessibilityLabel="Rating" min={0} max={10} step={2} defaultValue={[4]} marks />
      </Demo>
      <Demo title="Vertical">
        <View style={{ flexDirection: "row", gap: theme.space[8] }}>
          <Slider orientation="vertical" accessibilityLabel="Bass" defaultValue={[60]} showValue />
          <Slider orientation="vertical" accessibilityLabel="Treble" defaultValue={[20, 70]} />
          <Slider orientation="vertical" accessibilityLabel="Zoom" min={1} max={4} defaultValue={[2]} marks={[{ value: 1, label: "1×" }, { value: 2, label: "2×" }, { value: 4, label: "4×" }]} />
        </View>
      </Demo>
      <Demo title="Disabled and inverted">
        <Slider disabled accessibilityLabel="Disabled" defaultValue={[30]} />
        <Slider inverted accessibilityLabel="Inverted" defaultValue={[30]} />
      </Demo>
    </>
  );
}

```
