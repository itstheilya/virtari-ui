# Original documentation page

Source ID: `native/apps/example/src/pages/EditorPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useMemo, useRef, useState } from "react";
import { Button } from "@virtari-packages/native-button";
import { CodeBlock } from "@virtari-packages/native-code";
import { Editor, createEditorValue, editorMetrics, fromMarkdown, toMarkdown, type EditorHandle } from "@virtari-packages/native-editor";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const NOTES = `# Launch notes

Ship the **native** packages on _Thursday_. Details are in the [release plan](https://example.com/plan), and \`pnpm build\` must pass first.

- [x] Port the editor
- [ ] Record a ~~video~~ walkthrough
- [ ] Publish

1. Tag the release
2. Announce it

> Keep the scope small and the motion fluid.

\`\`\`ts
export const version = "1.0.0";
\`\`\`

---

Thanks, everyone.`;

const PHOTOS = ["https://picsum.photos/seed/virtari/640/360", "https://picsum.photos/seed/glass/640/360"];

export function EditorPage() {
  const editor = useRef<EditorHandle>(null);
  const [value, setValue] = useState(() => fromMarkdown(NOTES));
  const [comment, setComment] = useState(() => createEditorValue());
  const metrics = useMemo(() => editorMetrics(value), [value]);
  const photo = useRef(0);

  return (
    <>
      <Demo title="Document" description="Each block is a text input. Enter splits, Backspace at the start merges, the grip reorders, and the bar above the keyboard formats.">
        <Editor
          ref={editor}
          value={value}
          onValueChange={setValue}
          accessibilityLabel="Launch notes"
          onRequestImage={async () => ({ src: PHOTOS[photo.current++ % PHOTOS.length]!, alt: "A sample photo", aspectRatio: 16 / 9 })}
        />
        <Text size="2" tone="muted">{`${metrics.wordCount} words, ${metrics.characterCount} characters`}</Text>
        <DemoRow>
          <Button size="sm" variant="soft" onPress={() => editor.current?.undo()}>Undo</Button>
          <Button size="sm" variant="soft" onPress={() => editor.current?.redo()}>Redo</Button>
          <Button size="sm" variant="ghost" onPress={() => setValue(fromMarkdown(NOTES))}>Reset</Button>
        </DemoRow>
      </Demo>

      <Demo title="Markdown" description="toMarkdown of the document above. fromMarkdown reads it back.">
        <CodeBlock code={toMarkdown(value)} language="markdown" wrap maxHeight={220} size="sm" />
      </Demo>

      <Demo title="Empty" description="Type / for blocks, or # , - , 1. , [] and > at the start of a line.">
        <Editor value={comment} onValueChange={setComment} placeholder="Add a comment" accessibilityLabel="Comment" draggableBlocks={false} />
      </Demo>

      <Demo title="Plain and read only">
        <Editor variant="plain" readOnly defaultValue={fromMarkdown("### Read only\n\nNo inputs, only text. [Links](https://example.com) can be pressed.\n\n- [x] Checked\n- [ ] Open")} accessibilityLabel="Read only document" />
      </Demo>

      <Demo title="States">
        <Editor disabled defaultValue={fromMarkdown("A disabled editor.")} accessibilityLabel="Disabled" />
        <Editor invalid defaultValue={fromMarkdown("An invalid editor.")} accessibilityLabel="Invalid" toolbar={false} />
      </Demo>
    </>
  );
}

```
