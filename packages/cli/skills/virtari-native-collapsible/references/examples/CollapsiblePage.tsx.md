# Original documentation page

Source ID: `native/apps/example/src/pages/CollapsiblePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import { Button } from "@virtari-packages/native-button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@virtari-packages/native-collapsible";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const FILES = ["index.ts", "Button.tsx", "Button.tokens.ts", "context.ts", "Button.test.tsx"];

export function CollapsiblePage() {
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  const row = { paddingVertical: theme.space[2] };
  return (
    <>
      <Demo title="Show more" description="Two rows are always there. The rest open in place.">
        <Surface radius={theme.radius.card} style={{ padding: theme.spacing.slotGap }}>
          <Collapsible open={open} onOpenChange={setOpen}>
            {FILES.slice(0, 2).map((name) => <Text key={name} size="2" style={row}>{name}</Text>)}
            <CollapsibleContent>{FILES.slice(2).map((name) => <Text key={name} size="2" style={row}>{name}</Text>)}</CollapsibleContent>
            <CollapsibleTrigger asChild>
              <Button variant="soft" size="sm" style={{ marginTop: theme.space[2] }} rightSection={<Icon icon={IconChevronDown} style={open ? { transform: [{ rotate: "180deg" }] } : undefined} />}>
                {open ? "Show fewer files" : "Show 3 more files"}
              </Button>
            </CollapsibleTrigger>
          </Collapsible>
        </Surface>
      </Demo>
      <Demo title="Closed and disabled">
        <View style={{ gap: theme.spacing.stackGap }}>
          <Collapsible>
            <CollapsibleTrigger asChild><Button variant="outline">Shipping details</Button></CollapsibleTrigger>
            <CollapsibleContent style={{ paddingTop: theme.spacing.stackGap }}>
              <Text tone="muted">Leaves the warehouse on Tuesday and arrives on Thursday before noon.</Text>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible disabled>
            <CollapsibleTrigger asChild><Button variant="outline">Not available yet</Button></CollapsibleTrigger>
            <CollapsibleContent>Hidden</CollapsibleContent>
          </Collapsible>
        </View>
      </Demo>
    </>
  );
}

```
