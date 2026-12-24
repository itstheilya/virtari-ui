# Original documentation page

Source ID: `native/apps/example/src/pages/ButtonPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import IconArrowRight from "@tabler/icons-react-native/IconArrowRight";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Demo, DemoRow } from "../Demo";

const COLORS: ButtonColor[] = ["primary", "success", "warning", "danger", "info", "accent", "contrast"];
const VARIANTS: ButtonVariant[] = ["solid", "soft", "outline", "ghost", "link"];
const SIZES: ButtonSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"];

export function ButtonPage() {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Demo title="Variants" description="One solid button per view.">
        <DemoRow>{VARIANTS.map((variant) => <Button key={variant} variant={variant}>{variant}</Button>)}</DemoRow>
      </Demo>
      <Demo title="Colors">
        <DemoRow>{COLORS.map((color) => <Button key={color} color={color}>{color}</Button>)}</DemoRow>
        <DemoRow>{COLORS.map((color) => <Button key={color} color={color} variant="outline">{color}</Button>)}</DemoRow>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>{SIZES.map((size) => <Button key={size} size={size}>{size}</Button>)}</DemoRow>
      </Demo>
      <Demo title="Icons">
        <DemoRow>
          <Button leftSection={<Icon icon={IconPlus} />}>New project</Button>
          <Button variant="soft" rightSection={<Icon icon={IconArrowRight} directional />}>Continue</Button>
          <Button variant="outline" accessibilityLabel="Add"><Icon icon={IconPlus} /></Button>
        </DemoRow>
      </Demo>
      <Demo title="States">
        <DemoRow>
          <Button disabled>Disabled</Button>
          <Button loading={loading} loadingText="Saving" onPress={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>Save changes</Button>
          <Button loading>Loading</Button>
        </DemoRow>
        <Button fullWidth size="lg">Full width</Button>
      </Demo>
    </>
  );
}

```
