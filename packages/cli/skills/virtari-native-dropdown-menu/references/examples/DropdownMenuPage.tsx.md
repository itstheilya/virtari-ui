# Original documentation page

Source ID: `native/apps/example/src/pages/DropdownMenuPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconArchive from "@tabler/icons-react-native/IconArchive";
import IconCopy from "@tabler/icons-react-native/IconCopy";
import IconDots from "@tabler/icons-react-native/IconDots";
import IconFolder from "@tabler/icons-react-native/IconFolder";
import IconPencil from "@tabler/icons-react-native/IconPencil";
import IconShare from "@tabler/icons-react-native/IconShare";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import { Button } from "@virtari-packages/native-button";
import { Surface, useTheme } from "@virtari-packages/native-core";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@virtari-packages/native-dropdown-menu";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const FILES = ["Brand guidelines.pdf", "Launch plan.md", "Invoice 0142.pdf"];

export function DropdownMenuPage() {
  const theme = useTheme();
  const [last, setLast] = useState("Nothing yet");
  const [shown, setShown] = useState({ status: true, owner: false });
  const [sort, setSort] = useState("recent");
  return (
    <>
      <Demo title="Menu of actions" description="Tap to open, or hold the button, slide to an item and let go.">
        <DemoRow>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Actions</Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem leftSection={<Icon icon={IconPencil} />} onSelect={() => setLast("Rename")}>Rename</DropdownMenuItem>
              <DropdownMenuItem leftSection={<Icon icon={IconCopy} />} onSelect={() => setLast("Duplicate")}>Duplicate</DropdownMenuItem>
              <DropdownMenuItem leftSection={<Icon icon={IconArchive} />} disabled>Archive</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem color="danger" leftSection={<Icon icon={IconTrash} />} onSelect={() => setLast("Delete")}>Delete project</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Text size="2" tone="muted">{`Last: ${last}`}</Text>
        </DemoRow>
      </Demo>
      <Demo title="Choices" description="Checkbox items can keep the menu open. Radio items pick one.">
        <DemoRow>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="soft">View</Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              <DropdownMenuCheckboxItem closeOnSelect={false} checked={shown.status} onCheckedChange={(status) => setShown((now) => ({ ...now, status }))}>Status</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem closeOnSelect={false} checked={shown.owner} onCheckedChange={(owner) => setShown((now) => ({ ...now, owner }))}>Owner</DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="recent">Last changed</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </DemoRow>
      </Demo>
      <Demo title="In a list" description="A submenu unfolds in place. Rest a held finger on it and it opens.">
        <Surface radius={theme.radius.card} style={{ paddingStart: theme.space[4], paddingEnd: theme.space[1] }}>
          {FILES.map((name, index) => (
            <View key={name} style={{ flexDirection: "row", alignItems: "center", minHeight: theme.size["2xl"], borderTopWidth: index ? 1 : 0, borderTopColor: theme.color.borderMuted }}>
              <Text size="2" truncate style={{ flex: 1 }}>{name}</Text>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" color="contrast" accessibilityLabel={`Actions for ${name}`}><Icon icon={IconDots} /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem leftSection={<Icon icon={IconShare} />}>Share</DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger leftSection={<Icon icon={IconFolder} />}>Move to</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      {["Marketing", "Finance", "Archive"].map((folder) => <DropdownMenuItem key={folder} onSelect={() => setLast(`${name} to ${folder}`)}>{folder}</DropdownMenuItem>)}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem color="danger" leftSection={<Icon icon={IconTrash} />}>Delete</DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </View>
          ))}
        </Surface>
      </Demo>
    </>
  );
}

```
