# Original documentation page

Source ID: `native/apps/example/src/pages/AlertDialogPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Button } from "@virtari-packages/native-button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger,
  type AlertDialogIntent,
} from "@virtari-packages/native-alert-dialog";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const CASES: { intent: AlertDialogIntent; open: string; title: string; text: string; action: string }[] = [
  { intent: "warning", open: "Leave board", title: "Leave this board?", text: "You lose access until an owner invites you again.", action: "Leave board" },
  { intent: "success", open: "Publish", title: "Publish version 2.4?", text: "All checks passed. Subscribers get an email.", action: "Publish" },
  { intent: "info", open: "Move file", title: "Move to the shared folder?", text: "Everyone in the folder will be able to open it.", action: "Move file" },
  { intent: "default", open: "Sign out", title: "Sign out of Virtari?", text: "Drafts on this device are kept.", action: "Sign out" },
];

export function AlertDialogPage() {
  const [answer, setAnswer] = useState("No answer yet.");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Demo title="Delete a project" description="A tap outside does nothing. The question has to be answered.">
        <AlertDialog>
          <AlertDialogTrigger asChild><Button color="danger">Delete project</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Delete Studio North?</AlertDialogTitle>
            <AlertDialogDescription>Its 24 boards and 310 files are deleted for everyone. This cannot be undone.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel onPress={() => setAnswer("Kept.")}>Keep project</AlertDialogCancel>
              <AlertDialogAction onPress={() => setAnswer("Deleted.")}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Text size="2" tone="muted">{answer}</Text>
      </Demo>
      <Demo title="Intents" description="The strip and the action button follow the intent.">
        <DemoRow>
          {CASES.map((item) => (
            <AlertDialog key={item.intent}>
              <AlertDialogTrigger asChild><Button size="sm" variant="soft">{item.open}</Button></AlertDialogTrigger>
              <AlertDialogContent intent={item.intent}>
                <AlertDialogTitle>{item.title}</AlertDialogTitle>
                <AlertDialogDescription>{item.text}</AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction>{item.action}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ))}
        </DemoRow>
      </Demo>
      <Demo title="Work that takes a moment" description="Control open to close it yourself when the work is done.">
        <AlertDialog open={open} onOpenChange={(next) => { if (!busy) setOpen(next); }}>
          <AlertDialogTrigger asChild><Button variant="outline" color="danger">Remove member</Button></AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogTitle>Remove Sara from the team?</AlertDialogTitle>
            <AlertDialogDescription>Her tasks stay and become unassigned.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
              <Button color="danger" loading={busy} loadingText="Removing" onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); setOpen(false); }, 1200); }}>Remove</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Demo>
    </>
  );
}

```
