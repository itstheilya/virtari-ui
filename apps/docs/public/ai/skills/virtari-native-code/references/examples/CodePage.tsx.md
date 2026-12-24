# Original documentation page

Source ID: `native/apps/example/src/pages/CodePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconBrandTypescript from "@tabler/icons-react-native/IconBrandTypescript";
import { CodeBlock, CodeEditor, InlineCode, type CodeBlockSize, type CodeBlockVariant } from "@virtari-packages/native-code";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SAMPLE = `import { Button } from "@virtari-packages/native-button";

// One solid button per view.
export function SaveBar({ onSave }: { onSave: () => void }) {
  const count = 42;
  return <Button color="primary" onPress={onSave}>Save {count} changes</Button>;
}`;

const DIFF = ` function total(items) {
-  return items.length;
+  return items.reduce((sum, item) => sum + item.price, 0);
 }`;

const JSON_SAMPLE = `{
  "name": "virtari",
  "private": true,
  "version": "1.4.0",
  "workspaces": ["packages/*"]
}`;

const VARIANTS: CodeBlockVariant[] = ["card", "minimal", "embedded"];
const SIZES: CodeBlockSize[] = ["sm", "md", "lg"];

export function CodePage() {
  const theme = useTheme();
  const [copied, setCopied] = useState("");
  const [source, setSource] = useState("function greet(name) {\n  return `Hello, ${name}`;\n}\n\ngreet(\"Ada\");");
  const [query, setQuery] = useState("select id, email\nfrom users\nwhere active = true\norder by created_at desc;");
  const copy = (code: string) => setCopied(code);

  return (
    <>
      <Demo title="Inline" description="A word or two of code inside a sentence.">
        <Text>
          Run <InlineCode>pnpm install</InlineCode> and then set <InlineCode color="primary">surfaceStyle</InlineCode> to <InlineCode color="accent">liquid-glass</InlineCode>.
        </Text>
      </Demo>

      <Demo title="Block" description="Highlighted, numbered, with lines 5 and 6 marked. The copy button calls onCopy.">
        <CodeBlock
          code={SAMPLE}
          language="tsx"
          filename="SaveBar.tsx"
          filenameIcon={<Icon icon={IconBrandTypescript} />}
          showLineNumbers
          highlightLines={[5, 6]}
          onCopy={copy}
          caption={copied ? `Copied ${copied.length} characters` : "Long lines scroll sideways."}
        />
      </Demo>

      <Demo title="Diff and wrap">
        <CodeBlock code={DIFF} language="js" diff="unified" wrap onCopy={copy} />
      </Demo>

      <Demo title="Variants">
        {VARIANTS.map((variant) => (
          <View key={variant} style={{ gap: theme.spacing.labelGap }}>
            <Text size="2" tone="muted">{variant}</Text>
            <CodeBlock code={JSON_SAMPLE} language="json" variant={variant} maxHeight={96} />
          </View>
        ))}
      </Demo>

      <Demo title="Sizes">
        {SIZES.map((size) => <CodeBlock key={size} code={`npx virtari add button --size ${size}`} language="bash" size={size} onCopy={copy} />)}
      </Demo>

      <Demo title="Editor" description="A text input with the same highlighting. Focus it for the key row.">
        <CodeEditor value={source} onValueChange={setSource} language="js" filename="greet.js" editorLabel="greet.js" onCopy={copy} minLines={6} />
      </Demo>

      <Demo title="Editor states">
        <CodeEditor value={query} onValueChange={setQuery} language="sql" editorLabel="Query" wrap maxLines={5} />
        <CodeEditor value="" onValueChange={() => {}} language="json" editorLabel="Empty" placeholder="Paste JSON here" showLineNumbers={false} />
        <CodeEditor value={JSON_SAMPLE} onValueChange={() => {}} language="json" editorLabel="Read only" readOnly size="sm" />
      </Demo>
    </>
  );
}

```
