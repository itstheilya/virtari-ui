import {
  addMark, changeText, createBlock, createEditorValue, diffText, editorMetrics, fromMarkdown, hasMark, mergeBlocks, moveBlock, removeMark, segmentsOf,
  setBlockType, shortcutFor, splitBlock, toMarkdown, toggleMark, type EditorBlock, type EditorValue,
} from "../src";

const block = (fields: Partial<EditorBlock>): EditorBlock => ({ id: "x", type: "paragraph", text: "", ...fields });
const bare = (value: EditorValue) => value.blocks.map(({ id: _id, ...rest }) => rest);

test("diffText finds what was typed", () => {
  expect(diffText("hello", "help")).toEqual({ at: 3, removed: 2, inserted: "p" });
  expect(diffText("aa", "aaa")).toEqual({ at: 2, removed: 0, inserted: "a" });
  expect(diffText("abc", "abc")).toEqual({ at: 3, removed: 0, inserted: "" });
});

describe("marks follow the text", () => {
  const bold = block({ text: "one two three", marks: [{ type: "bold", start: 4, end: 7 }] });
  test("typing before shifts, after the end joins, at the start does not", () => {
    expect(changeText(bold, "a one two three").marks).toEqual([{ type: "bold", start: 6, end: 9 }]);
    expect(changeText(bold, "one twoX three").marks).toEqual([{ type: "bold", start: 4, end: 8 }]);
    expect(changeText(bold, "one Xtwo three").marks).toEqual([{ type: "bold", start: 5, end: 8 }]);
  });
  test("deleting through a mark shrinks it and deleting all of it removes it", () => {
    expect(changeText(bold, "one o three").marks).toEqual([{ type: "bold", start: 4, end: 5 }]);
    expect(changeText(bold, "one  three").marks).toBeUndefined();
  });
  test("a typing override turns a mark on or off for the new text only", () => {
    expect(changeText(block({ text: "ab" }), "abc", { italic: true }).marks).toEqual([{ type: "italic", start: 2, end: 3 }]);
    expect(changeText(bold, "one twoX three", { bold: false }).marks).toEqual([{ type: "bold", start: 4, end: 7 }]);
  });
  test("toggle, partial removal and coverage", () => {
    const on = toggleMark(block({ text: "abcdef" }), "bold", { start: 1, end: 5 });
    expect(hasMark(on, "bold", { start: 2, end: 4 })).toBe(true);
    expect(hasMark(on, "bold", { start: 0, end: 4 })).toBe(false);
    expect(removeMark(on, "bold", { start: 2, end: 3 }).marks).toEqual([{ type: "bold", start: 1, end: 2 }, { type: "bold", start: 3, end: 5 }]);
    expect(toggleMark(on, "bold", { start: 1, end: 5 }).marks).toBeUndefined();
    expect(addMark(addMark(on, { type: "link", start: 0, end: 3, href: "a" }), { type: "link", start: 2, end: 6, href: "b" }).marks).toEqual([
      { type: "link", start: 0, end: 2, href: "a" }, { type: "bold", start: 1, end: 5 }, { type: "link", start: 2, end: 6, href: "b" },
    ]);
  });
  test("code blocks never hold marks", () => {
    expect(addMark(block({ type: "code", text: "x = 1" }), { type: "bold", start: 0, end: 1 }).marks).toBeUndefined();
  });
});

describe("structure", () => {
  test("Enter splits text and marks, and a list continues", () => {
    const item = block({ type: "bullet", text: "milk and eggs", marks: [{ type: "bold", start: 2, end: 12 }] });
    const { blocks, focus } = splitBlock(item, 5);
    expect(blocks.map(({ id: _id, ...rest }) => rest)).toEqual([
      { type: "bullet", text: "milk ", marks: [{ type: "bold", start: 2, end: 5 }] },
      { type: "bullet", text: "and eggs", marks: [{ type: "bold", start: 0, end: 7 }] },
    ]);
    expect(blocks[0]!.id).toBe("x");
    expect(focus).toBe(blocks[1]!.id);
  });
  test("Enter after a heading starts a paragraph, and in an empty list item leaves the list", () => {
    expect(splitBlock(block({ type: "h1", text: "Title" }), 5).blocks[1]).toMatchObject({ type: "paragraph", text: "" });
    expect(splitBlock(block({ type: "check", text: "", checked: true }), 0).blocks).toEqual([{ id: "x", type: "paragraph", text: "" }]);
  });
  test("merge keeps both sets of marks", () => {
    const merged = mergeBlocks(block({ text: "ab", marks: [{ type: "bold", start: 0, end: 2 }] }), block({ id: "y", text: "cd", marks: [{ type: "bold", start: 0, end: 1 }, { type: "italic", start: 1, end: 2 }] }));
    expect(merged).toEqual({ id: "x", type: "paragraph", text: "abcd", marks: [{ type: "bold", start: 0, end: 3 }, { type: "italic", start: 3, end: 4 }] });
  });
  test("type changes, shortcuts and moving", () => {
    expect(setBlockType(block({ text: "a", marks: [{ type: "bold", start: 0, end: 1 }] }), "code")).toEqual({ id: "x", type: "code", text: "a" });
    expect(setBlockType(block({ text: "a" }), "check")).toEqual({ id: "x", type: "check", text: "a", checked: false });
    expect([shortcutFor("## "), shortcutFor("- "), shortcutFor("[] "), shortcutFor("1. "), shortcutFor("---"), shortcutFor("a ")]).toEqual(["h2", "bullet", "check", "number", "divider", null]);
    const value = createEditorValue([{ text: "a" }, { text: "b" }, { text: "c" }]);
    expect(moveBlock(value, 0, 2).blocks.map((item) => item.text)).toEqual(["b", "c", "a"]);
    expect(moveBlock(value, 1, 1)).toBe(value);
  });
  test("segments and metrics", () => {
    expect(segmentsOf(block({ text: "abcd", marks: [{ type: "bold", start: 0, end: 3 }, { type: "link", start: 2, end: 4, href: "u" }] }))).toEqual([
      { text: "ab", bold: true }, { text: "c", bold: true, href: "u" }, { text: "d", href: "u" },
    ]);
    expect(editorMetrics(createEditorValue([{ text: "two words" }, { type: "divider" }, { text: "más" }]))).toMatchObject({ characterCount: 12, wordCount: 3, isEmpty: false });
    expect(editorMetrics(createEditorValue()).isEmpty).toBe(true);
  });
});

describe("Markdown", () => {
  const value: EditorValue = {
    version: 1,
    blocks: [
      createBlock("h1", { text: "Release *notes*" }),
      createBlock("paragraph", { text: "Bold, bold italic and plain with a link and code.", marks: [
        { type: "bold", start: 0, end: 17 }, { type: "italic", start: 6, end: 17 }, { type: "link", start: 35, end: 39, href: "https://virtari.dev/a b" }, { type: "code", start: 44, end: 48 },
      ] }),
      createBlock("bullet", { text: "first", marks: [{ type: "strike", start: 0, end: 5 }] }),
      createBlock("bullet", { text: "second" }),
      createBlock("number", { text: "one" }),
      createBlock("number", { text: "two" }),
      createBlock("check", { text: "done", checked: true }),
      createBlock("check", { text: "todo", checked: false }),
      createBlock("quote", { text: "Line one\nline two" }),
      createBlock("code", { text: "const a = 1;\n\nlog(a);", language: "ts" }),
      createBlock("divider"),
      createBlock("image", { text: "A chart", src: "https://virtari.dev/chart.png" }),
    ],
  };
  test("writes what a reader expects", () => {
    expect(toMarkdown(value)).toBe([
      "# Release \\*notes\\*", "",
      "**Bold, _bold italic_** and plain with a [link](https://virtari.dev/a%20b) and `code`.", "",
      "- ~~first~~", "- second", "1. one", "2. two", "- [x] done", "- [ ] todo", "",
      "> Line one", "> line two", "",
      "```ts", "const a = 1;", "", "log(a);", "```", "",
      "---", "",
      "![A chart](https://virtari.dev/chart.png)",
    ].join("\n"));
  });
  test("reads its own output back to the same document", () => {
    expect(bare(fromMarkdown(toMarkdown(value)))).toEqual(bare(value));
  });
  test("reads common Markdown it does not write", () => {
    expect(bare(fromMarkdown("#### Deep\nplain *em* __strong__\nwrapped line\n\n* star\n\n***\n"))).toEqual([
      { type: "h4", text: "Deep" },
      { type: "paragraph", text: "plain em strong wrapped line", marks: [{ type: "italic", start: 6, end: 8 }, { type: "bold", start: 9, end: 15 }] },
      { type: "bullet", text: "star" },
      { type: "divider", text: "" },
    ]);
    expect(bare(fromMarkdown("snake_case_name stays"))).toEqual([{ type: "paragraph", text: "snake_case_name stays" }]);
    expect(bare(fromMarkdown(""))).toEqual([{ type: "paragraph", text: "" }]);
  });
});
