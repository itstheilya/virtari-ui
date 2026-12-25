# Original documentation page

Source ID: `native/apps/example/src/pages/FormPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { FieldGrid, FieldSpan } from "@virtari-packages/native-fieldset";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, FormScrollView, useFormSubmit, useLocalForm,
} from "@virtari-packages/native-form";
import { Input, InputField, PasswordInput } from "@virtari-packages/native-input";
import { Text } from "@virtari-packages/native-text";
import { Textarea } from "@virtari-packages/native-textarea";
import { Demo } from "../Demo";

interface Account { name: string; email: string; password: string; about: string }

function Submit({ children, loading }: { children: string; loading?: boolean }) {
  const submit = useFormSubmit();
  return <Button fullWidth loading={loading} onPress={submit}>{children}</Button>;
}

function AccountForm() {
  const theme = useTheme();
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const form = useLocalForm<Account & Record<string, unknown>>({
    defaultValues: { name: "", email: "", password: "", about: "" },
    validate: (values) => ({
      name: values.name.trim() ? undefined : "Enter your name.",
      email: /^\S+@\S+\.\S+$/.test(values.email) ? undefined : "Enter an address like name@example.com.",
      password: values.password.length >= 8 ? undefined : "Use at least 8 characters.",
    }),
  });
  const save = async (values: Account) => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setSaving(false);
    setSaved(`Account created for ${values.name}.`);
  };
  return (
    <Form {...form} onSubmit={form.handleSubmit(save, () => setSaved(null))}>
      <View style={{ gap: theme.spacing.slotGap }}>
        <FormField name="name" render={({ field }) => (
          <FormItem required labelPlacement="auto">
            <FormLabel>Name</FormLabel>
            <FormControl><Input type="name" value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} ref={field.ref} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField name="email" render={({ field }) => (
          <FormItem required labelPlacement="auto">
            <FormLabel>Email</FormLabel>
            <FormControl><Input type="email" value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} ref={field.ref} /></FormControl>
            <FormDescription>We send the receipt here.</FormDescription>
            <FormMessage />
          </FormItem>
        )} />
        <FormField name="password" render={({ field }) => (
          <FormItem required labelPlacement="auto">
            <FormLabel>Password</FormLabel>
            <FormControl><PasswordInput minLength={8} strengthStandard="basic" value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} ref={field.ref} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField name="about" render={({ field }) => (
          <FormItem labelPlacement="auto">
            <FormLabel>About you</FormLabel>
            <FormControl><Textarea minRows={2} value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} ref={field.ref} /></FormControl>
            <FormDescription>Optional. Return adds a line here.</FormDescription>
          </FormItem>
        )} />
        <Submit loading={saving}>Create account</Submit>
        {saved ? <Text size="2" tone="success" accessibilityLiveRegion="polite">{saved}</Text> : null}
      </View>
    </Form>
  );
}

function PlainForm() {
  const theme = useTheme();
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const missing = sent !== null && code.length !== 6;
  return (
    <Form onSubmit={() => setSent(code.length === 6 ? `Sent ${first} ${last}`.trim() : "")}>
      <View style={{ gap: theme.spacing.slotGap }}>
        <FieldGrid>
          <InputField label="First name" type="name" value={first} onChangeText={setFirst} />
          <InputField label="Last name" type="name" value={last} onChangeText={setLast} />
          <FieldSpan>
            <InputField label="Invite code" description="Six characters." error={missing ? "The code has six characters." : undefined} maxLength={6} showCounter autoCapitalize="characters" value={code} onChangeText={setCode} />
          </FieldSpan>
        </FieldGrid>
        <Submit>Send</Submit>
        {sent ? <Text size="2" tone="success" accessibilityLiveRegion="polite">{sent}</Text> : null}
      </View>
    </Form>
  );
}

const STEPS = ["Street", "City", "Postcode", "Country", "Phone"] as const;

/** A screen's scroller in small: the button is at the end, and the field that fails is out of sight above it. */
function LongForm() {
  const theme = useTheme();
  const [values, setValues] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);
  return (
    <Form onSubmit={() => setTried(true)}>
      <FormScrollView nestedScrollEnabled style={{ maxHeight: theme.layout.surfaceWidthXs }} contentContainerStyle={{ gap: theme.spacing.slotGap, paddingBottom: theme.space[2] }}>
        {STEPS.map((step) => (
          <InputField
            key={step}
            label={step}
            required
            error={tried && !values[step] ? `Enter the ${step.toLowerCase()}.` : undefined}
            value={values[step] ?? ""}
            onChangeText={(text) => setValues((now) => ({ ...now, [step]: text }))}
          />
        ))}
        <Submit>Check address</Submit>
      </FormScrollView>
    </Form>
  );
}

export function FormPage() {
  return (
    <>
      <Demo title="With form state" description="The return key walks through the fields and submits from the last. Fields that fail shake, and the first one comes into view and takes focus. Labels move beside the fields when the form is wide.">
        <AccountForm />
      </Demo>
      <Demo title="In a scroller" description="FormScrollView keeps the focused field above the keyboard and scrolls to the first field that failed. Scroll to the button and press it.">
        <LongForm />
      </Demo>
      <Demo title="Without a form library" description="Form alone still gives next-field and submit behaviour to the fields inside it. The names share a row when there is room.">
        <PlainForm />
      </Demo>
    </>
  );
}

```
