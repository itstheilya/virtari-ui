/* Documents written by a later release: what this one does not know must come through whole. */
import { useState } from "react";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Editor, addMark, fromHTML, fromMarkdown, isTextBlock, isUnknownBlock, normalizeMarks, toHTML, toMarkdown, toPlainText, type EditorBlock, type EditorMark, type EditorValue } from "../src";

// A type no release knows yet. It was "video" until the editor learned to draw one.
const video = { id: "v", type: "hologram", text: "A <clip> -->", src: "https://a.b/v.mp4", align: "center", source: { format: "web", data: { loop: true } } } as unknown as EditorBlock;
const later = { type: "size", start: 0, end: 3, value: "24px" } as unknown as EditorMark;
const doc = (): EditorValue => ({ version: 1, blocks: [{ id: "a", type: "paragraph", text: "hey", marks: [later] }, video, { id: "z", type: "paragraph", text: "end" }] });
const input = (id: string) => screen.getByTestId(`editor-block-${id}`);

let last: EditorValue;
function Host() {
  const [value, setValue] = useState(doc);
  return <Editor value={value} onValueChange={(next) => { last = next; setValue(next); }} />;
}

test("an unknown block is shown as a note, has no input, and is saved untouched after an edit beside it", async () => {
  await render(<Host />);
  expect(screen.getByText("This block cannot be shown here (hologram)")).toBeTruthy();
  expect(screen.queryByTestId("editor-block-v")).toBeNull();
  await fireEvent.changeText(input("z"), "end of it");
  expect(last.blocks[1]).toBe(video);
  await fireEvent.changeText(input("a"), "hey you");
  expect(last.blocks[0]!.marks).toEqual([expect.objectContaining({ type: "size", value: "24px" })]);
});

test("it takes no marks, and is no text of the document", () => {
  expect([isTextBlock(video), isUnknownBlock(video), isUnknownBlock({ type: "embed" })]).toEqual([false, true, false]);
  expect(addMark(video, { type: "bold", start: 0, end: 2 })).toBe(video);
  expect(toPlainText(doc())).toBe("hey\nend");
});

test.each([["HTML", toHTML, fromHTML], ["Markdown", toMarkdown, fromMarkdown]] as const)("it goes through %s and back whole", (_name, write, read) => {
  const [, back] = read(write(doc())).blocks;
  expect({ ...back, id: "v" }).toEqual(video);
});

test("only an unknown type is read that way: a known one has its own tags, where its addresses are checked", () => {
  const known = JSON.stringify({ type: "paragraph", text: "x", marks: [{ type: "link", start: 0, end: 1, href: "javascript:alert(1)" }] }).replace(/"/g, "&quot;");
  expect(toPlainText(fromHTML(`<div data-block="${known}"></div><div data-block="{"></div><p>ok</p>`))).toBe("ok");
});

test("two marks that touch join only when every field agrees, known or not", () => {
  const size = (start: number, end: number, value: string) => ({ type: "size", start, end, value }) as unknown as EditorMark;
  expect(normalizeMarks([size(0, 2, "24px"), size(2, 4, "24px")])).toHaveLength(1);
  expect(normalizeMarks([size(0, 2, "24px"), size(2, 4, "12px")])).toHaveLength(2);
});
