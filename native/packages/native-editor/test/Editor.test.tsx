import { createRef, useState } from "react";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Editor, type EditorHandle, type EditorProps, type EditorValue } from "../src";

const doc = (): EditorValue => ({
  version: 1,
  blocks: [
    { id: "a", type: "h1", text: "Title" },
    { id: "b", type: "paragraph", text: "Hello world" },
    { id: "c", type: "check", text: "Ship", checked: false },
  ],
});

const seen = jest.fn<void, [EditorValue]>();
function Host({ start = doc(), ...props }: Partial<EditorProps> & { start?: EditorValue }) {
  const [value, setValue] = useState(start);
  return <Editor accessibilityLabel="Notes" value={value} onValueChange={(next) => { seen(next); setValue(next); }} {...props} />;
}
const last = () => seen.mock.lastCall![0];
const shape = () => last().blocks.map(({ id: _id, ...rest }) => rest);
const input = (id: string) => screen.getByTestId(`editor-block-${id}`);
const caret = (id: string, start: number, end = start) => fireEvent(input(id), "selectionChange", { nativeEvent: { selection: { start, end } } });
beforeEach(() => seen.mockClear());

test("typing changes one block and keeps the others' identity", async () => {
  await render(<Host />);
  await fireEvent.changeText(input("b"), "Hello, world");
  expect(last().blocks[1]).toEqual({ id: "b", type: "paragraph", text: "Hello, world" });
  expect(last().blocks[0]).toBe(seen.mock.calls[0]![0].blocks[0]);
});

test("Enter splits a block and a pasted list becomes blocks", async () => {
  await render(<Host />);
  await fireEvent.changeText(input("b"), "Hello\n world");
  expect(shape().slice(1, 3)).toEqual([{ type: "paragraph", text: "Hello" }, { type: "paragraph", text: " world" }]);
  await fireEvent.changeText(input("c"), "Ship\nTest\nTell");
  expect(shape().slice(3)).toEqual([{ type: "check", text: "Ship", checked: false }, { type: "check", text: "Test", checked: false }, { type: "check", text: "Tell", checked: false }]);
});

test("Backspace at the start turns a heading into text, then joins it to the block above", async () => {
  await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "One" }, { id: "b", type: "h2", text: "Two" }] }} />);
  await fireEvent(input("b"), "focus");
  await caret("b", 0);
  await fireEvent(input("b"), "keyPress", { nativeEvent: { key: "Backspace" } });
  expect(shape()).toEqual([{ type: "paragraph", text: "One" }, { type: "paragraph", text: "Two" }]);
  await fireEvent(input("b"), "keyPress", { nativeEvent: { key: "Backspace" } });
  expect(shape()).toEqual([{ type: "paragraph", text: "OneTwo" }]);
});

test("Markdown prefixes and Enter in an empty item change the block type", async () => {
  await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "" }] }} />);
  await fireEvent.changeText(input("a"), "- ");
  expect(shape()).toEqual([{ type: "bullet", text: "" }]);
  await fireEvent.changeText(input("a"), "\n");
  expect(shape()).toEqual([{ type: "paragraph", text: "" }]);
  await fireEvent.changeText(input("a"), "---");
  expect(shape()).toEqual([{ type: "divider", text: "" }, { type: "paragraph", text: "" }]);
  await fireEvent.press(screen.getByRole("button", { name: "Remove block: Divider" }));
  expect(shape()).toEqual([{ type: "paragraph", text: "" }]);
});

test("the bar appears with focus, formats the selection and arms the next characters", async () => {
  await render(<Host />);
  expect(screen.queryByLabelText("Formatting")).toBeNull();
  await fireEvent(input("b"), "focus");
  expect(screen.getByLabelText("Formatting")).toBeTruthy();

  await caret("b", 0, 5);
  await fireEvent.press(screen.getByRole("button", { name: "Bold" }));
  expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 5 }]);
  expect(screen.getByRole("button", { name: "Bold", selected: true })).toBeTruthy();

  await caret("b", 11);
  await fireEvent.press(screen.getByRole("button", { name: "Italic" }));
  await fireEvent.changeText(input("b"), "Hello world!");
  expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 5 }, { type: "italic", start: 11, end: 12 }]);
});

test("a link is added to the selection from the bar", async () => {
  await render(<Host />);
  await fireEvent(input("b"), "focus");
  await caret("b", 6, 11);
  await fireEvent.press(screen.getByRole("button", { name: "Link" }));
  await fireEvent.changeText(screen.getByLabelText("Link address"), "https://virtari.dev");
  await fireEvent.press(screen.getByRole("button", { name: "Apply link" }));
  expect(last().blocks[1]!.marks).toEqual([{ type: "link", start: 6, end: 11, href: "https://virtari.dev" }]);
});

test("a slash offers block types and picking one replaces the slash", async () => {
  await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "" }] }} labels={{ blocks: { quote: "Zitat" } as never }} />);
  await fireEvent(input("a"), "focus");
  await fireEvent.changeText(input("a"), "/zi");
  expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Image" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Zitat" }));
  expect(shape()).toEqual([{ type: "quote", text: "" }]);
});

test("checkboxes, reorder actions and undo", async () => {
  const editor = createRef<EditorHandle>();
  await render(<Host ref={editor} />);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Ship" }));
  expect(last().blocks[2]).toMatchObject({ checked: true });

  const grips = screen.getAllByLabelText("Reorder block");
  expect(grips[0]!.props.accessibilityActions).toEqual([{ name: "increment", label: "Move down" }]);
  await fireEvent(grips[0]!, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(last().blocks.map((block) => block.id)).toEqual(["b", "a", "c"]);

  await act(async () => editor.current!.undo());
  expect(last().blocks.map((block) => block.id)).toEqual(["a", "b", "c"]);
  await act(async () => editor.current!.redo());
  expect(last().blocks.map((block) => block.id)).toEqual(["b", "a", "c"]);
  expect(editor.current!.toMarkdown()).toBe("Hello world\n\n# Title\n\n- [x] Ship");
});

test("read only shows text with headings and pressable links, and no inputs", async () => {
  const onLinkPress = jest.fn();
  await render(
    <Editor readOnly onLinkPress={onLinkPress} accessibilityLabel="Notes" defaultValue={{ version: 1, blocks: [
      { id: "a", type: "h1", text: "Title" },
      { id: "b", type: "paragraph", text: "See the plan", marks: [{ type: "link", start: 8, end: 12, href: "https://virtari.dev" }] },
      { id: "c", type: "check", text: "Ship", checked: true },
    ] }} />,
  );
  expect(screen.getByRole("header", { name: "Title" })).toBeTruthy();
  expect(screen.queryByTestId("editor-block-b")).toBeNull();
  expect(screen.queryByLabelText("Reorder block")).toBeNull();
  expect(screen.getByRole("checkbox", { name: "Ship", checked: true, disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("link", { name: "plan" }));
  expect(onLinkPress).toHaveBeenCalledWith("https://virtari.dev");
});
