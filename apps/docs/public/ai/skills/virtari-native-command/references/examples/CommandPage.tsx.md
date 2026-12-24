# Original documentation page

Source ID: `native/apps/example/src/pages/CommandPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import IconCalendar from "@tabler/icons-react-native/IconCalendar";
import IconFolderPlus from "@tabler/icons-react-native/IconFolderPlus";
import IconMoon from "@tabler/icons-react-native/IconMoon";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconSettings from "@tabler/icons-react-native/IconSettings";
import IconUserPlus from "@tabler/icons-react-native/IconUserPlus";
import IconUsers from "@tabler/icons-react-native/IconUsers";
import { Button } from "@virtari-packages/native-button";
import { Command, CommandDialog } from "@virtari-packages/native-command";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const hint = (words: string) => <Text size="2" tone="muted">{words}</Text>;

function Commands({ run }: { run: (value: string) => void }) {
  return (
    <>
      <Command.Group heading="Create">
        <Command.Item leftSection={<Icon icon={IconFolderPlus} />} keywords={["add", "workspace"]} onSelect={run}>New project</Command.Item>
        <Command.Item leftSection={<Icon icon={IconUserPlus} />} keywords={["add", "member"]} onSelect={run}>Invite people</Command.Item>
      </Command.Group>
      <Command.Group heading="Go to">
        <Command.Item leftSection={<Icon icon={IconCalendar} />} rightSection={hint("3 today")} onSelect={run}>Calendar</Command.Item>
        <Command.Item leftSection={<Icon icon={IconUsers} />} onSelect={run}>People</Command.Item>
        <Command.Item leftSection={<Icon icon={IconSettings} />} keywords={["preferences"]} onSelect={run}>Project settings</Command.Item>
      </Command.Group>
      <Command.Separator />
      <Command.Item leftSection={<Icon icon={IconMoon} />} keywords={["theme", "night"]} onSelect={run}>Switch to dark mode</Command.Item>
      <Command.Item disabled onSelect={run}>Export everything</Command.Item>
    </>
  );
}

export function CommandPage() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("Nothing yet");
  return (
    <>
      <Demo title="Palette" description="Try “np” or “theme”. The return key runs the tinted match.">
        <DemoRow>
          <Button variant="outline" leftSection={<Icon icon={IconSearch} />} onPress={() => setOpen(true)}>Search commands</Button>
          <Text size="2" tone="muted">{`Last: ${last}`}</Text>
        </DemoRow>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command.Input />
          <Command.List>
            <Commands run={(value) => { setLast(value); setOpen(false); }} />
            <Command.Empty>No command by that name</Command.Empty>
          </Command.List>
        </CommandDialog>
      </Demo>
      <Demo title="On the page">
        <Command.Root label="Commands">
          <Command.Input placeholder="Filter commands" />
          <Command.List><Commands run={setLast} /><Command.Empty /></Command.List>
        </Command.Root>
      </Demo>
      <Demo title="Loading" description="With shouldFilter off the app searches, and rows stay as given.">
        <Command.Root label="Server search" shouldFilter={false}>
          <Command.Input placeholder="Search files" />
          <Command.List><Command.Loading>Searching…</Command.Loading><Command.Empty /></Command.List>
        </Command.Root>
      </Demo>
    </>
  );
}

```
