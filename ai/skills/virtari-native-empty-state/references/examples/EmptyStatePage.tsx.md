# Original documentation page

Source ID: `native/apps/example/src/pages/EmptyStatePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import IconInbox from "@tabler/icons-react-native/IconInbox";
import IconSearchOff from "@tabler/icons-react-native/IconSearchOff";
import IconPlugConnected from "@tabler/icons-react-native/IconPlugConnected";
import { Button } from "@virtari-packages/native-button";
import { Card } from "@virtari-packages/native-card";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@virtari-packages/native-empty-state";
import { Icon } from "@virtari-packages/native-icons";
import { Demo } from "../Demo";

export function EmptyStatePage() {
  const [run, setRun] = useState(0);
  return (
    <>
      <Demo title="First use">
        <EmptyState key={run}>
          <EmptyStateIcon><Icon icon={IconInbox} /></EmptyStateIcon>
          <EmptyStateTitle>No messages yet</EmptyStateTitle>
          <EmptyStateDescription>When someone writes to you, the conversation starts here.</EmptyStateDescription>
          <EmptyStateActions>
            <Button size="sm">New message</Button>
            <Button size="sm" variant="ghost" onPress={() => setRun(run + 1)}>Play again</Button>
          </EmptyStateActions>
        </EmptyState>
      </Demo>
      <Demo title="Small, in a card">
        <Card>
          <EmptyState size="sm">
            <EmptyStateIcon><Icon icon={IconSearchOff} /></EmptyStateIcon>
            <EmptyStateTitle>Nothing matches “invoce”</EmptyStateTitle>
            <EmptyStateDescription>Check the spelling, or search in all folders.</EmptyStateDescription>
          </EmptyState>
        </Card>
      </Demo>
      <Demo title="Large">
        <EmptyState size="lg">
          <EmptyStateIcon><Icon icon={IconInbox} /></EmptyStateIcon>
          <EmptyStateTitle>All done for today</EmptyStateTitle>
          <EmptyStateDescription>New tasks appear here in the morning.</EmptyStateDescription>
        </EmptyState>
      </Demo>
      <Demo title="Horizontal">
        <Card variant="outline">
          <EmptyState orientation="horizontal" size="sm">
            <EmptyStateIcon><Icon icon={IconPlugConnected} /></EmptyStateIcon>
            <EmptyStateTitle>No calendar connected</EmptyStateTitle>
            <EmptyStateDescription>Connect one to see your day next to your tasks.</EmptyStateDescription>
            <EmptyStateActions><Button size="xs" variant="soft">Connect</Button></EmptyStateActions>
          </EmptyState>
        </Card>
      </Demo>
    </>
  );
}

```
