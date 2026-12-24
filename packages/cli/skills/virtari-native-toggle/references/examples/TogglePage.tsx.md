# Original documentation page

Source ID: `native/apps/example/src/pages/TogglePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import IconBold from "@tabler/icons-react-native/IconBold";
import IconItalic from "@tabler/icons-react-native/IconItalic";
import IconStar from "@tabler/icons-react-native/IconStar";
import IconUnderline from "@tabler/icons-react-native/IconUnderline";
import { Icon } from "@virtari-packages/native-icons";
import { Toggle } from "@virtari-packages/native-toggle";
import { Demo, DemoRow } from "../Demo";

const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"] as const;

export function TogglePage() {
  return (
    <>
      <Demo title="Text style">
        <DemoRow>
          <Toggle accessibilityLabel="Bold" defaultPressed><Icon icon={IconBold} /></Toggle>
          <Toggle accessibilityLabel="Italic"><Icon icon={IconItalic} /></Toggle>
          <Toggle accessibilityLabel="Underline"><Icon icon={IconUnderline} /></Toggle>
        </DemoRow>
      </Demo>
      <Demo title="Variants">
        <DemoRow>
          <Toggle>Default off</Toggle>
          <Toggle defaultPressed>Default on</Toggle>
          <Toggle variant="outline">Outline off</Toggle>
          <Toggle variant="outline" defaultPressed><Icon icon={IconStar} />Outline on</Toggle>
        </DemoRow>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>{SIZES.map((size) => <Toggle key={size} size={size} variant="outline" defaultPressed={size === "md"}>{size}</Toggle>)}</DemoRow>
      </Demo>
      <Demo title="Disabled">
        <DemoRow><Toggle disabled variant="outline">Off</Toggle><Toggle disabled defaultPressed>On</Toggle></DemoRow>
      </Demo>
    </>
  );
}

```
