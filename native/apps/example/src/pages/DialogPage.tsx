import { useState } from "react";
import { TextInput } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import {
  Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  type DialogAnimation, type DialogIntent, type DialogSize,
} from "@virtari-packages/native-dialog";
import { FieldFrame } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SIZES: DialogSize[] = ["sm", "md", "lg", "full"];
const ANIMATIONS: DialogAnimation[] = ["scale", "fade", "slide-up", "slide-down", "zoom", "bounce", "none"];
const INTENTS: DialogIntent[] = ["destructive", "warning", "success", "info"];
const TERMS = Array.from({ length: 14 }, (_, i) => `${i + 1}. Members can read, comment on and share the boards they belong to. An owner can change this for each board.`);

function NameField({ value, onChangeText }: { value: string; onChangeText: (value: string) => void }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <FieldFrame focused={focused}>
      <TextInput
        accessibilityLabel="Workspace name"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[theme.type("base"), { flex: 1, color: theme.color.text, lineHeight: undefined }]}
      />
    </FieldFrame>
  );
}

function Simple({ label, ...props }: { label: string; size?: DialogSize; animation?: DialogAnimation; intent?: DialogIntent }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button size="sm" variant="soft">{label}</Button></DialogTrigger>
      <DialogContent {...props} showCloseButton>
        <DialogTitle>Invite your team</DialogTitle>
        <DialogDescription>Everyone you invite can see this workspace and its boards.</DialogDescription>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost" color="contrast">Not now</Button></DialogClose>
          <DialogClose asChild><Button>Invite</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DialogPage() {
  const [name, setName] = useState("Studio North");
  return (
    <>
      <Demo title="Rename a workspace" description="The dialog stays above the keyboard.">
        <Dialog>
          <DialogTrigger asChild><Button>Rename workspace</Button></DialogTrigger>
          <DialogContent showCloseButton>
            <DialogHeader>
              <DialogTitle>Rename workspace</DialogTitle>
              <DialogDescription>Members see the new name the next time they open it.</DialogDescription>
            </DialogHeader>
            <DialogBody><NameField value={name} onChangeText={setName} /></DialogBody>
            <DialogFooter>
              <DialogClose asChild><Button variant="ghost" color="contrast">Cancel</Button></DialogClose>
              <DialogClose asChild><Button>Save name</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Demo>
      <Demo title="Long content" description="The body scrolls between a fixed header and footer.">
        <DemoRow>
          {(["plain", "bordered"] as const).map((variant) => (
            <Dialog key={variant}>
              <DialogTrigger asChild><Button variant="soft">{`Terms, ${variant}`}</Button></DialogTrigger>
              <DialogContent showCloseButton>
                <DialogHeader variant={variant}><DialogTitle>Sharing terms</DialogTitle></DialogHeader>
                <DialogBody contentContainerStyle={{ gap: 12 }}>{TERMS.map((term) => <Text key={term} size="2">{term}</Text>)}</DialogBody>
                <DialogFooter><DialogClose asChild><Button>Accept</Button></DialogClose></DialogFooter>
              </DialogContent>
            </Dialog>
          ))}
        </DemoRow>
      </Demo>
      <Demo title="Sizes" description="On a phone, sm to xl share the width of the screen.">
        <DemoRow>{SIZES.map((size) => <Simple key={size} label={`Size ${size}`} size={size} />)}</DemoRow>
      </Demo>
      <Demo title="Animations">
        <DemoRow>{ANIMATIONS.map((animation) => <Simple key={animation} label={animation} animation={animation} />)}</DemoRow>
      </Demo>
      <Demo title="Intents">
        <DemoRow>{INTENTS.map((intent) => <Simple key={intent} label={intent} intent={intent} />)}</DemoRow>
      </Demo>
    </>
  );
}
