# Original documentation page

Source ID: `native/apps/example/src/pages/EditorRichPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useRef, useState } from "react";
import { View } from "react-native";
import IconSend from "@tabler/icons-react-native/IconSend";
import { Avatar } from "@virtari-packages/native-avatar";
import { Button } from "@virtari-packages/native-button";
import { CodeBlock } from "@virtari-packages/native-code";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { RichEditor, RichText, type RichEditorHandle, type RichMentionItem } from "@virtari-packages/native-editor-rich";
import { Field } from "@virtari-packages/native-fieldset";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const PEOPLE = [
  { id: "ada", name: "Ada Lovelace", role: "Engineering" },
  { id: "alan", name: "Alan Turing", role: "Research" },
  { id: "grace", name: "Grace Hopper", role: "Platform" },
  { id: "katherine", name: "Katherine Johnson", role: "Data" },
];
const TAGS = ["release", "design", "native", "editor"];
const PHOTOS = ["https://picsum.photos/seed/virtari/640/360", "https://picsum.photos/seed/glass/640/360"];

/* Stands in for a request to a server: the list arrives a moment later. */
const later = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 120));
const searchPeople = (query: string): Promise<RichMentionItem[]> => later(
  PEOPLE.filter((person) => person.name.toLowerCase().includes(query.toLowerCase())).map((person) => ({
    key: person.id, label: person.name, description: person.role, attributes: { "data-id": person.id },
    leading: <Avatar size="xs" alt="" fallback={person.name.split(" ").map((part) => part[0]).join("")} colorKey={person.id} />,
  })),
);
const searchTags = (query: string): RichMentionItem[] => {
  const known = TAGS.filter((tag) => tag.startsWith(query.toLowerCase())).map((tag) => ({ key: tag, label: tag }));
  // A tag that does not exist yet can still be used.
  return query && !TAGS.includes(query.toLowerCase()) ? [...known, { key: `new:${query}`, label: query, description: "New tag" }] : known;
};
const MENTIONS = [{ indicator: "@", search: searchPeople }, { indicator: "#", search: searchTags }];

const NOTES = [
  "<h2>Launch notes</h2>",
  "<p>Ship the <b>native</b> packages on <i>Thursday</i>. Details are in the <a href=\"https://example.com/plan\">release plan</a>, and <code>pnpm build</code> must pass first.</p>",
  "<ul data-type=\"checkbox\">", "<li checked>Port the editor</li>", "<li>Record a <s>video</s> walkthrough</li>", "</ul>",
  "<ol>", "<li>Tag the release</li>", "<li>Announce it in <mention text=\"#release\" indicator=\"#\">#release</mention></li>", "</ol>",
  "<blockquote>", "<p>Keep the scope small and the motion fluid.</p>", "</blockquote>",
  "<codeblock>", "<p>export const version = \"1.0.0\";</p>", "</codeblock>",
  // The standard light values of two color roles: they follow the theme when shown.
  "<p style=\"text-align: center\">Thanks, <mention text=\"@Ada Lovelace\" indicator=\"@\" data-id=\"ada\">@Ada Lovelace</mention>. <span style=\"color: #9e151e;\">Do not merge on Friday.</span> <span style=\"background-color: #f6eedc;\">Review by noon.</span></p>",
].join("");

const FIRST = "<p>Morning! The <b>toolbar</b> build is green. <mention text=\"@Grace Hopper\" indicator=\"@\" data-id=\"grace\">@Grace Hopper</mention> can you look at <a href=\"https://example.com/pr/42\">the pull request</a>?</p>";
const HOSTILE = "<p onclick=\"steal()\">Pasted from <a href=\"javascript:steal()\">somewhere</a><script>steal()</script> else.</p>";

export function EditorRichPage() {
  const theme = useTheme();
  const editor = useRef<RichEditorHandle>(null);
  const composer = useRef<RichEditorHandle>(null);
  const photo = useRef(0);
  const [html, setHtml] = useState("");
  const [messages, setMessages] = useState([FIRST]);
  const [pressed, setPressed] = useState("Press a link, a mention or the image.");
  const stack = { gap: theme.spacing.stackGap };

  const send = async () => {
    const input = composer.current;
    if (!input || input.getMetrics().isEmpty) return;
    const message = await input.getHTML();
    setMessages((list) => [...list, message]);
    input.clear();
  };

  return (
    <>
      <Demo title="Document" description="One native input: select across paragraphs, dictate, and use the system menu. The bar sits on the keyboard, or above the text when the editor is wide.">
        <Field label="Launch notes" description="Type @ for people, # for tags, or Markdown such as ## and **bold**.">
          <RichEditor
            ref={editor}
            defaultValue={NOTES}
            mentions={MENTIONS}
            showCount
            onChangeHtml={setHtml}
            onRequestImage={async () => ({ src: PHOTOS[photo.current++ % PHOTOS.length]!, aspectRatio: 16 / 9 })}
            onPasteImages={async (images) => images.map((image) => ({ src: image.uri, aspectRatio: image.height ? image.width / image.height : undefined }))}
          />
        </Field>
        <DemoRow>
          <Button size="sm" variant="soft" onPress={() => void editor.current?.getHTML().then(setHtml)}>Read HTML</Button>
          <Button size="sm" variant="soft" onPress={() => editor.current?.setValue(HOSTILE)}>Load unsafe HTML</Button>
          <Button size="sm" variant="ghost" onPress={() => editor.current?.setValue(NOTES)}>Reset</Button>
        </DemoRow>
        {html ? <CodeBlock code={html} language="html" wrap maxHeight={220} size="sm" /> : null}
      </Demo>

      <Demo title="Chat composer" description="A few tools chosen by name, one row that grows to five, and a limit that is counted. With a hardware keyboard, Return sends.">
        <View style={stack}>
          {messages.map((message, index) => (
            <Surface key={index} role="surface" radius={theme.radius.card} style={{ padding: theme.space[3] }}>
              <RichText html={message} accessibilityLabel={`Message ${index + 1}`} />
            </Surface>
          ))}
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: theme.spacing.clusterGap }}>
            <RichEditor
              ref={composer}
              style={{ flex: 1 }}
              minRows={1}
              maxRows={5}
              maxLength={280}
              placeholder="Message the team"
              accessibilityLabel="Message"
              tools={["bold", "italic", "strike", "code", "link", "bulletList", "mention"]}
              toolbarPlacement="keyboard"
              mentions={MENTIONS}
              submitBehavior="submit"
              returnKeyType="send"
              onSubmit={() => void send()}
            />
            <Button iconOnly accessibilityLabel="Send" onPress={() => void send()}><Icon icon={IconSend} directional /></Button>
          </View>
        </View>
      </Demo>

      <Demo title="Read only" description="RichText draws the same document without an input. Links, mentions and images can be pressed.">
        <RichText
          html={`${NOTES}\n<p><img src="${PHOTOS[0]}" width="320" height="180"/></p>`}
          accessibilityLabel="Launch notes, read only"
          selectable
          onLinkPress={(href) => setPressed(`Link: ${href}`)}
          onMentionPress={(mention) => setPressed(`Mention: ${mention.text}`)}
          onImagePress={(image) => setPressed(`Image: ${image.width} by ${image.height}`)}
        />
        <Text size="2" tone="muted">{pressed}</Text>
      </Demo>

      <Demo title="States">
        <View style={stack}>
          <Field label="Plain" description="No frame, for a full-screen document.">
            <RichEditor variant="plain" minRows={2} defaultValue="<p>A plain editor has no frame of its own.</p>" toolbar={false} />
          </Field>
          <Field label="Invalid" error="Add a summary before you publish.">
            <RichEditor minRows={2} toolbar={false} />
          </Field>
          <RichEditor disabled minRows={1} defaultValue="<p>A <b>disabled</b> editor.</p>" accessibilityLabel="Disabled" />
          <RichEditor readOnly minRows={1} defaultValue="<p>A <i>read-only</i> editor keeps the frame of a field.</p>" accessibilityLabel="Read only" />
        </View>
      </Demo>
    </>
  );
}

```
