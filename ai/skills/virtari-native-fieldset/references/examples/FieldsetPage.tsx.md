# Original documentation page

Source ID: `native/apps/example/src/pages/FieldsetPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Field, FieldGrid, FieldSpan, Fieldset, FieldsetDescription, FieldsetLegend } from "@virtari-packages/native-fieldset";
import { Input } from "@virtari-packages/native-input";
import { Textarea } from "@virtari-packages/native-textarea";
import { Demo, DemoRow } from "../Demo";

export function FieldsetPage() {
  const theme = useTheme();
  const [email, setEmail] = useState("ada@");
  const [checked, setChecked] = useState(false);
  const [bio, setBio] = useState("");
  const [locked, setLocked] = useState(false);
  const wrong = checked && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <>
      <Demo title="Field" description="The control inside reads its label, hint and state from the field. Press a label to focus its input.">
        <View style={{ gap: theme.spacing.slotGap }}>
          <Field label="Full name" description="As it appears on your passport." required>
            <Input type="name" />
          </Field>
          <Field label="Email" description="We only use it for receipts." error={wrong ? "Enter an address like name@example.com." : undefined} required>
            <Input type="email" value={email} onChangeText={setEmail} />
          </Field>
          <DemoRow>
            <Button variant="soft" onPress={() => setChecked(true)}>Check email</Button>
            <Button variant="ghost" onPress={() => setChecked(false)}>Clear error</Button>
          </DemoRow>
        </View>
      </Demo>
      <Demo title="Counter and layout" description="The counter sits at the end. metaLayout inline puts everything in one row.">
        <View style={{ gap: theme.spacing.slotGap }}>
          <Field label="Bio" description="A sentence or two." counter={`${bio.length}/120`}>
            <Textarea value={bio} onChangeText={setBio} maxLength={120} minRows={2} />
          </Field>
          <Field label="Promo code" description="Optional" counter="0/8" metaLayout="inline">
            <Input autoCapitalize="characters" maxLength={8} />
          </Field>
        </View>
      </Demo>
      <Demo title="Label beside the field" description="labelPlacement auto goes by the field's own width, so it also holds in a narrow column of a wide screen.">
        <View style={{ gap: theme.spacing.slotGap }}>
          <Field label="Company" description="Shown on invoices." labelPlacement="auto"><Input autoComplete="organization" textContentType="organizationName" /></Field>
          <Field label="Notes" labelPlacement="auto"><Textarea minRows={2} /></Field>
        </View>
      </Demo>
      <Demo title="States">
        <View style={{ gap: theme.spacing.slotGap }}>
          <Field label="Disabled" description="Nothing here can be changed." disabled>
            <Input defaultValue="Locked value" />
          </Field>
          <Field label="Read only" description="You can select and copy it." readOnly>
            <Input defaultValue="acct_82hf02" />
          </Field>
          <Field label="Invalid from the start" error="This name is taken.">
            <Input defaultValue="ada" />
          </Field>
        </View>
      </Demo>
      <Demo title="Fieldset" description="A named group. Disabling it disables every control inside.">
        <Fieldset disabled={locked}>
          <FieldsetLegend required>Shipping address</FieldsetLegend>
          <FieldsetDescription>Where should we send the order?</FieldsetDescription>
          <FieldGrid>
            <FieldSpan><Field label="Street"><Input autoComplete="street-address" textContentType="fullStreetAddress" /></Field></FieldSpan>
            <Field label="City"><Input autoComplete="address-line2" textContentType="addressCity" /></Field>
            <Field label="Postcode"><Input autoComplete="postal-code" textContentType="postalCode" /></Field>
          </FieldGrid>
        </Fieldset>
        <DemoRow>
          <Button variant="soft" onPress={() => setLocked(!locked)}>{locked ? "Enable" : "Disable"} fieldset</Button>
        </DemoRow>
        <Fieldset invalid>
          <FieldsetLegend>Card details</FieldsetLegend>
          <FieldsetDescription>The card was declined.</FieldsetDescription>
          <Field label="Card number"><Input type="number" defaultValue="4000 0000 0000 0002" /></Field>
        </Fieldset>
      </Demo>
    </>
  );
}

```
