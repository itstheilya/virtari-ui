# Original documentation page

Source ID: `native/apps/example/src/pages/TextareaPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Textarea, TextareaField } from "@virtari-packages/native-textarea";
import { Demo } from "../Demo";

export function TextareaPage() {
  const theme = useTheme();
  const [note, setNote] = useState("The delivery arrived a day late, and one of the boxes was open.");
  const stack = { gap: theme.spacing.stackGap };
  return (
    <>
      <Demo title="Textarea" description="It grows with what is typed, from minRows to maxRows, then scrolls inside.">
        <View style={stack}>
          <Textarea placeholder="Three rows to start, up to eight" accessibilityLabel="Notes" />
          <Textarea minRows={1} maxRows={4} placeholder="One row, like a message box" accessibilityLabel="Message" />
        </View>
      </Demo>
      <Demo title="Fixed" description="autoGrow off keeps it at minRows.">
        <Textarea autoGrow={false} minRows={2} defaultValue={"Line one\nLine two\nLine three\nLine four"} accessibilityLabel="Fixed" />
      </Demo>
      <Demo title="Sizes">
        <View style={stack}>
          <Textarea size="sm" minRows={2} placeholder="sm" accessibilityLabel="Small" />
          <Textarea size="md" minRows={2} placeholder="md" accessibilityLabel="Medium" />
          <Textarea size="xl" minRows={2} placeholder="xl" accessibilityLabel="Extra large" />
        </View>
      </Demo>
      <Demo title="States">
        <View style={stack}>
          <Textarea invalid minRows={2} defaultValue="Invalid" accessibilityLabel="Invalid" />
          <Textarea disabled minRows={2} defaultValue="Disabled" accessibilityLabel="Disabled" />
          <Textarea readOnly minRows={2} defaultValue="Read only" accessibilityLabel="Read only" />
        </View>
      </Demo>
      <Demo title="TextareaField" description="With a label, helper text, an error and a counter.">
        <TextareaField
          label="What went wrong?"
          description="Tell us what happened, in your own words."
          error={note.length < 20 ? "Please add a little more detail." : undefined}
          required
          showCounter
          maxLength={280}
          value={note}
          onChangeText={setNote}
        />
      </Demo>
    </>
  );
}

```
