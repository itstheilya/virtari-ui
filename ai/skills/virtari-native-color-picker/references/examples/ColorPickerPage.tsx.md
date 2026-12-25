# Original documentation page

Source ID: `native/apps/example/src/pages/ColorPickerPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useMemo, useState } from "react";
import { View } from "react-native";
import { ThemeScope, useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { createBrand } from "@virtari-packages/native-color-engine";
import { ColorFill, ColorPicker } from "@virtari-packages/native-color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@virtari-packages/native-popover";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const BRANDS = [
  { color: "#3665E4", label: "Virtari blue" }, { color: "#7C3AED", label: "Violet" }, { color: "#E11D48", label: "Rose" },
  { color: "#F59E0B", label: "Amber" }, { color: "#10B981", label: "Emerald" }, { color: "#0EA5E9", label: "Sky" },
];

export function ColorPickerPage() {
  const theme = useTheme();
  const [brand, setBrand] = useState("#7C3AED");
  const [chosen, setChosen] = useState(brand);
  const [cover, setCover] = useState("linear-gradient(120deg, #7C3AED 0%, #E11D48 60%, #F59E0B 100%)");
  const [label, setLabel] = useState("#0EA5E9");
  const colors = useMemo(() => createBrand({ primary: chosen }), [chosen]);
  return (
    <>
      <Demo title="Brand color" description="Pick a color and see the theme it makes. The theme is rebuilt when you let go.">
        <ColorPicker
          accessibilityLabel="Brand color"
          mode="solid"
          allowAlpha={false}
          defaultFormat="hex"
          swatches={BRANDS}
          value={brand}
          onValueChange={setBrand}
          onValueCommit={setChosen}
        />
        <ThemeScope colors={colors}><BrandPreview /></ThemeScope>
      </Demo>
      <Demo title="Gradient" description="Drag the pins. Press the bar to add a stop.">
        <ColorFill value={cover} style={{ borderRadius: theme.radius.card, padding: theme.space[6], alignItems: "center" }}>
          <Text weight="semibold" style={{ color: theme.color.onSolid }}>Cover</Text>
        </ColorFill>
        <ColorPicker accessibilityLabel="Cover gradient" value={cover} onValueChange={setCover} />
      </Demo>
      <Demo title="Appearance">
        <ColorPicker accessibilityLabel="Floating picker" appearance="floating" mode="solid" defaultValue="oklch(70% 0.15 160 / 60%)" defaultFormat="oklch" />
        <ColorPicker accessibilityLabel="Flat picker" appearance="flat" mode="solid" defaultValue="#0EA5E9" formats={["hex"]} defaultFormat="hex" />
      </Demo>
      <Demo title="From a button" description="A flat picker in a popover opens at its trigger, on a phone and on a tablet, and scrolls when the window is low.">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" leftSection={<ColorFill value={label} style={{ width: theme.space[5], height: theme.space[5], borderRadius: theme.radius.full }} />}>Label color</Button>
          </PopoverTrigger>
          <PopoverContent size="lg" align="start" matchWidth contentStyle={{ padding: theme.space[3] }}>
            <ColorPicker accessibilityLabel="Label color" appearance="flat" mode="solid" allowAlpha={false} defaultFormat="hex" swatches={BRANDS} value={label} onValueChange={setLabel} />
          </PopoverContent>
        </Popover>
      </Demo>
      <Demo title="States">
        <ColorPicker accessibilityLabel="Disabled picker" disabled mode="solid" defaultValue="#E85D04" allowAlpha={false} />
      </Demo>
    </>
  );
}

function BrandPreview() {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.stackGap }}>
      <DemoRow>
        <Button>Solid</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="outline">Outline</Button>
      </DemoRow>
      <View style={{ backgroundColor: theme.color.primaryContainer, padding: theme.space[3], borderRadius: theme.radius.card }}>
        <Text size="2" style={{ color: theme.color.onPrimaryContainer }}>Container text in the brand color</Text>
      </View>
    </View>
  );
}

```
