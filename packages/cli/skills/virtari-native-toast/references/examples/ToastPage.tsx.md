# Original documentation page

Source ID: `native/apps/example/src/pages/ToastPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Button } from "@virtari-packages/native-button";
import { Text } from "@virtari-packages/native-text";
import { Toaster, toast, useToast, type ToastPosition } from "@virtari-packages/native-toast";
import { Demo, DemoRow } from "../Demo";

const POSITIONS: ToastPosition[] = ["top-right", "bottom-center"];
const wait = (ok: boolean) => new Promise<string>((resolve, reject) => { setTimeout(() => (ok ? resolve("invoice.pdf") : reject(new Error("No connection"))), 1500); });

export function ToastPage() {
  const [position, setPosition] = useState<ToastPosition>("top-right");
  const { toasts, dismissAll } = useToast();
  return (
    <>
      <Toaster position={position} />
      <Demo title="Types">
        <DemoRow>
          <Button variant="soft" color="success" onPress={() => toast.success("Changes saved", "Everyone on the project can see them.")}>Success</Button>
          <Button variant="soft" color="danger" onPress={() => toast.error("Message not sent", "Check your connection and try again.")}>Error</Button>
          <Button variant="soft" color="warning" onPress={() => toast.warning("Storage almost full", "480 MB left.")}>Warning</Button>
          <Button variant="soft" color="info" onPress={() => toast.info("Version 2.4 is ready")}>Info</Button>
          <Button variant="soft" color="contrast" onPress={() => toast.message("Link copied")}>Message</Button>
        </DemoRow>
      </Demo>
      <Demo title="Actions" description="They stay for ten seconds, or until answered.">
        <DemoRow>
          <Button variant="outline" onPress={() => toast.undo("Conversation deleted", "It is kept in the bin for 30 days.", () => toast.success("Restored"))}>Undo</Button>
          <Button variant="outline" onPress={() => toast.confirm("Leave this page?", "Your draft is not saved.", () => {}, undefined, { confirmLabel: "Leave", confirmVariant: "danger", cancelLabel: "Stay" })}>Confirm</Button>
        </DemoRow>
      </Demo>
      <Demo title="Promise">
        <DemoRow>
          <Button variant="outline" onPress={() => { void toast.promise(wait(true), { loading: "Uploading", success: (name) => `${name} uploaded`, error: "Upload failed" }); }}>Succeeds</Button>
          <Button variant="outline" onPress={() => { toast.promise(wait(false), { loading: "Uploading", success: "Uploaded", error: "Upload failed", errorDescription: (error) => (error as Error).message }).catch(() => {}); }}>Fails</Button>
        </DemoRow>
      </Demo>
      <Demo title="Stack" description="Tap a stack to open it. Swipe a toast sideways or toward the edge.">
        <DemoRow>
          <Button onPress={() => { toast.info("Build started", "Commit 4f2a9c."); toast.warning("One test is slow", "It took 14 seconds, twice as long as yesterday, and may time out."); toast.success("Build finished"); }}>Show three</Button>
          <Button variant="soft" onPress={() => setPosition((now) => POSITIONS[(POSITIONS.indexOf(now) + 1) % POSITIONS.length]!)}>{`Position: ${position}`}</Button>
          <Button variant="ghost" color="contrast" onPress={dismissAll}>Dismiss all</Button>
        </DemoRow>
        <Text size="2" tone="muted">{`On screen: ${toasts.length}`}</Text>
      </Demo>
    </>
  );
}

```
