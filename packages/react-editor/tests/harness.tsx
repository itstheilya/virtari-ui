/* The page the browser tests drive: one editor at a time, and a few hooks to read it. */
import { $generateHtmlFromNodes } from "@lexical/html";
import { $convertToMarkdownString } from "@lexical/markdown";
import type { LexicalEditor } from "lexical";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { Editor } from "../src/Editor";
import { DEFAULT_MARKDOWN_TRANSFORMERS, resolveEditorFeatures, resolveMarkdownTransformers } from "../src/defaults";
import { restoreUnknownEditorNodes } from "../src/nodes/preserve";
import type { EditorProps } from "../src/types";

interface Mounted {
  editor: LexicalEditor;
  errors: string[];
  root: Root;
  transformers: ReturnType<typeof resolveMarkdownTransformers>;
}

let mounted: Mounted | null = null;

function unmount() {
  mounted?.root.unmount();
  mounted = null;
  document.getElementById("app")?.remove();
}

/** Mounts an editor and waits until it holds its first state. */
async function mount(props: Partial<EditorProps> & { dir?: "ltr" | "rtl" } = {}) {
  unmount();

  const host = document.createElement("div");
  const errors: string[] = [];
  let editor: LexicalEditor | null = null;
  const { dir = "ltr", ...rest } = props;

  host.id = "app";
  host.dir = dir;
  document.body.append(host);

  const root = createRoot(host);

  flushSync(() =>
    root.render(
      <Editor
        preset="pro"
        placeholderText="Write"
        {...rest}
        editorRef={(instance) => {
          if (instance) editor = instance;
        }}
        onError={(error) => errors.push(error.message)}
      />,
    ),
  );
  await new Promise((done) => setTimeout(done, 30));
  if (!editor) throw new Error(`The editor did not mount: ${errors.join("; ")}`);
  mounted = {
    editor,
    errors,
    root,
    transformers: resolveMarkdownTransformers(
      DEFAULT_MARKDOWN_TRANSFORMERS,
      resolveEditorFeatures(rest.preset ?? "pro", rest.features),
    ),
  };
  return errors;
}

const current = () => {
  if (!mounted) throw new Error("No editor is mounted.");
  return mounted;
};

Object.assign(window, {
  harness: {
    mount,
    unmount,
    errors: () => current().errors,
    /** The stored document, as `onChange` hands it over. */
    json: (): string =>
      JSON.stringify(restoreUnknownEditorNodes(current().editor.getEditorState().toJSON())),
    /** The document as Lexical holds it, kept nodes still wrapped. */
    rawJson: (): string => JSON.stringify(current().editor.getEditorState().toJSON()),
    html: () => {
      const { editor } = current();

      return editor.getEditorState().read(() => $generateHtmlFromNodes(editor, null));
    },
    markdown: () => {
      const { editor, transformers } = current();

      return editor.read(() => $convertToMarkdownString(transformers));
    },
    text: () => current().editor.getRootElement()?.innerText ?? "",
  },
});
