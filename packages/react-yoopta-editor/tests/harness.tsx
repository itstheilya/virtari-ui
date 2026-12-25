/* The page the browser tests drive: one editor at a time, and a way to read its value. */
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { YooptaEditor, STARTER_CONTENT, type YooptaContentValue } from "../src/index";

let root: Root | null = null;
let latest: YooptaContentValue | undefined;
let changes = 0;

async function mount(props: { value?: YooptaContentValue; readOnly?: boolean } = {}) {
  root?.unmount();
  document.getElementById("app")?.remove();
  latest = undefined;
  changes = 0;

  const host = document.createElement("div");

  host.id = "app";
  document.body.append(host);
  root = createRoot(host);
  flushSync(() =>
    root!.render(
      <YooptaEditor
        {...props}
        onChange={(value) => {
          latest = value;
          changes += 1;
        }}
      />,
    ),
  );
  await new Promise((done) => setTimeout(done, 150));
}

Object.assign(window, {
  harness: {
    mount,
    starter: () => JSON.stringify(STARTER_CONTENT),
    /** The value the editor last handed to `onChange`, or null when it has not changed. */
    value: () => (latest === undefined ? null : JSON.stringify(latest)),
    changes: () => changes,
  },
});
