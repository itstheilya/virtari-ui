import { createRef, useState } from "react";
import { Platform, Text } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Editor, type EditorCommentThread, type EditorHandle, type EditorProps, type EditorValue } from "../src";
import { GUARD } from "../src/BlockInput";

const doc = (): EditorValue => ({
  version: 1,
  blocks: [
    { id: "a", type: "h1", text: "Title" },
    { id: "b", type: "paragraph", text: "Hello world" },
    { id: "c", type: "check", text: "Ship", checked: false },
  ],
});
const one = (text = "", fields: object = {}): EditorValue => ({ version: 1, blocks: [{ id: "a", type: "paragraph", text, ...fields }] });

const seen = jest.fn<void, [EditorValue]>();
function Host({ start = doc(), ...props }: Partial<EditorProps> & { start?: EditorValue }) {
  const [value, setValue] = useState(start);
  return <Editor accessibilityLabel="Notes" toolbarPlacement="keyboard" value={value} onValueChange={(next) => { seen(next); setValue(next); }} {...props} />;
}
const last = () => seen.mock.lastCall![0];
const shape = () => last().blocks.map(({ id: _id, ...rest }) => rest);
const input = (id: string) => screen.getByTestId(`editor-block-${id}`);
const caret = (id: string, start: number, end = start) => fireEvent(input(id), "selectionChange", { nativeEvent: { selection: { start, end } } });
const key = (id: string, pressed: string, shiftKey = false) => fireEvent(input(id), "keyPress", { nativeEvent: { key: pressed, shiftKey } });
/** The invisible character an input opens with, if any. */
const lead = (id: string) => (input(id).props.children as { props: { children: unknown[] } }).props.children[0];
const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));
beforeEach(() => seen.mockClear());

describe("typing", () => {
  test("typing changes one block and keeps the others' identity", async () => {
    await render(<Host />);
    await fireEvent.changeText(input("b"), "Hello, world");
    expect(last().blocks[1]).toEqual({ id: "b", type: "paragraph", text: "Hello, world" });
    expect(last().blocks[0]).toBe(seen.mock.calls[0]![0].blocks[0]);
  });

  test("Enter splits a block, and pasted lines and Markdown become proper blocks", async () => {
    await render(<Host />);
    await fireEvent.changeText(input("b"), "Hello\n world");
    expect(shape().slice(1, 3)).toEqual([{ type: "paragraph", text: "Hello" }, { type: "paragraph", text: " world" }]);
    await fireEvent.changeText(input("c"), "Ship\nTest\nTell");
    expect(shape().slice(3)).toEqual([{ type: "check", text: "Ship", checked: false }, { type: "check", text: "Test", checked: false }, { type: "check", text: "Tell", checked: false }]);
    await fireEvent.changeText(input("a"), "Title## Sub\n- item\n| A | B |\n| --- | --- |\n| 1 | 2 |");
    expect(last().blocks.slice(0, 6).map((block) => [block.type, block.text])).toEqual([["h1", "Title"], ["h2", "Sub"], ["bullet", "item"], ["table", ""], ["paragraph", ""], ["paragraph", "Hello"]]);
  });

  test("Backspace at the start steps a nested item out, turns it into text, then joins it to the block above", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "One" }, { id: "b", type: "bullet", text: "Two", indent: 1 }] }} />);
    await fireEvent(input("b"), "focus");
    await caret("b", 0);
    await key("b", "Backspace");
    expect(shape()[1]).toEqual({ type: "bullet", text: "Two" });
    await key("b", "Backspace");
    expect(shape()[1]).toEqual({ type: "paragraph", text: "Two" });
    await key("b", "Backspace");
    expect(shape()).toEqual([{ type: "paragraph", text: "OneTwo" }]);
  });

  test("Tab and Shift+Tab nest a list item, and numbers follow the level", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "number", text: "One" }, { id: "b", type: "number", text: "Two" }, { id: "c", type: "number", text: "Three" }] }} />);
    await key("b", "Tab");
    expect(last().blocks[1]!.indent).toBe(1);
    expect(screen.getByText("a.")).toBeTruthy();
    expect(screen.getByText("2.")).toBeTruthy();
    // A hardware Tab on a device arrives as a typed tab.
    await fireEvent.changeText(input("c"), "\tThree");
    expect(last().blocks[2]).toMatchObject({ text: "Three", indent: 1 });
    await key("c", "Tab", true);
    expect(last().blocks[2]!.indent).toBeUndefined();
  });

  test("Markdown prefixes, inline pairs and addresses turn into blocks, marks and links", async () => {
    await render(<Host start={one()} />);
    await fireEvent.changeText(input("a"), "- ");
    expect(shape()).toEqual([{ type: "bullet", text: "" }]);
    await fireEvent.changeText(input("a"), "\n");
    expect(shape()).toEqual([{ type: "paragraph", text: "" }]);
    await fireEvent.changeText(input("a"), "say **hi*");
    await fireEvent.changeText(input("a"), "say **hi**");
    expect(shape()).toEqual([{ type: "paragraph", text: "say hi", marks: [{ type: "bold", start: 4, end: 6 }] }]);
    await fireEvent.changeText(input("a"), "say hi www.virtari.dev");
    await fireEvent.changeText(input("a"), "say hi www.virtari.dev ");
    expect(last().blocks[0]!.marks).toContainEqual({ type: "link", start: 7, end: 22, href: "https://www.virtari.dev" });
    await fireEvent.changeText(input("a"), "");
    await fireEvent.changeText(input("a"), "---");
    expect(shape().map((block) => block.type)).toEqual(["divider", "paragraph"]);
    await press("Remove block: Divider");
    expect(shape().map((block) => block.type)).toEqual(["paragraph"]);
  });

  test("with markdownShortcuts off nothing is rewritten", async () => {
    await render(<Host start={one()} markdownShortcuts={false} autoLinks={false} />);
    await fireEvent.changeText(input("a"), "# ");
    await fireEvent.changeText(input("a"), "**a** www.x.dev ");
    expect(shape()).toEqual([{ type: "paragraph", text: "**a** www.x.dev " }]);
  });
});

describe("Android Backspace guard", () => {
  let os: jest.ReplaceProperty<string>;
  beforeEach(() => { os = jest.replaceProperty(Platform, "OS", "android"); });
  afterEach(() => os.restore());

  test("every block opens with an invisible character that never reaches the document or its offsets", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "One" }, { id: "b", type: "h2", text: "Two" }] }} backspaceGuard />);
    expect(lead("b")).toBe(GUARD);
    await fireEvent(input("b"), "focus");
    await fireEvent.changeText(input("b"), `${GUARD}Two!`);
    expect(last().blocks[1]!.text).toBe("Two!");
    await fireEvent(input("b"), "selectionChange", { nativeEvent: { selection: { start: 1, end: 4 } } });
    await press("Bold");
    expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 3 }]);
  });

  test("the guard going away is Backspace at the start, with no key event needed", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "One" }, { id: "b", type: "h2", text: "Two" }] }} backspaceGuard />);
    await fireEvent.changeText(input("b"), "Two");
    expect(shape()).toEqual([{ type: "paragraph", text: "One" }, { type: "paragraph", text: "Two" }]);
    // A keyboard that does send the key is not counted twice.
    await key("b", "Backspace");
    expect(shape()).toHaveLength(2);
    await fireEvent.changeText(input("b"), "Two");
    expect(shape()).toEqual([{ type: "paragraph", text: "OneTwo" }]);
  });

  test("a caret before the guard is put after it, and the placeholder is drawn by the editor", async () => {
    await render(<Host start={one()} placeholder="Write here" backspaceGuard />);
    expect(screen.getByText("Write here", { includeHiddenElements: true })).toBeTruthy();
    await fireEvent(input("a"), "selectionChange", { nativeEvent: { selection: { start: 0, end: 0 } } });
    expect(input("a").props.selection).toEqual({ start: 1, end: 1 });
    await fireEvent.changeText(input("a"), "x");
    expect(last().blocks[0]!.text).toBe("x");
  });

  test("without it the input is left as it is, and the key event alone joins blocks", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "One" }, { id: "b", type: "paragraph", text: "T" }] }} />);
    expect(lead("b")).toBe("");
    await fireEvent(input("b"), "focus");
    // The Backspace that removes the first letter of a word being composed is reported after the caret has moved to the start.
    await fireEvent(input("b"), "selectionChange", { nativeEvent: { selection: { start: 1, end: 1 } } });
    await fireEvent.changeText(input("b"), "");
    await fireEvent(input("b"), "selectionChange", { nativeEvent: { selection: { start: 0, end: 0 } } });
    await key("b", "Backspace");
    expect(shape()).toHaveLength(2);
    await new Promise((resolve) => setTimeout(resolve, 60));
    await key("b", "Backspace");
    expect(shape()).toEqual([{ type: "paragraph", text: "One" }]);
  });
});

describe("the bar", () => {
  test("appears with focus on the keyboard, and is always there at the top", async () => {
    const view = await render(<Host />);
    expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
    await fireEvent(input("b"), "focus");
    expect(screen.getByRole("button", { name: "Bold" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide keyboard" })).toBeTruthy();
    await view.rerender(<Host toolbarPlacement="top" />);
    expect(screen.queryByRole("button", { name: "Hide keyboard" })).toBeNull();
  });

  test("formats the selection, arms the next characters, and colors text", async () => {
    await render(<Host />);
    await fireEvent(input("b"), "focus");
    await caret("b", 0, 5);
    await press("Bold");
    await press("Underline");
    expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 5 }, { type: "underline", start: 0, end: 5 }]);
    expect(screen.getByRole("button", { name: "Bold", selected: true })).toBeTruthy();

    await press("Text color");
    await fireEvent.press(screen.getByRole("radio", { name: "Blue" }));
    expect(last().blocks[1]!.marks).toContainEqual({ type: "color", start: 0, end: 5, color: "blue" });
    await press("Highlight");
    await fireEvent.press(screen.getByRole("radio", { name: "Yellow" }));
    expect(last().blocks[1]!.marks).toContainEqual({ type: "highlight", start: 0, end: 5, color: "yellow" });
    await press("Text color");
    await fireEvent.press(screen.getByRole("radio", { name: "No color" }));
    expect(last().blocks[1]!.marks!.some((mark) => mark.type === "color")).toBe(false);

    await caret("b", 11);
    await press("Italic");
    await fireEvent.changeText(input("b"), "Hello world!");
    expect(last().blocks[1]!.marks).toContainEqual({ type: "italic", start: 11, end: 12 });
  });

  test("a link is added to the selection, and an address pasted over words links them", async () => {
    await render(<Host />);
    await fireEvent(input("b"), "focus");
    await caret("b", 6, 11);
    await press("Link");
    await fireEvent.changeText(screen.getByLabelText("Link address"), "virtari.dev");
    await press("Apply link");
    expect(last().blocks[1]!.marks).toEqual([{ type: "link", start: 6, end: 11, href: "https://virtari.dev" }]);
    await fireEvent.changeText(input("b"), "https://x.dev world");
    expect(last().blocks[1]).toMatchObject({ text: "Hello world", marks: [{ type: "link", start: 0, end: 5, href: "https://x.dev" }, { type: "link", start: 6, end: 11, href: "https://virtari.dev" }] });
  });

  test("a slash offers block types and picking one replaces the slash", async () => {
    await render(<Host start={one()} labels={{ blocks: { quote: "Zitat" } as never }} />);
    await fireEvent(input("a"), "focus");
    await fireEvent.changeText(input("a"), "/zi");
    expect(screen.queryByRole("button", { name: "Image" })).toBeNull();
    await press("Zitat");
    expect(shape()).toEqual([{ type: "quote", text: "" }]);
  });

  test("alignment, indent and the block list", async () => {
    await render(<Host />);
    await fireEvent(input("b"), "focus");
    await press("Alignment");
    await press("Center");
    expect(last().blocks[1]!.align).toBe("center");
    expect(input("b").props.style).toEqual(expect.arrayContaining([expect.objectContaining({ textAlign: "center" })]));
    await press("Indent");
    expect(last().blocks[1]!.indent).toBe(1);
    await press("Outdent");
    expect(last().blocks[1]!.indent).toBeUndefined();
    await press("Blocks");
    await press("Heading 5");
    expect(last().blocks[1]!.type).toBe("h5");
    await press("Blocks");
    await press("Callout");
    expect(last().blocks[1]).toMatchObject({ type: "callout", tone: "info" });
    await press("Callout kind: Note");
    expect(last().blocks[1]!.tone).toBe("success");
  });

  test("tools chooses the features: a comment box has no blocks, and pasted or typed Markdown stays within it", async () => {
    await render(<Host start={one()} tools={["bold", "italic", "link"]} blockTypes={["paragraph"]} />);
    await fireEvent(input("a"), "focus");
    expect(screen.getByRole("button", { name: "Bold" })).toBeTruthy();
    for (const name of ["Blocks", "Underline", "Text color", "Undo", "Find and replace", "Select blocks", "Indent"]) expect(screen.queryByRole("button", { name })).toBeNull();
    expect(input("a").props.placeholder).toBe("Write something");
    await fireEvent.changeText(input("a"), "# ");
    expect(shape()).toEqual([{ type: "paragraph", text: "# " }]);
    await fireEvent.changeText(input("a"), "# ~~x~~");
    expect(last().blocks[0]!.marks).toBeUndefined();
    await fireEvent.changeText(input("a"), "");
    await fireEvent.changeText(input("a"), "## Head\n- **item** `code`");
    expect(shape()).toEqual([{ type: "paragraph", text: "Head" }, { type: "paragraph", text: "item code", marks: [{ type: "bold", start: 0, end: 4 }] }]);
  });

  test("hardware shortcuts format, undo and redo, and respect tools", async () => {
    await render(<Host testID="editor" />);
    const down = (info: object) => fireEvent(screen.getByTestId("editor"), "keyDown", { nativeEvent: info, preventDefault: () => {} });
    await fireEvent(input("b"), "focus");
    await caret("b", 0, 5);
    await down({ key: "b", metaKey: true });
    await down({ key: "u", ctrlKey: true });
    expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 5 }, { type: "underline", start: 0, end: 5 }]);
    await down({ key: "z", metaKey: true });
    expect(last().blocks[1]!.marks).toEqual([{ type: "bold", start: 0, end: 5 }]);
    await down({ key: "z", metaKey: true, shiftKey: true });
    expect(last().blocks[1]!.marks).toHaveLength(2);
    await down({ key: "2", code: "Digit2", metaKey: true, altKey: true });
    expect(last().blocks[1]!.type).toBe("h2");
    await down({ key: "k", metaKey: true });
    expect(screen.getByLabelText("Link address")).toBeTruthy();
  });
});

describe("blocks", () => {
  test("checkboxes, reorder actions and undo", async () => {
    const editor = createRef<EditorHandle>();
    await render(<Host ref={editor} />);
    await fireEvent.press(screen.getByRole("checkbox", { name: "Ship" }));
    expect(last().blocks[2]).toMatchObject({ checked: true });

    const grips = screen.getAllByLabelText("Reorder block");
    expect(grips[0]!.props.accessibilityActions).toEqual([{ name: "activate", label: "Select block" }, { name: "increment", label: "Move down" }]);
    await fireEvent(grips[0]!, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(last().blocks.map((block) => block.id)).toEqual(["b", "a", "c"]);

    await act(async () => editor.current!.undo());
    expect(last().blocks.map((block) => block.id)).toEqual(["a", "b", "c"]);
    await act(async () => editor.current!.redo());
    expect(last().blocks.map((block) => block.id)).toEqual(["b", "a", "c"]);
    expect(editor.current!.toMarkdown()).toBe("Hello world\n\n# Title\n\n- [x] Ship");
    expect(editor.current!.toHTML()).toBe("<p>Hello world</p><h1>Title</h1><ul data-type=\"checklist\"><li data-checked=\"true\">Ship</li></ul>");
  });

  test("a table: typing in a cell, Next from cell to cell, a new row after the last, and its tools", async () => {
    const editor = createRef<EditorHandle>();
    await render(<Host ref={editor} start={one("Intro")} />);
    await fireEvent(input("a"), "focus");
    await act(async () => editor.current!.setBlockType("table"));
    const table = () => last().blocks[1]!.table!;
    const grid = () => table().rows.map((row) => row.map((cell) => cell.text).join(",")).join("/");
    expect(last().blocks.map((block) => block.type)).toEqual(["paragraph", "table", "paragraph"]);
    const cell = (row: number, column: number) => `${last().blocks[1]!.id}/${table().rows[row]![column]!.id}`;
    await fireEvent(await screen.findByTestId(`editor-table-${last().blocks[1]!.id}`), "layout", { nativeEvent: { layout: { width: 320, height: 40, x: 0, y: 0 } } });
    expect(screen.getByLabelText("Row 1, column 1")).toBeTruthy();
    await fireEvent(input(cell(0, 0)), "focus");
    await fireEvent.changeText(input(cell(0, 0)), "Name");
    await fireEvent.changeText(input(cell(0, 1)), "**Role*");
    await fireEvent.changeText(input(cell(0, 1)), "**Role**");
    expect(table().rows[0]![1]).toMatchObject({ text: "Role", marks: [{ type: "bold", start: 0, end: 4 }] });
    expect(input(cell(0, 0)).props).toMatchObject({ returnKeyType: "next", submitBehavior: "submit" });

    await fireEvent(input(cell(2, 2)), "focus");
    await fireEvent(input(cell(2, 2)), "submitEditing");
    expect(table().rows).toHaveLength(4);

    await fireEvent(input(cell(0, 0)), "focus");
    await press("Table");
    await press("Add column after");
    expect(grid()).toBe("Name,,Role,/,,,/,,,/,,,");
    await press("Table");
    await press("Move row down");
    expect(grid().startsWith(",,,/Name,,Role,")).toBe(true);
    await act(async () => editor.current!.editTable("header"));
    expect(table().header).toBe(false);
    await act(async () => editor.current!.undo());
    expect(table().header).toBe(true);
    await press("Remove block: Table");
    expect(last().blocks.map((block) => block.type)).toEqual(["paragraph", "paragraph"]);
  });

  test("a toggle hides what is under it, and Enter in an open one starts a child", async () => {
    await render(<Host start={{ version: 1, blocks: [{ id: "t", type: "toggle", text: "More" }, { id: "in", type: "paragraph", text: "inside", indent: 1 }, { id: "out", type: "paragraph", text: "after" }] }} />);
    await fireEvent.changeText(input("t"), "More\n");
    expect(last().blocks[1]).toMatchObject({ type: "paragraph", text: "", indent: 1 });
    await press("Collapse: More");
    expect(last().blocks[0]!.collapsed).toBe(true);
    expect(screen.queryByTestId("editor-block-in")).toBeNull();
    expect(screen.getByTestId("editor-block-out")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand: More", expanded: false })).toBeTruthy();
  });

  test("an image has a caption, a description and a width; an app's own block is drawn through renderBlock", async () => {
    const editor = createRef<EditorHandle>();
    const renderBlock = { poll: { label: "Poll", create: () => ({ data: { question: "Lunch?" } }), render: ({ block, update }: { block: { data?: Record<string, unknown> }; update: (fields: object) => void }) => <Text onPress={() => update({ data: { question: "Dinner?" } })}>{String(block.data?.question)}</Text> } };
    await render(<Host ref={editor} start={one()} renderBlock={renderBlock} onRequestImage={async () => ({ src: "https://x.dev/a.png", alt: "A", aspectRatio: 2 })} />);
    await fireEvent(input("a"), "focus");
    await press("Blocks");
    await act(async () => { fireEvent.press(screen.getByRole("button", { name: "Image" })); });
    expect(last().blocks[0]).toMatchObject({ type: "image", src: "https://x.dev/a.png", text: "A" });
    await fireEvent.changeText(screen.getByLabelText("Caption"), "A caption");
    await press("Image options");
    await fireEvent.press(screen.getByRole("radio", { name: "Small" }));
    await fireEvent.changeText(screen.getByLabelText("Description for screen readers"), "A chart");
    expect(last().blocks[0]).toMatchObject({ caption: "A caption", width: "small", text: "A chart" });

    await fireEvent(input(last().blocks[1]!.id), "focus");
    await press("Blocks");
    await act(async () => { fireEvent.press(screen.getByRole("button", { name: "Poll" })); });
    expect(last().blocks[1]).toMatchObject({ type: "embed", kind: "poll", data: { question: "Lunch?" } });
    await fireEvent.press(screen.getByText("Lunch?"));
    expect(last().blocks[1]!.data).toEqual({ question: "Dinner?" });
    await act(async () => editor.current!.insertBlocks([{ id: "z", type: "embed", text: "", kind: "missing" }]));
    expect(screen.getByText("This block cannot be shown here (missing)")).toBeTruthy();
  });

  test("block selection: choose with the grip, then move, duplicate, copy, turn into and delete", async () => {
    const copied = jest.fn();
    await render(<Host onCopyBlocks={copied} />);
    const grips = screen.getAllByLabelText("Reorder block");
    await fireEvent(grips[1]!, "accessibilityAction", { nativeEvent: { actionName: "activate" } });
    expect(screen.queryByLabelText("Reorder block")).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Select block: Hello world", checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole("checkbox", { name: "Select block: Ship" }));
    await press("Copy");
    expect(copied).toHaveBeenCalledWith(expect.objectContaining({ markdown: "Hello world\n\n- [ ] Ship", text: "Hello world\nShip" }));
    await press("Move up");
    expect(last().blocks.map((block) => block.id)).toEqual(["b", "c", "a"]);
    await press("Duplicate");
    expect(last().blocks.map((block) => block.text)).toEqual(["Hello world", "Ship", "Hello world", "Ship", "Title"]);
    await press("Blocks");
    await press("Quote");
    expect(last().blocks.slice(0, 2).map((block) => block.type)).toEqual(["quote", "quote"]);
    await press("Delete");
    expect(last().blocks.map((block) => block.text)).toEqual(["Hello world", "Ship", "Title"]);
    await press("Done");
    expect(screen.getAllByLabelText("Reorder block")).toHaveLength(3);
  });
});

describe("mentions, comments, find, limits", () => {
  const people = [{ id: "u1", label: "Ada Lovelace", description: "Engineering" }, { id: "u2", label: "Alan Turing" }];

  test("a trigger asks the app, a choice is stored as one mention, and Backspace into it removes all of it", async () => {
    const onSearch = jest.fn(async (query: string) => people.filter((person) => person.label.toLowerCase().includes(query)));
    await render(<Host start={one()} mentions={[{ trigger: "@", onSearch }]} />);
    await fireEvent(input("a"), "focus");
    await fireEvent.changeText(input("a"), "Hi @ad");
    await caret("a", 6);
    expect(onSearch).toHaveBeenLastCalledWith("ad");
    await fireEvent.press(await screen.findByRole("button", { name: /Ada Lovelace/ }));
    expect(last().blocks[0]).toEqual({ id: "a", type: "paragraph", text: "Hi @Ada Lovelace ", marks: [{ type: "mention", start: 3, end: 16, id: "u1", trigger: "@" }] });
    await fireEvent.changeText(input("a"), "Hi @Ada Lovelac ");
    expect(last().blocks[0]).toEqual({ id: "a", type: "paragraph", text: "Hi  " });
  });

  test("a note is saved on the selection and the app is told; resolved notes are not painted", async () => {
    const changed = jest.fn<void, [EditorCommentThread[]]>();
    const view = await render(<Host comments={[]} onCommentsChange={changed} />);
    await fireEvent(input("b"), "focus");
    await caret("b", 0, 5);
    await press("Add comment");
    await fireEvent.changeText(screen.getByLabelText("Comment"), "Too formal?");
    await press("Save comment");
    const thread = changed.mock.lastCall![0][0]!;
    expect(thread).toMatchObject({ quote: "Hello", body: "Too formal?", status: "open" });
    expect(last().blocks[1]!.marks).toEqual([{ type: "comment", start: 0, end: 5, id: thread.id }]);
    const painted = () => Boolean((screen.queryByText("Hello")?.props.style as { backgroundColor?: string } | undefined)?.backgroundColor);
    await view.rerender(<Host start={last()} comments={[thread]} onCommentsChange={changed} />);
    expect(painted()).toBe(true);
    await view.rerender(<Host start={last()} comments={[{ ...thread, status: "resolved" }]} onCommentsChange={changed} />);
    expect(painted()).toBe(false);
  });

  test("find counts matches, steps through them and replaces one or all", async () => {
    const editor = createRef<EditorHandle>();
    await render(<Host ref={editor} start={{ version: 1, blocks: [{ id: "a", type: "paragraph", text: "cat and Cat" }, { id: "b", type: "bullet", text: "concat" }] }} />);
    await act(async () => editor.current!.openFind());
    await fireEvent.changeText(screen.getByLabelText("Find"), "cat");
    expect(screen.getByText("1 of 3")).toBeTruthy();
    await press("Next match");
    expect(screen.getByText("2 of 3")).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Replace with"), "dog");
    await press("Replace");
    expect(last().blocks[0]!.text).toBe("cat and dog");
    await press("Match case");
    await press("Replace all");
    expect(last().blocks.map((block) => block.text)).toEqual(["dog and dog", "condog"]);
    expect(screen.getByText("No matches")).toBeTruthy();
    await act(async () => editor.current!.undo());
    expect(last().blocks[1]!.text).toBe("concat");
    await press("Close find");
    expect(screen.queryByLabelText("Find")).toBeNull();
  });

  test("maxLength refuses what does not fit and the status bar counts", async () => {
    await render(<Host start={one("12345678")} maxLength={10} statusBar />);
    expect(screen.getByText("1 words")).toBeTruthy();
    expect(screen.getByText("8 of 10 characters")).toBeTruthy();
    await fireEvent.changeText(input("a"), "12345678abcd");
    expect(last().blocks[0]!.text).toBe("12345678ab");
    seen.mockClear();
    await fireEvent.changeText(input("a"), "12345678abX");
    expect(seen).not.toHaveBeenCalled();
    await fireEvent.changeText(input("a"), "1234");
    expect(last().blocks[0]!.text).toBe("1234");
  });
});

describe("read only", () => {
  test("shows text with headings and pressable links, and no inputs or tools", async () => {
    const onLinkPress = jest.fn(), onCommentPress = jest.fn();
    await render(
      <Editor readOnly onLinkPress={onLinkPress} onCommentPress={onCommentPress} comments={[{ id: "t", quote: "See", body: "?", createdAt: "", status: "open" }]} accessibilityLabel="Notes" defaultValue={{ version: 1, blocks: [
        { id: "a", type: "h1", text: "Title" },
        { id: "b", type: "paragraph", text: "See the plan", marks: [{ type: "comment", start: 0, end: 3, id: "t" }, { type: "link", start: 8, end: 12, href: "https://virtari.dev" }] },
        { id: "c", type: "check", text: "Ship", checked: true },
        { id: "d", type: "table", text: "", table: { header: true, rows: [[{ id: "x", text: "Name" }], [{ id: "y", text: "Ada" }]] } },
        { id: "e", type: "toggle", text: "More", collapsed: true },
        { id: "f", type: "paragraph", text: "hidden", indent: 1 },
      ] }} />,
    );
    expect(screen.getByRole("header", { name: "Title" })).toBeTruthy();
    expect(screen.queryByTestId("editor-block-b")).toBeNull();
    expect(screen.queryByLabelText("Reorder block")).toBeNull();
    expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Ship", checked: true, disabled: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole("link", { name: "plan" }));
    expect(onLinkPress).toHaveBeenCalledWith("https://virtari.dev");
    await fireEvent.press(screen.getByRole("button", { name: "See" }));
    expect(onCommentPress).toHaveBeenCalledWith("t");
    expect(await screen.findByText("Ada")).toBeTruthy();
    expect(screen.queryByText("hidden")).toBeNull();
    await press("Expand: More");
    expect(screen.getByText("hidden")).toBeTruthy();
  });
});
