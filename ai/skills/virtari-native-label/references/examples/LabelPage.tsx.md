# Original documentation page

Source ID: `native/apps/example/src/pages/LabelPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useRef } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Input } from "@virtari-packages/native-input";
import { Label, LabelScope } from "@virtari-packages/native-label";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { Demo, DemoRow } from "../Demo";

export function LabelPage() {
  const theme = useTheme();
  const input = useRef<TextInputRef>(null);
  return (
    <>
      <Demo title="States">
        <DemoRow>
          <Label>Email</Label>
          <Label required>Required</Label>
          <Label invalid>Invalid</Label>
          <Label disabled required>Disabled</Label>
        </DemoRow>
      </Demo>
      <Demo title="Press to focus" description="Inside a LabelScope, as in every Field, a press on the label focuses its control.">
        <LabelScope>
          <View style={{ gap: theme.spacing.labelGap }}>
            <Label required>Work email</Label>
            <Input type="email" placeholder="you@company.com" accessibilityLabel="Work email" />
          </View>
        </LabelScope>
      </Demo>
      <Demo title="By hand" description="Outside a scope, give the label its own onPress.">
        <View style={{ gap: theme.spacing.labelGap }}>
          <Label onPress={() => input.current?.focus()}>Display name</Label>
          <Input ref={input} type="name" accessibilityLabel="Display name" />
        </View>
      </Demo>
      <Demo title="Long text" description="A label wraps; it is never cut off.">
        <Label required style={{ maxWidth: "60%" }}>The address we should send the paper copy of every invoice to</Label>
      </Demo>
    </>
  );
}

```
