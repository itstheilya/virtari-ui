# Original documentation page

Source ID: `native/apps/example/src/pages/TooltipPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import IconArchive from "@tabler/icons-react-native/IconArchive";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconTag from "@tabler/icons-react-native/IconTag";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, type TooltipContentProps, type TooltipSize, type TooltipVariant } from "@virtari-packages/native-tooltip";
import { Demo, DemoRow } from "../Demo";

const SIZES: TooltipSize[] = ["sm", "md", "lg"];
const VARIANTS: TooltipVariant[] = ["default", "inverted", "info", "success", "warning", "danger"];
const SIDES = ["top", "bottom", "start", "end"] as const;
const TOOLS = [
  { icon: IconArchive, name: "Archive", text: "Moves it out of the inbox" },
  { icon: IconTag, name: "Label", text: "Adds a label" },
  { icon: IconBell, name: "Remind me", text: "Brings it back tomorrow at 9:00" },
];

function Example({ label, open, ...props }: { label: string; open?: boolean } & TooltipContentProps) {
  return (
    <Tooltip defaultOpen={open}>
      <TooltipTrigger asChild><Button size="sm" variant="soft">{label}</Button></TooltipTrigger>
      <TooltipContent {...props}>Saved two minutes ago</TooltipContent>
    </Tooltip>
  );
}

export function TooltipPage() {
  const theme = useTheme();
  return (
    <TooltipProvider>
      <Demo title="Toolbar" description="Hold a button. The tooltip stays until the next tap. Screen readers read it as the button's hint.">
        <View style={{ flexDirection: "row", gap: theme.spacing.clusterGap }}>
          {TOOLS.map(({ icon, name, text }) => (
            <Tooltip key={name}>
              <TooltipTrigger asChild><Button variant="ghost" color="contrast" accessibilityLabel={name}><Icon icon={icon} /></Button></TooltipTrigger>
              <TooltipContent arrow side="bottom">{text}</TooltipContent>
            </Tooltip>
          ))}
        </View>
      </Demo>
      <Demo title="Sides">
        <DemoRow>{SIDES.map((side) => <Example key={side} label={side} side={side} arrow />)}</DemoRow>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>{SIZES.map((size) => <Example key={size} label={size} size={size} arrow />)}</DemoRow>
      </Demo>
      <Demo title="Variants">
        <DemoRow>{VARIANTS.map((variant) => <Example key={variant} label={variant} variant={variant} arrow />)}</DemoRow>
      </Demo>
    </TooltipProvider>
  );
}

```
