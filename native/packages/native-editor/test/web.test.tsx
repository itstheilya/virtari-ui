/* What a web document holds that the first release did not: it must be drawn, edited without loss, moved and removed. */
import { useState } from "react";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import {
  Editor, createTable, editTable, getUnit, isUnknownBlock, itemKey, nextCell, ordinalsOf, scriptForm, tableActionBlocked, tableLayout, toPlainText,
  type EditorBlock, type EditorTable, type EditorTableCell, type EditorValue,
} from "../src";
import { fileSize } from "../src/Editor.tokens";
import { withUnitText } from "@virtari-packages/native-editor-document";

const c = (id: string, text = "", more: Partial<EditorTableCell> = {}): EditorTableCell => ({ id, text, ...more });
/** 3 by 3: `a1` covers two columns, `b1` two rows. */
const merged = (): EditorTable => ({
  header: true,
  widths: [100, 80, 60],
  rows: [[c("a1", "A", { colSpan: 2 }), c("a2"), c("a3", "C")], [c("b1", "B", { rowSpan: 2, background: "blue" }), c("b2", "x"), c("b3", "y")], [c("c1"), c("c2", "z"), c("c3", "w")]],
});
/** Every row as long as the first, and every merged cell inside the table with nothing written under it. */
function sound(table: EditorTable) {
  const width = table.rows[0]!.length;
  expect(table.rows.every((row) => row.length === width)).toBe(true);
  if (table.widths) expect(table.widths).toHaveLength(width);
  const places = tableLayout(table);
  table.rows.forEach((row, r) => row.forEach((cell, col) => {
    const place = places[r]![col]!;
    expect(place.row + place.rowSpan).toBeLessThanOrEqual(table.rows.length);
    expect(place.column + place.colSpan).toBeLessThanOrEqual(width);
    if (place.row === r && place.column === col) expect([cell.rowSpan ?? 1, cell.colSpan ?? 1]).toEqual([place.rowSpan, place.colSpan]);
    else expect([cell.text, cell.rowSpan, cell.colSpan]).toEqual(["", undefined, undefined]);
  }));
  expect(new Set(table.rows.flat().map((cell) => cell.id)).size).toBe(table.rows.length * width);
}
/** The letters of a table, whatever cell they are in: a merge moves words, it does not drop them. */
const words = (table: EditorTable) => [...table.rows.flat().map((cell) => cell.text).join("").replace(/ /g, "")].sort().join("");

describe("merged cells", () => {
  test("every change from every cell leaves a sound table, and only removing takes words away", () => {
    const actions = ["rowAbove", "rowBelow", "columnBefore", "columnAfter", "removeRow", "removeColumn", "rowUp", "rowDown", "columnBack", "columnForward", "header", "mergeRight", "mergeDown", "split"] as const;
    for (const first of actions) for (const second of actions) for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) {
      const once = editTable(merged(), first, row, column);
      sound(once);
      const twice = editTable(once, second, Math.min(row, once.rows.length - 1), Math.min(column, once.rows[0]!.length - 1));
      sound(twice);
      if (!first.startsWith("remove")) expect(words(once)).toBe(words(merged()));
    }
  });
  test("a row put inside a merged cell makes it taller, and one taken out makes it shorter", () => {
    const grown = editTable(merged(), "rowBelow", 1, 1);
    expect(grown.rows).toHaveLength(4);
    expect(grown.rows[1]![0]).toMatchObject({ id: "b1", rowSpan: 3, background: "blue" });
    const back = editTable(grown, "removeRow", 2, 1);
    expect(back.rows[1]![0]).toMatchObject({ id: "b1", rowSpan: 2 });
    expect(editTable(merged(), "columnAfter", 0, 0).rows[0]![0]).toMatchObject({ colSpan: 2 });
    expect(editTable(merged(), "columnBefore", 0, 1).rows[0]![0]).toMatchObject({ colSpan: 3 });
    expect(editTable(merged(), "columnBefore", 0, 1).widths).toHaveLength(4);
  });
  test("removing the row or column a merged cell starts in hands its words and color to what is left of it", () => {
    const rows = editTable(merged(), "removeRow", 1, 0).rows;
    expect(rows).toHaveLength(2);
    expect(rows[1]![0]).toMatchObject({ text: "B", background: "blue" });
    expect(rows[1]![0]!.rowSpan).toBeUndefined();
    const columns = editTable(merged(), "removeColumn", 0, 0);
    expect(columns.rows[0]![0]).toMatchObject({ text: "A" });
    expect(columns.rows[0]![0]!.colSpan).toBeUndefined();
    expect(columns.widths).toEqual([80, 60]);
  });
  test("a row or column moves only where no merged cell would be cut", () => {
    expect(tableActionBlocked(merged(), "rowDown", 1, 1)).toBe(true);
    expect(editTable(merged(), "rowDown", 1, 1)).toEqual(merged());
    expect(tableActionBlocked(merged(), "columnForward", 1, 0)).toBe(true);
    expect(tableActionBlocked(merged(), "columnForward", 1, 1)).toBe(true);
    // With the tall cell split, only the wide one is left: rows may pass each other, columns under it may not.
    const wide = editTable(merged(), "split", 1, 0);
    expect(editTable(wide, "rowDown", 0, 0).rows[1]![0]).toMatchObject({ id: "a1", colSpan: 2 });
    expect(tableActionBlocked(wide, "columnBack", 1, 1)).toBe(true);
    const plain = editTable(wide, "split", 0, 0);
    expect(editTable(plain, "columnForward", 1, 1).widths).toEqual([100, 60, 80]);
    expect(tableActionBlocked(createTable(), "rowDown", 0, 0)).toBe(false);
  });
  test("merging joins the words, and splitting gives the cells back", () => {
    const table = editTable(merged(), "mergeRight", 1, 1);
    expect(table.rows[1]![1]).toMatchObject({ text: "x y", colSpan: 2 });
    expect(table.rows[1]![2]!.text).toBe("");
    expect(editTable(table, "split", 1, 1).rows[1]![1]!.colSpan).toBeUndefined();
    // Cells of different heights do not make a rectangle.
    expect(tableActionBlocked(merged(), "mergeRight", 1, 0)).toBe(true);
    expect(editTable(merged(), "mergeDown", 1, 1).rows[1]![1]).toMatchObject({ text: "x z", rowSpan: 2 });
  });
  test("Next passes over covered cells, and typing in a cell keeps its span and color", () => {
    expect(nextCell(merged(), 0, 0)!.id).toBe("a3");
    expect(nextCell(merged(), 1, 2)!.id).toBe("c2");
    expect(nextCell(merged(), 2, 1, -1)!.id).toBe("b3");
    const value: EditorValue = { version: 1, blocks: [{ id: "t", type: "table", text: "", table: merged() }] };
    const next = withUnitText(getUnit(value, "t/b1")!, { text: "Bee" });
    expect(next.table!.rows[1]![0]).toEqual({ id: "b1", text: "Bee", rowSpan: 2, background: "blue" });
  });
});

test("a numbered list starts where its first item says, and only there", () => {
  const blocks = [{ id: "1", type: "number", text: "", startAt: 4 }, { id: "2", type: "number", text: "", startAt: 9 }, { id: "p", type: "paragraph", text: "" }, { id: "3", type: "number", text: "" }, { id: "4", type: "number", text: "", startAt: 0 }] as EditorBlock[];
  expect(ordinalsOf(blocks)).toEqual([4, 5, 0, 1, 2]);
  expect(ordinalsOf([{ id: "1", type: "number", text: "", startAt: Number.NaN }])).toEqual([1]);
});

test("raised and lowered forms exist only when every character has one", () => {
  expect([scriptForm("2", "sub"), scriptForm("-1", "sup"), scriptForm("xyz", "sub"), scriptForm("th", "sup"), scriptForm("", "sup")]).toEqual(["₂", "⁻¹", null, "ᵗʰ", null]);
});

test("a file size is short and honest", () => {
  expect([fileSize(0), fileSize(900), fileSize(1536), fileSize(1482394), fileSize(undefined), fileSize(-1)]).toEqual(["0 B", "900 B", "1.5 KB", "1.4 MB", "", ""]);
});

const DOC = (): EditorValue => ({
  version: 1,
  blocks: [
    { id: "h", type: "h2", text: "Intro" },
    { id: "toc", type: "toc", text: "" },
    { id: "p", type: "paragraph", text: "H2O x2 big", marks: [{ type: "sub", start: 1, end: 2 }, { type: "sup", start: 5, end: 6 }, { type: "size", start: 7, end: 10, value: "24px" }] },
    { id: "v", type: "video", text: "Tour", src: "https://a.example/v.mp4", poster: "javascript:alert(1)", source: { format: "lexical", data: { loop: true } } },
    { id: "bad", type: "video", text: "", src: "javascript:alert(1)" },
    { id: "f", type: "file", text: "plan.pdf", src: "https://a.example/plan.pdf", bytes: 2048 },
    { id: "w", type: "embed", kind: "iframe", text: "", src: "https://a.example/page" },
    { id: "m", type: "math", text: "x^2" },
    { id: "tabs", type: "tabs", text: "", items: [{ id: "i1", title: { text: "One" }, body: { text: "First", marks: [{ type: "bold", start: 0, end: 5 }] }, source: { format: "yoopta", data: 1 } }, { id: "i2", title: { text: "Two" }, body: { text: "Second" } }] },
    { id: "steps", type: "steps", text: "", items: [{ id: "s1", title: { text: "Do" }, body: { text: "this" } }] },
    { id: "car", type: "carousel", text: "", items: [{ id: "c1", title: { text: "Slide" }, image: { src: "https://a.example/a.png", alt: "A" } }] },
    { id: "q1", type: "toggle", text: "Q1", group: "g" },
    { id: "a1", type: "paragraph", text: "A1", indent: 1 },
    { id: "q2", type: "toggle", text: "Q2", group: "g", collapsed: true },
    { id: "a2", type: "paragraph", text: "A2", indent: 1 },
    { id: "end", type: "paragraph", text: "end" },
  ],
});

let last: EditorValue | undefined;
function Host({ readOnly = false, onLinkPress }: { readOnly?: boolean; onLinkPress?: (href: string) => void }) {
  const [value, setValue] = useState(DOC);
  return <Editor value={value} onValueChange={(next) => { last = next; setValue(next); }} readOnly={readOnly} onLinkPress={onLinkPress} />;
}

test("none of the new blocks is an unknown one, and their words count", () => {
  expect(DOC().blocks.filter(isUnknownBlock)).toEqual([]);
  expect(isUnknownBlock({ type: "hologram" } as never)).toBe(true);
  expect(toPlainText(DOC())).toContain("One\nFirst\nTwo\nSecond\nDo\nthis\nSlide");
});

test("a read-only document shows every block, opens only safe addresses, and uses the raised and lowered characters", async () => {
  const opened: string[] = [];
  await render(<Host readOnly onLinkPress={(href) => opened.push(href)} />);
  expect(await screen.findByText("plan.pdf")).toBeTruthy();
  expect(screen.getByText("2.0 KB")).toBeTruthy();
  expect(screen.getByText("a.example")).toBeTruthy();
  expect(screen.getByText("x^2")).toBeTruthy();
  expect(screen.getByText("₂")).toBeTruthy();
  expect(screen.getByText("²")).toBeTruthy();
  expect(screen.queryByText("This block cannot be shown here", { exact: false })).toBeNull();
  // The table of contents lists the heading; tabs show the first panel and change on a press.
  expect(screen.getByRole("link", { name: "Intro" })).toBeTruthy();
  expect(screen.getByText("First")).toBeTruthy();
  expect(screen.queryByText("Second")).toBeNull();
  await fireEvent.press(screen.getByRole("tab", { name: "Two" }));
  expect(screen.getByText("Second")).toBeTruthy();
  expect(screen.getByText("this")).toBeTruthy();
  expect(screen.getByText("Slide")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Play video: Tour" }));
  await fireEvent.press(screen.getByRole("link", { name: "Open file, plan.pdf, 2.0 KB" }));
  expect(opened).toEqual(["https://a.example/v.mp4", "https://a.example/plan.pdf"]);
  // An address that could run code has no button to press.
  expect(screen.getByRole("button", { name: "Play video" }).props.accessibilityState?.disabled ?? screen.getByRole("button", { name: "Play video" }).props.disabled).toBeTruthy();
});

test("titles and bodies of items are edited as text, and what the editor does not know about them stays", async () => {
  last = undefined;
  await render(<Host />);
  const body = await screen.findByTestId(`editor-block-${itemKey("tabs", "i1", "body")}`);
  await fireEvent.changeText(body, "First!");
  const item = last!.blocks.find((block) => block.id === "tabs")!.items![0]!;
  expect(item).toEqual({ id: "i1", title: { text: "One" }, body: { text: "First!", marks: [{ type: "bold", start: 0, end: 6 }] }, source: { format: "yoopta", data: 1 } });
  await fireEvent.changeText(screen.getByTestId(`editor-block-${itemKey("steps", "s1", "title")}`), "Do\nit");
  expect(last!.blocks.find((block) => block.id === "steps")!.items![0]!.title).toEqual({ text: "Do it" });
  // Typing beside them leaves every other block the same object.
  const before = last!;
  await fireEvent.changeText(screen.getByTestId("editor-block-end"), "end.");
  for (const id of ["v", "f", "w", "m", "tabs", "car", "toc"]) expect(last!.blocks.find((block) => block.id === id)).toBe(before.blocks.find((block) => block.id === id));
  expect(last!.blocks.find((block) => block.id === "v")!.source).toEqual({ format: "lexical", data: { loop: true } });
  // Every one of them can be removed.
  await fireEvent.press(screen.getAllByRole("button", { name: "Remove block: Video" })[0]!);
  await fireEvent.press(screen.getByRole("button", { name: "Remove block: Tabs" }));
  expect(last!.blocks.map((block) => block.id)).not.toEqual(expect.arrayContaining(["v", "tabs"]));
  expect(last!.blocks.map((block) => block.id)).toEqual(expect.arrayContaining(["bad", "f", "w", "m", "steps", "car"]));
});

test("an app draws a built-in block itself through renderBlock, and it is not offered as an embed", async () => {
  const value: EditorValue = { version: 1, blocks: [{ id: "v", type: "video", text: "", src: "https://a.example/v.mp4" }, { id: "m", type: "math", text: "x^2" }] };
  const { Text } = jest.requireActual("react-native");
  await render(<Editor readOnly defaultValue={value} renderBlock={{ video: { label: "Player", render: ({ block }) => <Text>{`player ${block.src}`}</Text> }, math: { render: ({ block }) => <Text>{`typeset ${block.text}`}</Text> } }} />);
  expect(screen.getByText("player https://a.example/v.mp4")).toBeTruthy();
  expect(screen.getByText("typeset x^2")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Play video" })).toBeNull();
});

describe("making them in the bar", () => {
  const start = (): EditorValue => ({ version: 1, blocks: [{ id: "a", type: "paragraph", text: "x2 and more" }] });
  function Bar() {
    const [value, setValue] = useState(start);
    return <Editor toolbarPlacement="keyboard" value={value} onValueChange={(next) => { last = next; setValue(next); }} />;
  }
  const field = () => screen.getByTestId("editor-block-a");
  const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));

  test("raised and lowered text share one button, and text is one or the other", async () => {
    await render(<Bar />);
    await fireEvent(field(), "focus");
    await fireEvent(field(), "selectionChange", { nativeEvent: { selection: { start: 1, end: 2 } } });
    expect(screen.queryByRole("button", { name: "Superscript" })).toBeNull();
    await press("Subscript and superscript");
    await fireEvent.press(screen.getByLabelText("Superscript"));
    expect(last!.blocks[0]!.marks).toEqual([{ type: "sup", start: 1, end: 2 }]);
    await press("Subscript and superscript");
    await fireEvent.press(screen.getByLabelText("Subscript"));
    expect(last!.blocks[0]!.marks).toEqual([{ type: "sub", start: 1, end: 2 }]);
    // The text of the document is what was typed, whatever is drawn.
    expect(last!.blocks[0]!.text).toBe("x2 and more");
  });

  test("a table of contents and a video by its address are in the block list; a file is not", async () => {
    await render(<Bar />);
    await fireEvent(field(), "focus");
    await press("Blocks");
    expect(screen.queryByText("File")).toBeNull();
    await fireEvent.press(screen.getByText("Table of contents"));
    expect(last!.blocks.map((block) => block.type)).toEqual(["paragraph", "toc", "paragraph"]);
    await press("Blocks");
    await fireEvent.press(screen.getByText("Video"));
    await fireEvent.changeText(screen.getByLabelText("Video address"), "example.com/v.mp4");
    await press("Apply link");
    expect(last!.blocks.find((block) => block.type === "video")).toMatchObject({ src: "https://example.com/v.mp4" });
  });
});
