# Original documentation page

Source ID: `native/apps/example/src/pages/EditorPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import IconChartBar from "@tabler/icons-react-native/IconChartBar";
import { Avatar } from "@virtari-packages/native-avatar";
import { Button } from "@virtari-packages/native-button";
import { CodeBlock } from "@virtari-packages/native-code";
import { useTheme } from "@virtari-packages/native-core";
import {
  Editor, createEditorValue, fromMarkdown, toHTML, toMarkdown,
  type EditorBlockRenderProps, type EditorCommentThread, type EditorHandle, type EditorMentionItem, type EditorValue,
} from "@virtari-packages/native-editor";
import { Pressable } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const NOTES = `# Launch notes

Ship the **native** packages on _Thursday_. Details are in the [release plan](https://example.com/plan), <u>tests</u> must be <span data-color="green">green</span> and \`pnpm build\` must <mark>pass first</mark>.

<p align="center">Centred, for a pull quote.</p>

- [x] Port the editor
- [ ] Record a ~~video~~ walkthrough
    - [ ] Script
    - [ ] Voice-over

1. Tag the release
    1. Bump versions
    2. Write the changelog
        1. Fixes
2. Announce it

| Package | Status | Owner |
| --- | --- | --- |
| native-editor | **Ready** | <span data-mention="ada" data-trigger="@">@Ada Lovelace</span> |
| native-charts | In review | <span data-mention="alan" data-trigger="@">@Alan Turing</span> |

> [!TIP]
> Tap the sign of a callout to change its kind.

<details open>
<summary>Open questions</summary>

Do we ship the tablet layout in the same release?

- Yes, behind a flag

</details>

> Keep the scope small and the motion fluid.

\`\`\`ts
export const version = "1.0.0";
\`\`\`

![A sample photo](https://picsum.photos/seed/virtari/640/360 "Photo: picsum.photos")

<!-- embed:poll {"question":"Ship on Thursday?","yes":4,"no":1} -->

---

Thanks, everyone.`;

const PHOTOS = ["https://picsum.photos/seed/glass/640/360", "https://picsum.photos/seed/tablet/640/360"];
const PEOPLE: EditorMentionItem[] = [
  { id: "ada", label: "Ada Lovelace", description: "Engineering" },
  { id: "alan", label: "Alan Turing", description: "Research" },
  { id: "grace", label: "Grace Hopper", description: "Platform" },
  { id: "katherine", label: "Katherine Johnson", description: "Data" },
].map((person) => ({ ...person, leading: <Avatar size="sm" alt="" color="auto" colorKey={person.id} fallback={person.label.split(" ").map((word) => word[0]).join("")} /> }));
const TAGS = ["release", "native", "design", "tablet"].map((tag) => ({ id: tag, label: tag }));
const search = (list: EditorMentionItem[]) => async (query: string) => list.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())).slice(0, 5);
const MENTIONS = [{ trigger: "@", onSearch: search(PEOPLE) }, { trigger: "#", onSearch: search(TAGS) }];

/** A block of the app's own: a small poll whose votes live in the block's data. */
function Poll({ block, editable, update }: EditorBlockRenderProps) {
  const theme = useTheme();
  const data = (block.data ?? {}) as { question?: string; yes?: number; no?: number };
  const vote = (side: "yes" | "no") => update({ data: { ...data, [side]: (data[side] ?? 0) + 1 } });
  return (
    <View style={{ gap: theme.spacing.clusterGap, padding: theme.space[3], borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.color.border }}>
      <Text weight="medium">{data.question ?? "A question"}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.clusterGap }}>
        {(["yes", "no"] as const).map((side) => (
          <Pressable key={side} accessibilityRole="button" accessibilityLabel={`${side === "yes" ? "Yes" : "No"}, ${data[side] ?? 0} votes`} disabled={!editable} onPress={() => vote(side)} scale="chip" radius={theme.radius.full} style={{ minHeight: theme.size["2xs"], justifyContent: "center", paddingHorizontal: theme.space[3], backgroundColor: theme.color.surfaceContainer }}>
            <Text size="2">{`${side === "yes" ? "Yes" : "No"} · ${data[side] ?? 0}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const BLOCKS = { poll: { label: "Poll", icon: IconChartBar, create: () => ({ data: { question: "A new question", yes: 0, no: 0 } }), render: (props: EditorBlockRenderProps) => <Poll {...props} /> } };

const VIEWER = fromMarkdown(`### Read only

No inputs, only text that can be selected. [Links](https://example.com) can be pressed and toggles open.

| Size | Bar |
| --- | --- |
| Compact | On the keyboard |
| Wide | Above the document |

<details>
<summary>More</summary>

Hidden until opened.

</details>

- [x] Checked
- [ ] Open`);

/** What the web editors can write and the phone must show: every block and mark that came after the first release. */
const EVERYTHING: EditorValue = {
  version: 1,
  blocks: [
    { id: "e-title", type: "h2", text: "Everything a web document holds" },
    { id: "e-toc", type: "toc", text: "" },
    { id: "e-marks", type: "paragraph", text: "Water is H2O, energy is E = mc2, a note1 and a variable xmax. Serif, large, shouting and inline a2 + b2 = c2.", marks: [
      { type: "sub", start: 10, end: 11 }, { type: "sup", start: 30, end: 31 }, { type: "sup", start: 39, end: 40 }, { type: "sub", start: 57, end: 60 },
      { type: "font", start: 62, end: 67, value: "Georgia" }, { type: "size", start: 69, end: 74, value: "22px" }, { type: "case", start: 76, end: 84, value: "uppercase" },
      { type: "math", start: 96, end: 108, value: "a^2 + b^2 = c^2" },
    ] },
    { id: "e-h-media", type: "h3", text: "Media" },
    { id: "e-video", type: "video", text: "Product tour", src: "https://example.com/tour.mp4", poster: "https://picsum.photos/seed/tour/640/360", caption: "A video opens in the player of the app" },
    { id: "e-file", type: "file", text: "release-plan-2026.pdf", src: "https://example.com/release-plan.pdf", bytes: 1482394 },
    { id: "e-page", type: "embed", kind: "page", text: "Release dashboard", src: "https://status.example.com/releases" },
    { id: "e-math", type: "math", text: "\\int_0^1 x^2 \\, dx = \\frac{1}{3}" },
    { id: "e-h-table", type: "h3", text: "Merged cells" },
    { id: "e-table", type: "table", text: "", table: {
      header: true,
      widths: [120, 96, 96, 140],
      rows: [
        [{ id: "t11", text: "Package" }, { id: "t12", text: "Tests", colSpan: 2, align: "center" }, { id: "t13", text: "" }, { id: "t14", text: "Owner" }],
        [{ id: "t21", text: "Editors", rowSpan: 2, background: "blue", header: true }, { id: "t22", text: "Unit" }, { id: "t23", text: "Pass", background: "green" }, { id: "t24", text: "Ada" }],
        [{ id: "t31", text: "" }, { id: "t32", text: "Device" }, { id: "t33", text: "Open", background: "yellow" }, { id: "t34", text: "Alan", align: "end" }],
      ],
    } },
    { id: "e-h-parts", type: "h3", text: "Tabs, steps and slides" },
    { id: "e-tabs", type: "tabs", text: "", items: [
      { id: "tab-ios", title: { text: "iOS" }, body: { text: "Open the project in Xcode and press Run.", marks: [{ type: "bold", start: 36, end: 39 }] } },
      { id: "tab-android", title: { text: "Android" }, body: { text: "Start an emulator, then run the app from Android Studio." } },
      { id: "tab-web", title: { text: "Web" }, body: { text: "Run the web script and open the address it prints." } },
    ] },
    { id: "e-steps", type: "steps", text: "", items: [
      { id: "step-1", title: { text: "Install" }, body: { text: "Add the packages to the app." } },
      { id: "step-2", title: { text: "Wrap" }, body: { text: "Put one provider around the screens." } },
      { id: "step-3", title: { text: "Write" }, body: { text: "Open a document from the server and edit it." } },
    ] },
    { id: "e-carousel", type: "carousel", text: "", items: [
      { id: "slide-1", title: { text: "Light" }, body: { text: "The same document in the light theme." }, image: { src: "https://picsum.photos/seed/light/640/360", alt: "A sample photo" } },
      { id: "slide-2", title: { text: "Dark" }, body: { text: "And in the dark theme." }, image: { src: "https://picsum.photos/seed/dark/640/360", alt: "Another sample photo" } },
    ] },
    { id: "e-h-lists", type: "h3", text: "One accordion, and a list that starts at 4" },
    { id: "e-q1", type: "toggle", text: "Does a web document open on a phone?", group: "faq" },
    { id: "e-a1", type: "paragraph", text: "Yes. What the phone cannot edit is kept and saved back.", indent: 1 },
    { id: "e-q2", type: "toggle", text: "Is a formula typeset?", group: "faq", collapsed: true },
    { id: "e-a2", type: "paragraph", text: "Not here: the LaTeX is shown, and an app can bring a typesetter.", indent: 1 },
    { id: "e-q3", type: "toggle", text: "Can merged cells be edited?", group: "faq", collapsed: true },
    { id: "e-a3", type: "paragraph", text: "Yes, rows and columns keep the merges whole.", indent: 1 },
    { id: "e-n4", type: "number", text: "Fourth, because the list goes on from another page", startAt: 4 },
    { id: "e-n5", type: "number", text: "Fifth" },
  ],
};

export function EditorPage() {
  const theme = useTheme();
  const editor = useRef<EditorHandle>(null);
  const [value, setValue] = useState<EditorValue>(() => fromMarkdown(NOTES));
  const [comment, setComment] = useState(() => createEditorValue());
  const [threads, setThreads] = useState<EditorCommentThread[]>([]);
  const [format, setFormat] = useState<"markdown" | "html">("markdown");
  const output = useMemo(() => (format === "markdown" ? toMarkdown(value) : toHTML(value)), [format, value]);
  const photo = useRef(0);
  const [everything, setEverything] = useState(EVERYTHING);
  const [reading, setReading] = useState(false);

  return (
    <>
      <Demo title="Comment box" description="Only bold, italic, links and mentions. Type @ for people or # for tags. 280 characters at most.">
        <Editor
          value={comment}
          onValueChange={setComment}
          placeholder="Add a comment"
          accessibilityLabel="Comment"
          tools={["bold", "italic", "link"]}
          blockTypes={["paragraph"]}
          mentions={MENTIONS}
          draggableBlocks={false}
          maxLength={280}
          statusBar
        />
      </Demo>

      <Demo title="Document" description="Every block and mark. The editor scrolls itself and keeps the caret above the keyboard. Tap a grip to choose blocks, drag it to reorder, type / for blocks.">
        <Editor
          ref={editor}
          value={value}
          onValueChange={setValue}
          accessibilityLabel="Launch notes"
          scroll
          statusBar
          mentions={MENTIONS}
          comments={threads}
          onCommentsChange={setThreads}
          renderBlock={BLOCKS}
          onRequestImage={async () => ({ src: PHOTOS[photo.current++ % PHOTOS.length]!, alt: "A sample photo", aspectRatio: 16 / 9 })}
          style={{ height: theme.layout.surfaceWidthMd }}
        />
        <DemoRow>
          <Button size="sm" variant="soft" onPress={() => editor.current?.undo()}>Undo</Button>
          <Button size="sm" variant="soft" onPress={() => editor.current?.redo()}>Redo</Button>
          <Button size="sm" variant="soft" onPress={() => editor.current?.openFind("the")}>Find</Button>
          <Button size="sm" variant="ghost" onPress={() => setValue(fromMarkdown(NOTES))}>Reset</Button>
        </DemoRow>
        {threads.length ? <Text size="2" tone="muted">{threads.map((thread) => `"${thread.quote}": ${thread.body}`).join("\n")}</Text> : null}
      </Demo>

      <Demo title="Everything from the web" description="Video, file, web page, formula, table of contents, tabs, steps, slides, merged and colored cells, one accordion, a list that starts at 4, and raised, lowered, sized and cased text. A document from either web editor opens like this.">
        <DemoRow>
          <Button size="sm" variant={reading ? "soft" : "solid"} onPress={() => setReading(false)}>Edit</Button>
          <Button size="sm" variant={reading ? "solid" : "soft"} onPress={() => setReading(true)}>Read</Button>
          <Button size="sm" variant="ghost" onPress={() => setEverything(EVERYTHING)}>Reset</Button>
        </DemoRow>
        <Editor
          value={everything}
          onValueChange={setEverything}
          readOnly={reading}
          accessibilityLabel="Everything from the web"
          blockTypes={["paragraph", "h2", "h3", "bullet", "number", "check", "quote", "callout", "toggle", "code", "divider", "table", "video", "toc", "tabs", "steps", "math"]}
        />
      </Demo>

      <Demo title="Markdown and HTML" description="toMarkdown and toHTML of the document above. fromMarkdown and fromHTML read them back.">
        <DemoRow>
          <Button size="sm" variant={format === "markdown" ? "solid" : "soft"} onPress={() => setFormat("markdown")}>Markdown</Button>
          <Button size="sm" variant={format === "html" ? "solid" : "soft"} onPress={() => setFormat("html")}>HTML</Button>
        </DemoRow>
        <CodeBlock code={output} language={format} wrap maxHeight={220} size="sm" />
      </Demo>

      <Demo title="Read only" description="A viewer for a stored document.">
        <Editor variant="plain" readOnly defaultValue={VIEWER} accessibilityLabel="Read only document" />
      </Demo>

      <Demo title="States">
        <Editor disabled defaultValue={fromMarkdown("A disabled editor.")} accessibilityLabel="Disabled" />
        <Editor invalid defaultValue={fromMarkdown("An invalid editor.")} accessibilityLabel="Invalid" toolbar={false} />
      </Demo>
    </>
  );
}

```
