/* The page scripts/editor-look.mjs opens to measure the two web editors: one editor, one document, nothing else. */
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { Editor } from "../../packages/react-editor/src/Editor";
import { YooptaEditor } from "../../packages/react-yoopta-editor/src/index";
import "../../packages/tokens/dist/tokens.css";
import "../../packages/surface-bordered/dist/index.css";
import "../../packages/surface-elevated/dist/index.css";
import "../../packages/surface-glass/dist/index.css";
import "../../packages/surface-liquid-glass/dist/index.css";
import "../../packages/react-editor/src/Editor.css";
import "../../packages/react-accordion/src/Accordion.css";
import "../../packages/react-carousel/src/Carousel.css";
import "../../packages/react-popover/src/Popover.css";
import "../../packages/react-tabs/src/Tabs.css";
import "../../packages/react-yoopta-editor/src/YooptaEditor.css";

interface Look {
  target: "lexical" | "yoopta";
  editable: boolean;
  /** The document in the target's own stored format. */
  value: never;
}

let root: Root | null = null;

async function mount({ target, editable, value }: Look) {
  root?.unmount();
  document.getElementById("look-root")?.remove();
  const host = document.createElement("div");
  host.id = "look-root";
  document.body.append(host);
  root = createRoot(host);
  const errors: string[] = [];
  flushSync(() =>
    root!.render(
      target === "lexical"
        ? <Editor preset="pro" features={{ comments: true }} initialValue={value} readOnly={!editable} onError={(error) => errors.push(error.message)} />
        : <YooptaEditor value={value} readOnly={!editable} />,
    ),
  );
  await new Promise((done) => setTimeout(done, 400));
  return errors;
}

Object.assign(window, { lookWeb: { mount } });
