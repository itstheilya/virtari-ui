# Original documentation page

Source ID: `native/apps/example/src/pages/TagInputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Field } from "@virtari-packages/native-fieldset";
import { TagInput } from "@virtari-packages/native-tag-input";
import { Demo } from "../Demo";

const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text) || `${text} is not an email address`;

export function TagInputPage() {
  const [people, setPeople] = useState(["mina@virtari.com", "omar@virtari.com"]);
  const [problem, setProblem] = useState<string>();
  return (
    <>
      <Demo title="Invite people" description="Return, a comma or leaving the field adds what was typed. Paste a list to add it at once.">
        <Field label="Email addresses" description={`${people.length} of 5`} error={problem}>
          <TagInput
            testID="people"
            value={people}
            onChange={(next) => { setPeople(next); setProblem(undefined); }}
            maxTags={5}
            validate={isEmail}
            onInvalidTag={(tag, reason, message) => setProblem(message ?? (reason === "limit" ? "You can invite 5 people at a time" : `${tag} is already on the list`))}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="name@company.com"
          />
        </Field>
      </Demo>
      <Demo title="Topics">
        <TagInput testID="topics" accessibilityLabel="Topics" defaultValue={["Design", "Motion", "React Native", "Accessibility", "طراحی"]} />
        <TagInput accessibilityLabel="Empty" placeholder="Add a topic" />
      </Demo>
      <Demo title="Sizes">
        <TagInput accessibilityLabel="Small" size="sm" defaultValue={["Small", "Tag"]} />
        <TagInput accessibilityLabel="Medium" defaultValue={["Medium", "Tag"]} />
        <TagInput accessibilityLabel="Large" size="lg" defaultValue={["Large", "Tag"]} />
      </Demo>
      <Demo title="States">
        <TagInput accessibilityLabel="Long" defaultValue={["A tag that is much longer than the field and has to end in an ellipsis"]} />
        <TagInput accessibilityLabel="Invalid" invalid defaultValue={["Draft"]} />
        <TagInput accessibilityLabel="Disabled" disabled defaultValue={["Locked", "Tag"]} />
        <TagInput accessibilityLabel="Read only" readOnly defaultValue={["Shown", "Only"]} />
      </Demo>
    </>
  );
}

```
