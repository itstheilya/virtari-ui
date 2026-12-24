# Original documentation page

Source ID: `native/apps/example/src/pages/PhoneInputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Field } from "@virtari-packages/native-fieldset";
import { useDirection, useTheme } from "@virtari-packages/native-core";
import { PhoneInput, type PhoneInputSize, type PhoneInputValue } from "@virtari-packages/native-phone-input";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: PhoneInputSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];

export function PhoneInputPage() {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const [phone, setPhone] = useState<PhoneInputValue>();
  const [left, setLeft] = useState(false);
  const wrong = left && !!phone?.national && !phone.isValid;
  return (
    <>
      <Demo title="Contact" description="Pick a country, or start with + and it is picked for you. Persian and Arabic digits work.">
        <Field label="Mobile number" description={phone?.e164 ? `Saved as ${phone.e164}` : "We send a code to this number."} error={wrong ? "This number is too short or not in use for the country." : undefined}>
          <PhoneInput testID="phone" onChange={(next) => { setPhone(next); setLeft(false); }} onBlur={() => setLeft(true)} preferredCountries={["ir", "de", "us"]} defaultCountry="de" locale={rtl ? "fa" : "en"} placeholder={rtl ? "شماره" : "Number"} />
        </Field>
      </Demo>
      <Demo title="Some countries only">
        <PhoneInput accessibilityLabel="Nordic number" allowedCountries={["dk", "fi", "is", "no", "se"]} defaultCountry="se" defaultValue="+46701234567" />
      </Demo>
      <Demo title="Sizes">
        <View style={{ gap: theme.spacing.stackGap }}>
          {SIZES.map((size) => <PhoneInput key={size} accessibilityLabel={size} size={size} defaultValue="+14155552671" />)}
        </View>
      </Demo>
      <Demo title="States">
        <PhoneInput accessibilityLabel="Invalid" invalid defaultValue="+98912" />
        <PhoneInput accessibilityLabel="Disabled" disabled defaultValue="+989121234567" />
        <PhoneInput accessibilityLabel="Read only" readOnly defaultValue="+989121234567" />
        <Text size="2" tone="muted">The value for your server is e164. It is null until the number is complete.</Text>
      </Demo>
    </>
  );
}

```
