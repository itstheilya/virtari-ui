# Original documentation page

Source ID: `native/apps/example/src/pages/CheckboxPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconMail from "@tabler/icons-react-native/IconMail";
import { Checkbox, CheckboxCard, CheckboxField, CheckboxGroup, PillCheckbox, PillCheckboxItem, type CheckedState } from "@virtari-packages/native-checkbox";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Demo, DemoRow } from "../Demo";

const FILES = ["Invoices", "Contracts", "Photos"];

export function CheckboxPage() {
  const theme = useTheme();
  const [picked, setPicked] = useState<string[]>(["Invoices"]);
  const [terms, setTerms] = useState(false);
  const all: CheckedState = picked.length === FILES.length ? true : picked.length ? "indeterminate" : false;
  return (
    <>
      <Demo title="Sizes and states">
        <DemoRow>
          {(["sm", "md", "lg"] as const).map((size) => <Checkbox key={size} size={size} defaultChecked accessibilityLabel={`Size ${size}`} />)}
          <Checkbox accessibilityLabel="Off" />
          <Checkbox defaultChecked="indeterminate" accessibilityLabel="Mixed" />
          <Checkbox error accessibilityLabel="Error" />
          <Checkbox error defaultChecked accessibilityLabel="Error on" />
          <Checkbox disabled defaultChecked accessibilityLabel="Disabled" />
        </DemoRow>
      </Demo>
      <Demo title="Select all" description="The parent is mixed while only some are chosen.">
        <View>
          <CheckboxField label="All folders" checked={all} onCheckedChange={(on) => setPicked(on ? FILES : [])} />
          <View style={{ paddingStart: theme.space[6] }}>
            {FILES.map((name) => (
              <CheckboxField key={name} label={name} checked={picked.includes(name)} onCheckedChange={(on) => setPicked((now) => (on ? [...now, name] : now.filter((n) => n !== name)))} />
            ))}
          </View>
        </View>
      </Demo>
      <Demo title="Group with help and error">
        <CheckboxGroup label="Before you send" description="Both are needed to share outside your team." required error={terms ? undefined : "Accept the sharing terms to go on."}>
          <CheckboxField label="I accept the sharing terms" description="People with the link can see the file until you turn it off." checked={terms} onCheckedChange={setTerms} />
          <CheckboxField label="Tell me when someone opens it" defaultChecked />
        </CheckboxGroup>
        <CheckboxGroup label="Locked by your admin" disabled orientation="horizontal">
          <CheckboxField label="Comments" defaultChecked />
          <CheckboxField label="Downloads" />
        </CheckboxGroup>
      </Demo>
      <Demo title="Cards">
        <CheckboxGroup label="Extras">
          <CheckboxCard label="Priority support" description="A reply within one working day." trailing="€12" badge="Recommended" defaultChecked />
          <CheckboxCard label="Extra storage" description="200 GB for the whole workspace." trailing="€4" />
          <CheckboxCard label="Audit log" description="Only on the Business plan." disabled />
        </CheckboxGroup>
        <View style={{ flexDirection: "row", gap: theme.spacing.stackGap }}>
          <CheckboxCard style={{ flex: 1 }} label="Push" description="On this phone" icon={<Icon icon={IconBell} />} defaultChecked />
          <CheckboxCard style={{ flex: 1 }} label="Email" description="Once a day" icon={<Icon icon={IconMail} />} />
        </View>
      </Demo>
      <Demo title="Pills">
        {(["sm", "md", "lg"] as const).map((size) => (
          <PillCheckbox key={size} size={size} accessibilityLabel={`Filters ${size}`}>
            <PillCheckboxItem defaultChecked>Unread</PillCheckboxItem>
            <PillCheckboxItem>Has files</PillCheckboxItem>
            <PillCheckboxItem defaultChecked="indeterminate">Shared</PillCheckboxItem>
          </PillCheckbox>
        ))}
        <PillCheckbox error accessibilityLabel="Error"><PillCheckboxItem>Pick one</PillCheckboxItem><PillCheckboxItem defaultChecked>At least</PillCheckboxItem></PillCheckbox>
      </Demo>
    </>
  );
}

```
