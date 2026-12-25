import {
  addMark, changeText, childrenEnd, clearMarks, createBlock, createTable, deleteWholeMentions, diffText, duplicateBlocks, editTable, editorMetrics, getUnit,
  hiddenBlocks, indentBlock, moveBlockNear, moveBlocks, nextCell, ordinalLabel, ordinalsOf, removeBlocks, segmentsOf, setBlockType, shortcutFor, splitBlock,
  toPlainText, type EditorBlock, type EditorTable, type EditorValue,
} from "../src";
import { createHistory, recordHistory, travelHistory } from "../src/history";
import { withUnitText } from "../src/model";

const block = (fields: Partial<EditorBlock>): EditorBlock => ({ id: "x", type: "paragraph", text: "", ...fields });
const doc = (...blocks: Array<Partial<EditorBlock>>): EditorValue => ({ version: 1, blocks: blocks.map((fields, i) => block({ id: String.fromCharCode(97 + i), ...fields })) });
const ids = (value: EditorValue) => value.blocks.map((item) => item.id).join("");

describe("marks added in this version", () => {
  test("a color replaces the color under it, a comment may overlap another", () => {
    const blue = addMark(block({ text: "abcdef" }), { type: "color", start: 0, end: 4, color: "blue" });
    expect(addMark(blue, { type: "color", start: 2, end: 6, color: "#ff8800" }).marks).toEqual([{ type: "color", start: 0, end: 2, color: "blue" }, { type: "color", start: 2, end: 6, color: "#ff8800" }]);
    const noted = addMark(addMark(block({ text: "abcdef" }), { type: "comment", start: 0, end: 4, id: "t1" }), { type: "comment", start: 2, end: 6, id: "t2" });
    expect(noted.marks).toHaveLength(2);
    expect(segmentsOf(addMark(blue, { type: "highlight", start: 1, end: 2, color: "yellow" }))).toEqual([{ text: "a", color: "blue" }, { text: "b", color: "blue", highlight: "yellow" }, { text: "cd", color: "blue" }, { text: "ef" }]);
  });
  test("armed colors and underline apply to what is typed", () => {
    expect(changeText(block({ text: "ab" }), "abc", { underline: true, color: "red", highlight: null }).marks).toEqual([{ type: "color", start: 2, end: 3, color: "red" }, { type: "underline", start: 2, end: 3 }]);
  });
  test("clearMarks removes formatting and keeps comments", () => {
    const marked = block({ text: "abcd", marks: [{ type: "bold", start: 0, end: 4 }, { type: "comment", start: 1, end: 3, id: "t" }, { type: "highlight", start: 0, end: 2, color: "green" }] });
    expect(clearMarks(marked).marks).toEqual([{ type: "comment", start: 1, end: 3, id: "t" }]);
  });
  test("a mention is deleted whole, breaks when typed into, and does not grow at its end", () => {
    const hi = block({ text: "Hi @Ada Lovelace!", marks: [{ type: "mention", start: 3, end: 16, id: "u1", trigger: "@" }] });
    expect(deleteWholeMentions(hi, "Hi @Ada Lovelac!")).toEqual({ text: "Hi !", caret: 3 });
    expect(deleteWholeMentions(hi, "Hi @Ada Lovelace")).toBeNull();
    expect(changeText(hi, "Hi @Ada XLovelace!").marks).toBeUndefined();
    expect(changeText(hi, "Hi @Ada Lovelace?!").marks).toEqual([{ type: "mention", start: 3, end: 16, id: "u1", trigger: "@" }]);
    const two = block({ text: "@a@b", marks: [{ type: "mention", start: 0, end: 2, id: "1" }, { type: "mention", start: 2, end: 4, id: "2" }] });
    expect(two.marks).toHaveLength(2);
    expect(addMark(two, { type: "bold", start: 0, end: 4 }).marks).toHaveLength(3);
  });
  test("the caret settles which of two equal characters was typed", () => {
    expect(diffText("aaa", "aaaa")).toEqual({ at: 3, removed: 0, inserted: "a" });
    expect(diffText("aaa", "aaaa", 1)).toEqual({ at: 0, removed: 0, inserted: "a" });
    expect(diffText("aaa", "aa", 1)).toEqual({ at: 1, removed: 1, inserted: "" });
    const bold = block({ text: "aaa", marks: [{ type: "bold", start: 1, end: 3 }] });
    expect(changeText(bold, "aaaa", undefined, 1).marks).toEqual([{ type: "bold", start: 2, end: 4 }]);
  });
});

describe("nesting", () => {
  const list = doc({ type: "number", text: "1" }, { type: "number", text: "a", indent: 1 }, { type: "number", text: "b", indent: 1 }, { type: "bullet", text: "x", indent: 2 }, { type: "number", text: "2" }, { text: "p" }, { type: "number", text: "again" });
  test("numbers count per level and start again after other blocks", () => {
    expect(ordinalsOf(list.blocks)).toEqual([1, 1, 2, 0, 2, 0, 1]);
    expect([ordinalLabel(3, 0), ordinalLabel(3, 1), ordinalLabel(4, 2), ordinalLabel(27, 1), ordinalLabel(2, 3)]).toEqual(["3.", "c.", "iv.", "aa.", "2."]);
  });
  test("indent goes one level past the block above, takes children along, and stops at 5", () => {
    expect(indentBlock(list, "a", 1)).toBe(list);
    const deeper = indentBlock(list, "e", 1);
    expect(deeper.blocks[4]!.indent).toBe(1);
    expect(indentBlock(deeper, "e", 1).blocks[4]!.indent).toBe(2);
    const out = indentBlock(list, "b", -1);
    expect(out.blocks.map((item) => item.indent ?? 0)).toEqual([0, 0, 1, 2, 0, 0, 0]);
    expect("indent" in out.blocks[1]!).toBe(false);
    let deep = doc({ text: "a" }, { text: "b" });
    for (let i = 0; i < 8; i++) deep = indentBlock({ ...deep, blocks: [{ ...deep.blocks[0]!, indent: 5 }, deep.blocks[1]!] }, "b", 1);
    expect(deep.blocks[1]!.indent).toBe(5);
  });
  test("a collapsed toggle hides and carries what is under it", () => {
    const value = doc({ type: "toggle", text: "T", collapsed: true }, { text: "in", indent: 1 }, { type: "bullet", text: "deep", indent: 2 }, { text: "out" }, { text: "last" });
    expect(childrenEnd(value.blocks, 0)).toBe(3);
    expect([...hiddenBlocks(value.blocks)]).toEqual(["b", "c"]);
    expect(hiddenBlocks(doc({ type: "toggle", text: "T" }, { text: "in", indent: 1 }).blocks).size).toBe(0);
    expect(ids(moveBlockNear(value, "a", "e", "after"))).toBe("deabc");
    expect(ids(moveBlockNear(value, "e", "a", "after"))).toBe("abced");
    expect(ids(moveBlockNear(value, "e", "a", "before"))).toBe("eabcd");
    expect(moveBlockNear(value, "a", "b", "after")).toBe(value);
  });
  test("Enter: an empty nested item steps out, a toggle opens a child, a heading is followed by text, the start pushes down", () => {
    expect(splitBlock(block({ type: "bullet", indent: 2 }), 0).blocks).toEqual([{ id: "x", type: "bullet", text: "", indent: 1 }]);
    expect(splitBlock(block({ type: "bullet" }), 0).blocks).toEqual([{ id: "x", type: "paragraph", text: "" }]);
    expect(splitBlock(block({ type: "toggle", text: "T" }), 1).blocks[1]).toMatchObject({ type: "paragraph", indent: 1 });
    expect(splitBlock(block({ type: "toggle", text: "T", collapsed: true }), 1).blocks[1]).not.toHaveProperty("indent");
    expect(splitBlock(block({ type: "callout", text: "note", tone: "warning" }), 4).blocks[1]).toMatchObject({ type: "paragraph", text: "" });
    const pushed = splitBlock(block({ type: "number", text: "one", indent: 1 }), 0);
    expect(pushed.blocks.map((item) => [item.type, item.text, item.indent])).toEqual([["number", "", 1], ["number", "one", 1]]);
    expect(pushed.focus).toBe("x");
    expect(splitBlock(block({ type: "h2", text: "Hi", align: "center" }), 2).blocks[1]).toMatchObject({ type: "paragraph", align: "center" });
  });
  test("type changes keep indent and alignment, and shortcuts know the new blocks", () => {
    expect(setBlockType(block({ text: "a", indent: 2, align: "end" }), "h5")).toEqual({ id: "x", type: "h5", text: "a", indent: 2, align: "end" });
    expect(setBlockType(block({ text: "a", align: "end" }), "code")).toEqual({ id: "x", type: "code", text: "a" });
    expect(setBlockType(block({ text: "a" }), "callout")).toMatchObject({ tone: "info" });
    expect([shortcutFor("#### "), shortcutFor("###### "), shortcutFor(">> "), shortcutFor("[x] ")]).toEqual(["h4", "h6", "toggle", "check"]);
  });
});

describe("many blocks", () => {
  const value = doc({ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" });
  test("move, duplicate and remove", () => {
    expect(ids(moveBlocks(value, ["b", "c"], 1))).toBe("adbc");
    expect(ids(moveBlocks(value, ["b", "c"], -1))).toBe("bcad");
    expect(moveBlocks(value, ["a"], -1)).toBe(value);
    const copied = duplicateBlocks(value, ["a", "b", "d"]);
    expect(copied.blocks.map((item) => item.text).join("")).toBe("ababcdd");
    expect(new Set(copied.blocks.map((item) => item.id)).size).toBe(7);
    expect(ids(removeBlocks(value, ["a", "c"]))).toBe("bd");
    expect(removeBlocks(value, ["a", "b", "c", "d"]).blocks).toMatchObject([{ type: "paragraph", text: "" }]);
  });
  test("a duplicated table gets cells of its own", () => {
    const table = createBlock("table", { table: createTable(1, 2) });
    const copy = duplicateBlocks({ version: 1, blocks: [table] }, [table.id]).blocks[1]!;
    expect(copy.table!.rows[0]![0]!.id).not.toBe(table.table!.rows[0]![0]!.id);
  });
});

describe("tables", () => {
  const table: EditorTable = { header: true, rows: [[{ id: "a", text: "A" }, { id: "b", text: "B" }], [{ id: "c", text: "1" }, { id: "d", text: "2" }]] };
  const grid = (t: EditorTable) => t.rows.map((row) => row.map((cell) => cell.text).join(",")).join("/");
  test("rows and columns are added, removed and moved", () => {
    expect(grid(editTable(table, "rowBelow", 0, 0))).toBe("A,B/,/1,2");
    expect(grid(editTable(table, "rowAbove", 0, 0))).toBe(",/A,B/1,2");
    expect(grid(editTable(table, "columnAfter", 0, 0))).toBe("A,,B/1,,2");
    expect(grid(editTable(table, "columnBefore", 0, 0))).toBe(",A,B/,1,2");
    expect(grid(editTable(table, "removeRow", 1, 0))).toBe("A,B");
    expect(grid(editTable(table, "removeColumn", 0, 0))).toBe("B/2");
    expect(grid(editTable(table, "rowDown", 0, 0))).toBe("1,2/A,B");
    expect(grid(editTable(table, "columnForward", 0, 0))).toBe("B,A/2,1");
    expect(editTable(table, "header", 0, 0).header).toBe(false);
  });
  test("a table keeps one row and one column, and impossible moves change nothing", () => {
    const one = { rows: [[{ id: "a", text: "A" }]] };
    expect(editTable(one, "removeRow", 0, 0)).toBe(one);
    expect(editTable(one, "removeColumn", 0, 0)).toBe(one);
    expect(editTable(table, "rowUp", 0, 0)).toBe(table);
    expect(editTable(table, "columnBack", 0, 0)).toBe(table);
    expect(editTable(table, "columnForward", 0, 1)).toBe(table);
  });
  test("Next goes cell by cell, row by row", () => {
    expect(nextCell(table, 0, 0)?.id).toBe("b");
    expect(nextCell(table, 0, 1)?.id).toBe("c");
    expect(nextCell(table, 1, 1)).toBeNull();
    expect(nextCell(table, 1, 0, -1)?.id).toBe("b");
    expect(nextCell(table, 0, 0, -1)).toBeNull();
  });
  test("a cell is a unit like a block, and a block id that holds a slash is still a block", () => {
    const value: EditorValue = { version: 1, blocks: [block({ id: "t", type: "table", table }), block({ id: "a/b", text: "odd" })] };
    const unit = getUnit(value, "t/d")!;
    expect(unit.cell).toEqual({ row: 1, column: 1 });
    expect(withUnitText(unit, { text: "two", marks: [{ type: "bold", start: 0, end: 3 }] }).table!.rows[1]![1]).toEqual({ id: "d", text: "two", marks: [{ type: "bold", start: 0, end: 3 }] });
    expect(getUnit(value, "a/b")!.block.text).toBe("odd");
    expect(getUnit(value, "t/zz")).toBeNull();
    expect(toPlainText(value)).toBe("A\tB\n1\t2\nodd");
    expect(editorMetrics(value)).toMatchObject({ characterCount: 7, wordCount: 5, isEmpty: false });
  });
});

describe("history", () => {
  test("typing in one place within a second is one step, and a new change forgets redo", () => {
    const log = createHistory<string>();
    recordHistory(log, "", "type:a", 1000);
    recordHistory(log, "h", "type:a", 1500);
    recordHistory(log, "he", "type:a", 3000);
    recordHistory(log, "hel", "type:b", 3100);
    recordHistory(log, "hell", "", 3200);
    expect(log.past).toEqual(["", "he", "hel", "hell"]);
    expect(travelHistory(log, "hello", "undo")).toBe("hell");
    expect(travelHistory(log, "hell", "undo")).toBe("hel");
    expect(travelHistory(log, "hel", "redo")).toBe("hell");
    recordHistory(log, "hell", "", 4000);
    expect(log.future).toEqual([]);
    expect(travelHistory(log, "x", "redo")).toBeUndefined();
  });
  test("keeps the last hundred steps", () => {
    const log = createHistory<number>();
    for (let i = 0; i < 150; i++) recordHistory(log, i);
    expect(log.past).toHaveLength(100);
    expect(log.past[0]).toBe(50);
  });
});
