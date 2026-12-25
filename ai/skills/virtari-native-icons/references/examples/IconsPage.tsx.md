# Original documentation page

Source ID: `native/apps/example/src/pages/IconsPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import IconArrowRight from "@tabler/icons-react-native/IconArrowRight";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { Button } from "@virtari-packages/native-button";
import { Icon, type IconColor, type IconSize } from "@virtari-packages/native-icons";
import { Demo, DemoRow } from "../Demo";

const SIZES: IconSize[] = ["xs", "sm", "md", "lg", "xl"];
const COLORS: IconColor[] = ["default", "muted", "subtle", "primary", "success", "warning", "danger", "info"];

export function IconsPage() {
  return (
    <>
      <Demo title="Sizes" description="Import each icon by itself. The package index loads thousands.">
        <DemoRow>{SIZES.map((size) => <Icon key={size} icon={IconBell} size={size} />)}</DemoRow>
      </Demo>
      <Demo title="Colors">
        <DemoRow>{COLORS.map((color) => <Icon key={color} icon={IconCheck} color={color} />)}</DemoRow>
      </Demo>
      <Demo title="In a control" description="Leave out size and color. The icon follows the label of the control.">
        <DemoRow>
          <Button leftSection={<Icon icon={IconPlus} />}>New project</Button>
          <Button variant="outline" accessibilityLabel="Notifications"><Icon icon={IconBell} /></Button>
        </DemoRow>
      </Demo>
      <Demo title="Meaning and direction" description="Give label when the icon stands alone, and directional to arrows that follow the reading direction.">
        <DemoRow>
          <Icon icon={IconCheck} color="success" label="Paid" />
          <Icon icon={IconArrowRight} directional />
        </DemoRow>
      </Demo>
    </>
  );
}

```
