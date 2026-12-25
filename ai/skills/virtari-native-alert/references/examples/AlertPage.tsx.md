# Original documentation page

Source ID: `native/apps/example/src/pages/AlertPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Alert, AlertActions, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle, type AlertAppearance, type AlertSize, type AlertVariant } from "@virtari-packages/native-alert";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: [AlertVariant, string, string][] = [
  ["info", "Scheduled maintenance", "Sync stops for ten minutes on Sunday at 02:00."],
  ["success", "Payment received", "Your receipt is on its way to your inbox."],
  ["warning", "Storage almost full", "Delete old files, or add space before Friday."],
  ["danger", "Could not save", "Check your connection and try again."],
];
const APPEARANCES: AlertAppearance[] = ["soft", "outline", "solid"];
const SIZES: AlertSize[] = ["sm", "md", "lg"];

export function AlertPage() {
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Demo title="Dismiss" description="What is below follows as it closes.">
        <View>
          <Alert variant="success" open={open}>
            <AlertIcon />
            <AlertContent><AlertTitle>Changes published</AlertTitle><AlertDescription>Your team can see them now.</AlertDescription></AlertContent>
            <AlertClose onPress={() => setOpen(false)} />
          </Alert>
          <Button variant="soft" style={{ marginTop: theme.space[3] }} onPress={() => setOpen(!open)}>{open ? "Hide it" : "Show it"}</Button>
        </View>
      </Demo>
      {APPEARANCES.map((appearance) => (
        <Demo key={appearance} title={appearance}>
          {VARIANTS.map(([variant, title, words]) => (
            <Alert key={variant} variant={variant} appearance={appearance} live="off">
              <AlertIcon />
              <AlertContent><AlertTitle>{title}</AlertTitle><AlertDescription>{words}</AlertDescription></AlertContent>
            </Alert>
          ))}
        </Demo>
      ))}
      <Demo title="Sizes">
        {SIZES.map((size) => (
          <Alert key={size} size={size} live="off">
            <AlertIcon />
            <AlertContent><AlertTitle>{`Size ${size}`}</AlertTitle><AlertDescription>With a close button.</AlertDescription></AlertContent>
            <AlertClose onPress={() => {}} />
          </Alert>
        ))}
      </Demo>
      <Demo title="With actions" description="Under the words while the alert is narrow, beside them once it is wide.">
        <Alert variant="warning" live="off">
          <AlertIcon />
          <AlertContent>
            <AlertTitle>Your trial ends tomorrow</AlertTitle>
            <AlertDescription>Pick a plan to keep your projects.</AlertDescription>
          </AlertContent>
          <AlertClose onPress={() => {}} />
          <AlertActions>
            <Button size="sm" variant="ghost" color="warning">Later</Button>
            <Button size="sm" color="warning">See plans</Button>
          </AlertActions>
        </Alert>
        <Alert live="off"><AlertIcon /><Text size="2" tone="inherit" style={{ flex: 1 }}>One line, without a title.</Text></Alert>
      </Demo>
    </>
  );
}

```
