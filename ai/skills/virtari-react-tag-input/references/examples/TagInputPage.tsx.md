# Original documentation page

Source ID: `apps/docs/src/pages/TagInputPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { CodeBlock as VirtariCodeBlock } from "@virtari-packages/react-code";
import { useState } from "react";
import { TagInput } from "@virtari-packages/react-tag-input";
import "@virtari-packages/react-tag-input/styles";
import "@virtari-packages/react-tag-input/tokens";
import { Label } from "@virtari-packages/react-label";
import { Section, Row } from "../components";

export function TagInputPage() {
  const [tags, setTags] = useState(["design", "system", "react"]);
  const [emailTags, setEmailTags] = useState<string[]>([]);
  const [limitedTags, setLimitedTags] = useState(["apple", "banana"]);

  return (
    <>
      <Section title="Default" description="Press Enter or comma to add a tag. Backspace removes the last tag.">
        <div style={{ maxWidth: "28rem" }}>
          <Label htmlFor="tags-topics" style={{ display: "block", marginBlockEnd: "var(--vds-space-1)" }}>Topics</Label>
          <TagInput
            id="tags-topics"
            value={tags}
            onChange={setTags}
            placeholder="Add tag…"
          />
          <p style={{ fontSize: "var(--vds-text-xs)", color: "var(--vds-color-text-muted)", marginBlockStart: "var(--vds-space-1)" }}>
            Tags: {tags.join(", ") || "none"}
          </p>
        </div>
      </Section>

      <Section title="Email validation" description="Custom validate function rejects invalid emails.">
        <div style={{ maxWidth: "28rem" }}>
          <Label htmlFor="tags-recipients" style={{ display: "block", marginBlockEnd: "var(--vds-space-1)" }}>Recipients</Label>
          <TagInput
            id="tags-recipients"
            value={emailTags}
            onChange={setEmailTags}
            placeholder="email@example.com"
            validate={(tag) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag)}
          />
        </div>
      </Section>

      <Section title="Max tags" description="The input becomes read-only once the limit is reached; remove a tag to add another.">
        <div style={{ maxWidth: "28rem" }}>
          <Label htmlFor="tags-fruits" style={{ display: "block", marginBlockEnd: "var(--vds-space-1)" }}>Fruits (max 3)</Label>
          <TagInput
            id="tags-fruits"
            value={limitedTags}
            onChange={setLimitedTags}
            maxTags={3}
            placeholder="Add fruit…"
          />
        </div>
      </Section>

      <Section title="Sizes" description="sm, md (default), lg.">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--vds-space-3)", maxWidth: "28rem" }}>
          {(["sm", "md", "lg"] as const).map((size) => (
            <div key={size}>
              <Label htmlFor={`tags-${size}`} style={{ display: "block", marginBlockEnd: "var(--vds-space-1)" }}>Size {size}</Label>
              <TagInput
                id={`tags-${size}`}
                value={["one", "two"]}
                onChange={() => {}}
                size={size}
                placeholder={`${size} size…`}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Disabled">
        <div style={{ maxWidth: "28rem" }}>
          <TagInput
            aria-label="Disabled tags"
            value={["locked", "read-only"]}
            onChange={() => {}}
            disabled
          />
        </div>
      </Section>

      <Section title="Invalid">
        <div style={{ maxWidth: "28rem" }}>
          <TagInput
            aria-label="Invalid tags"
            value={["error"]}
            onChange={() => {}}
            invalid
            placeholder="Fix the error…"
          />
        </div>
      </Section>

      <Section title="Usage">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { Label } from "@virtari-packages/react-label";
import { TagInput } from "@virtari-packages/react-tag-input";
import "@virtari-packages/react-tag-input/styles";

const [tags, setTags] = useState(["react", "design"]);

<Label htmlFor="topics">Topics</Label>
<TagInput
  id="topics"
  value={tags}
  onChange={setTags}
  placeholder="Add tag…"
  maxTags={10}
  allowDuplicates={false}
  delimiters={[","]}
  size="md"
  invalid={false}
  disabled={false}
/>`} />
      </Section>
    </>
  );
}

```
