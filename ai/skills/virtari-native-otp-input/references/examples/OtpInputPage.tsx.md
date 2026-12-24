# Original documentation page

Source ID: `native/apps/example/src/pages/OtpInputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Field } from "@virtari-packages/native-fieldset";
import { Button } from "@virtari-packages/native-button";
import { OtpInput } from "@virtari-packages/native-otp-input";
import { Demo, DemoRow } from "../Demo";

function SignIn() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"valid" | "invalid" | null>(null);
  return (
    <Field label="Code from the text message" description={result === "valid" ? "You are signed in." : "Try 123456, then anything else."} error={result === "invalid" ? "That code is not right. Check the message and try again." : undefined}>
      <OtpInput
        testID="signin"
        value={code}
        onChange={(next) => { setCode(next); setResult(null); }}
        onComplete={(next) => setTimeout(() => setResult(next === "123456" ? "valid" : "invalid"), 400)}
        valid={result === "valid"}
      />
    </Field>
  );
}

export function OtpInputPage() {
  const [failed, setFailed] = useState(false);
  const [valid, setValid] = useState(false);
  return (
    <>
      <Demo title="Sign in" description="One field under the cells, so SMS autofill and paste fill them all."><SignIn /></Demo>
      <Demo title="Result">
        <OtpInput label="Result" defaultValue="482913" invalid={failed} valid={valid} />
        <DemoRow>
          <Button size="sm" variant="soft" color="danger" onPress={() => { setValid(false); setFailed(false); setTimeout(() => setFailed(true), 50); }}>Refuse</Button>
          <Button size="sm" variant="soft" color="success" onPress={() => { setFailed(false); setValid(true); }}>Accept</Button>
        </DemoRow>
      </Demo>
      <Demo title="Sizes">
        <OtpInput label="Small" size="sm" defaultValue="123" />
        <OtpInput label="Medium" defaultValue="123" />
        <OtpInput label="Large" size="lg" defaultValue="123" />
      </Demo>
      <Demo title="Letters, length and mask">
        <OtpInput label="Invite code" type="alphanumeric" length={4} defaultValue="A7K" />
        <OtpInput label="PIN" length={4} mask defaultValue="1234" />
        <OtpInput label="Recovery code" length={8} size="lg" defaultValue="73019" />
      </Demo>
      <Demo title="States">
        <OtpInput label="Invalid" invalid defaultValue="482913" />
        <OtpInput label="Disabled" disabled defaultValue="4829" />
        <OtpInput label="Read only" readOnly defaultValue="482913" />
      </Demo>
    </>
  );
}

```
