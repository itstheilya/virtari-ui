import { autoLink, findMatches, inlineShortcut, insertMention, limitBlocks, mentionQuery, pasteBlocks, pasteInto, replaceMatches, shortcutOf, type EditorBlock, type EditorValue } from "../src";
import { highlightColor, readColor, textColor } from "../src/colors";
import { dropIndex } from "../src/Grip";
import { columnWidth } from "../src/TableBlock";
import { caretLine, scrollTarget } from "../src/useScrolling";
import { createTheme } from "@virtari-packages/native-core";

const block = (fields: Partial<EditorBlock>): EditorBlock => ({ id: "x", type: "paragraph", text: "", ...fields });
const bare = (blocks: EditorBlock[]) => blocks.map(({ id: _id, ...rest }) => rest);

describe("inline Markdown while typing", () => {
  const made = (text: string) => { const result = inlineShortcut(block({ text }), text.length); return result ? [result.unit.text, result.unit.marks, result.caret] : null; };
  test("a closed pair becomes a mark and the markers go", () => {
    expect(made("say **hi**")).toEqual(["say hi", [{ type: "bold", start: 4, end: 6 }], 6]);
    expect(made("__hi__")).toEqual(["hi", [{ type: "bold", start: 0, end: 2 }], 2]);
    expect(made("an _it_")).toEqual(["an it", [{ type: "italic", start: 3, end: 5 }], 5]);
    expect(made("*it*")).toEqual(["it", [{ type: "italic", start: 0, end: 2 }], 2]);
    expect(made("run `npm i`")).toEqual(["run npm i", [{ type: "code", start: 4, end: 9 }], 9]);
    expect(made("~~x y~~")).toEqual(["x y", [{ type: "strike", start: 0, end: 3 }], 3]);
  });
  test("what is not a pair is left alone", () => {
    for (const text of ["**bold*", "2 * 3 *", "snake_case_", "** hi**", "**hi **", "a ** b", "``", "__", "*"]) expect(made(text)).toBeNull();
    expect(inlineShortcut(block({ text: "**hi**" }), 6, ["italic"])).toBeNull();
    expect(inlineShortcut(block({ text: "x **hi** more" }), 8)?.unit.text).toBe("x hi more");
  });
  test("marks around the pair move with it", () => {
    const result = inlineShortcut(block({ text: "a **b** c", marks: [{ type: "italic", start: 8, end: 9 }] }), 7)!;
    expect(result.unit).toMatchObject({ text: "a b c", marks: [{ type: "bold", start: 2, end: 3 }, { type: "italic", start: 4, end: 5 }] });
  });
});

describe("links and mentions", () => {
  test("an address before the caret becomes a link, without the dot that ends the sentence", () => {
    expect(autoLink(block({ text: "see https://virtari.dev/a." }), 26).marks).toEqual([{ type: "link", start: 4, end: 25, href: "https://virtari.dev/a" }]);
    expect(autoLink(block({ text: "www.virtari.dev" }), 15).marks).toEqual([{ type: "link", start: 0, end: 15, href: "https://www.virtari.dev" }]);
    expect(autoLink(block({ text: "mail ada@virtari.dev" }), 20).marks).toEqual([{ type: "link", start: 5, end: 20, href: "mailto:ada@virtari.dev" }]);
    expect(autoLink(block({ text: "no link here" }), 12).marks).toBeUndefined();
    const linked = block({ text: "https://a.dev", marks: [{ type: "link", start: 0, end: 13, href: "https://b.dev" }] });
    expect(autoLink(linked, 13)).toBe(linked);
    expect(autoLink(block({ text: "javascript:alert(1)" }), 19).marks).toBeUndefined();
  });
  test("the word after a trigger is the query", () => {
    expect(mentionQuery(block({ text: "hi @ad" }), 6, ["@", "#"])).toEqual({ trigger: "@", query: "ad", start: 3, end: 6 });
    expect(mentionQuery(block({ text: "#" }), 1, ["@", "#"])).toMatchObject({ trigger: "#", query: "" });
    expect(mentionQuery(block({ text: "mail@host" }), 9, ["@"])).toBeNull();
    expect(mentionQuery(block({ text: "@ada lovelace" }), 13, ["@"])).toBeNull();
    expect(mentionQuery(block({ text: "@ad" }), 3, ["#"])).toBeNull();
    expect(mentionQuery(block({ text: "@Ada", marks: [{ type: "mention", start: 0, end: 4, id: "1" }] }), 4, ["@"])).toBeNull();
  });
  test("choosing a name stores one mention and a space", () => {
    const made = insertMention(block({ text: "hi @ad now", marks: [{ type: "bold", start: 0, end: 10 }] }), { start: 3, end: 6 }, { id: "u1", label: "Ada Lovelace" }, "@");
    expect(made.unit.text).toBe("hi @Ada Lovelace now");
    expect(made.unit.marks).toEqual([{ type: "bold", start: 0, end: 20 }, { type: "mention", start: 3, end: 16, id: "u1", trigger: "@" }]);
    expect(made.caret).toBe(17);
    expect(insertMention(block({ text: "#v" }), { start: 0, end: 2 }, { id: "t", label: "virtari" }, "#").unit.text).toBe("#virtari ");
  });
});

describe("hardware shortcuts", () => {
  test("Cmd or Ctrl with a key", () => {
    expect(shortcutOf({ key: "b", metaKey: true })).toEqual({ do: "mark", mark: "bold" });
    expect(shortcutOf({ key: "I", ctrlKey: true })).toEqual({ do: "mark", mark: "italic" });
    expect(shortcutOf({ key: "u", ctrlKey: true })).toEqual({ do: "mark", mark: "underline" });
    expect(shortcutOf({ key: "k", metaKey: true })).toEqual({ do: "link" });
    expect(shortcutOf({ key: "z", metaKey: true })).toEqual({ do: "undo" });
    expect(shortcutOf({ key: "Z", metaKey: true, shiftKey: true })).toEqual({ do: "redo" });
    expect(shortcutOf({ key: "y", ctrlKey: true })).toEqual({ do: "redo" });
    expect(shortcutOf({ key: "¡", code: "Digit1", metaKey: true, altKey: true })).toEqual({ do: "block", block: "h1" });
    expect(shortcutOf({ key: "0", ctrlKey: true, altKey: true })).toEqual({ do: "block", block: "paragraph" });
    expect(shortcutOf({ key: "*", code: "Digit8", metaKey: true, shiftKey: true })).toEqual({ do: "block", block: "bullet" });
    expect(shortcutOf({ key: "f", metaKey: true })).toEqual({ do: "find" });
    expect(shortcutOf({ key: "b" })).toBeNull();
    expect(shortcutOf({ key: "q", metaKey: true })).toBeNull();
  });
});

describe("paste", () => {
  test("many lines become blocks, and Markdown in them is read", () => {
    expect(bare(pasteBlocks("# Title\nplain\n- a\n  - b\n1. one"))).toEqual([
      { type: "h1", text: "Title" }, { type: "paragraph", text: "plain" }, { type: "bullet", text: "a" }, { type: "bullet", text: "b", indent: 1 }, { type: "number", text: "one" },
    ]);
    expect(bare(pasteBlocks("<p>One <b>two</b></p><ul><li>a</li></ul>"))).toEqual([{ type: "paragraph", text: "One two", marks: [{ type: "bold", start: 4, end: 7 }] }, { type: "bullet", text: "a" }]);
    expect(bare(pasteBlocks("\nnext"))).toEqual([{ type: "paragraph", text: "" }, { type: "paragraph", text: "next" }]);
  });
  test("the first line joins the text before the caret and the rest of the block follows the last", () => {
    const made = pasteInto(block({ text: "Hello world", marks: [{ type: "bold", start: 6, end: 11 }] }), 5, 5, pasteBlocks(", dear\n## Heading\nlast"));
    expect(bare(made.blocks)).toEqual([{ type: "paragraph", text: "Hello, dear" }, { type: "h2", text: "Heading" }, { type: "paragraph", text: "last world", marks: [{ type: "bold", start: 5, end: 10 }] }]);
    expect(made.blocks[0]!.id).toBe("x");
    expect(made.focus).toEqual({ id: made.blocks[2]!.id, at: 4 });
  });
  test("plain lines pasted into a list become items, and a table goes on its own with a paragraph after it", () => {
    const items = pasteInto(block({ type: "check", text: "Ship", checked: true, indent: 1 }), 4, 4, pasteBlocks("\nTest\nTell"));
    expect(bare(items.blocks)).toEqual([{ type: "check", text: "Ship", checked: true, indent: 1 }, { type: "check", text: "Test", checked: false, indent: 1 }, { type: "check", text: "Tell", checked: false, indent: 1 }]);
    const table = pasteInto(block({ text: "ab" }), 1, 1, pasteBlocks("| A |\n| --- |\n| 1 |"));
    expect(table.blocks.map((item) => item.type)).toEqual(["paragraph", "table", "paragraph"]);
    expect(table.blocks[2]!.text).toBe("b");
    expect(table.focus).toEqual({ id: table.blocks[2]!.id, at: 0 });
    expect(pasteInto(block({ text: "" }), 0, 0, pasteBlocks("# A\nb")).blocks.map((item) => item.type)).toEqual(["h1", "paragraph"]);
  });
  test("an editor with few features gets only what it offers", () => {
    const limited = limitBlocks(pasteBlocks("# T\n- **a** [l](https://x.dev)\n| A | B |\n| --- | --- |\n| 1 | 2 |\n```\ncode\n```"), ["paragraph"], ["bold"]);
    expect(bare(limited)).toEqual([
      { type: "paragraph", text: "T" }, { type: "paragraph", text: "a l", marks: [{ type: "bold", start: 0, end: 1 }] }, { type: "paragraph", text: "A B" }, { type: "paragraph", text: "1 2" }, { type: "paragraph", text: "code" },
    ]);
    expect(limitBlocks(pasteBlocks("#### Deep"), ["paragraph", "h1", "h2"])[0]!.type).toBe("h2");
  });
});

describe("find and replace", () => {
  const value: EditorValue = { version: 1, blocks: [
    block({ id: "a", text: "Cat and cat, concat.", marks: [{ type: "bold", start: 8, end: 11 }] }),
    block({ id: "t", type: "table", table: { rows: [[{ id: "c1", text: "cat" }, { id: "c2", text: "dog" }]] } }),
    block({ id: "d", type: "divider" }),
    block({ id: "c", type: "code", text: "cat()" }),
  ] };
  test("finds in blocks, cells and code, in reading order", () => {
    expect(findMatches(value, "cat").map((match) => [match.key, match.start])).toEqual([["a", 0], ["a", 8], ["a", 16], ["t/c1", 0], ["c", 0]]);
    expect(findMatches(value, "cat", { caseSensitive: true }).map((match) => match.start)).toEqual([8, 16, 0, 0]);
    expect(findMatches(value, "cat", { wholeWord: true }).map((match) => [match.key, match.start])).toEqual([["a", 0], ["a", 8], ["t/c1", 0], ["c", 0]]);
    expect(findMatches(value, "")).toEqual([]);
    expect(findMatches(value, "İ")).toEqual([]);
  });
  test("replaces one or all, keeps marks in place and untouched blocks identical", () => {
    const matches = findMatches(value, "cat");
    const one = replaceMatches(value, [matches[1]!], "tiger");
    expect(one.blocks[0]).toMatchObject({ text: "Cat and tiger, concat.", marks: [{ type: "bold", start: 8, end: 13 }] });
    expect(one.blocks[1]).toBe(value.blocks[1]);
    const all = replaceMatches(value, matches, "ox");
    expect(all.blocks[0]!.text).toBe("ox and ox, conox.");
    expect(all.blocks[1]!.table!.rows[0]![0]!.text).toBe("ox");
    expect(all.blocks[1]!.table!.rows[0]![1]).toBe(value.blocks[1]!.table!.rows[0]![1]);
    expect(all.blocks[3]!.text).toBe("ox()");
    expect(all.blocks[2]).toBe(value.blocks[2]);
    expect(replaceMatches(value, [], "x")).toBe(value);
  });
  test("looks into tabs, steps and slides, and keeps what an item holds besides its words", () => {
    const source = { format: "yoopta" as const, data: { props: { icon: "star" } } };
    const items: EditorValue = { version: 1, blocks: [
      block({ id: "tabs", type: "tabs", items: [{ id: "i1", title: { text: "Cat" }, body: { text: "a cat", marks: [{ type: "bold", start: 2, end: 5 }] }, source }, { id: "i2", title: { text: "Dog" } }] }),
      block({ id: "steps", type: "steps", items: [{ id: "s1", body: { text: "feed the cat" } }] }),
      block({ id: "slides", type: "carousel", items: [{ id: "c1", title: { text: "cats" }, image: { src: "https://a.b/c.png" } }] }),
    ] };
    const matches = findMatches(items, "cat");
    expect(matches.map((match) => [match.key, match.start])).toEqual([["tabs/i1:title", 0], ["tabs/i1:body", 2], ["steps/s1:body", 9], ["slides/c1:title", 0]]);
    const all = replaceMatches(items, matches, "ox");
    expect(all.blocks[0]!.items![0]).toEqual({ id: "i1", title: { text: "ox" }, body: { text: "a ox", marks: [{ type: "bold", start: 2, end: 4 }] }, source });
    expect(all.blocks[0]!.items![1]).toBe(items.blocks[0]!.items![1]);
    expect(all.blocks[1]!.items![0]!.body!.text).toBe("feed the ox");
    expect(all.blocks[2]!.items![0]).toMatchObject({ title: { text: "oxs" }, image: { src: "https://a.b/c.png" } });
    const one = replaceMatches(items, [matches[2]!], "dog");
    expect(one.blocks[0]).toBe(items.blocks[0]);
    expect(one.blocks[1]!.items![0]!.body!.text).toBe("feed the dog");
  });
});

describe("colors", () => {
  test("keys map to theme roles that differ between light and dark, custom hex is kept", () => {
    const light = createTheme({ scheme: "light" }), dark = createTheme({ scheme: "dark" });
    expect(textColor(light, "blue")).toBe(light.color.infoText);
    expect(textColor(dark, "blue")).toBe(dark.color.infoText);
    expect(textColor(light, "blue")).not.toBe(textColor(dark, "blue"));
    expect(highlightColor(light, "yellow")).toBe(light.color.warningBgHover);
    expect(textColor(light, "#3366FF")).toBe("#3366ff");
    expect(highlightColor(light, "#3366ff")).toBe("#3366ff");
    expect(textColor(light, undefined)).toBeUndefined();
    expect(textColor(light, "url(javascript:1)")).toBeUndefined();
  });
  test("CSS colors are read as keys or hex, and black and white are dropped", () => {
    expect([readColor("RED"), readColor("#abc"), readColor("rgb(255, 128, 0)"), readColor("purple"), readColor("#11223344")]).toEqual(["red", "#aabbcc", "#ff8000", "accent", "#112233"]);
    expect([readColor("#000"), readColor("rgb(255,255,255)"), readColor("expression(1)"), readColor("")]).toEqual([undefined, undefined, undefined, undefined]);
  });
});

describe("geometry", () => {
  test("the caret is scrolled above the keyboard and below the top, and left alone when it is in view", () => {
    expect(scrollTarget({ top: 700, bottom: 724, viewTop: 100, viewBottom: 500, offset: 50 }, 24)).toBe(298);
    expect(scrollTarget({ top: 60, bottom: 84, viewTop: 100, viewBottom: 500, offset: 200 }, 24)).toBe(136);
    expect(scrollTarget({ top: 60, bottom: 84, viewTop: 100, viewBottom: 500, offset: 10 }, 24)).toBe(0);
    expect(scrollTarget({ top: 200, bottom: 224, viewTop: 100, viewBottom: 500, offset: 50 }, 24)).toBeNull();
  });
  test("the caret's line is guessed from its place in the text", () => {
    expect(caretLine(96, 24, 100, 100)).toEqual({ top: 72, bottom: 96 });
    expect(caretLine(96, 24, 0, 100)).toEqual({ top: 0, bottom: 24 });
    expect(caretLine(96, 24, 50, 100)).toEqual({ top: 48, bottom: 72 });
    expect(caretLine(24, 24, 0, 0)).toEqual({ top: 0, bottom: 24 });
  });
  test("a dragged block lands on the furthest row whose middle it has passed", () => {
    const rows = [{ y: 0, h: 20 }, { y: 30, h: 60 }, { y: 100, h: 20 }];
    expect(dropIndex(rows, 0, 10)).toBe(0);
    expect(dropIndex(rows, 0, 55)).toBe(1);
    expect(dropIndex(rows, 0, 120)).toBe(2);
    expect(dropIndex(rows, 2, -60)).toBe(1);
    expect(dropIndex(rows, 2, -200)).toBe(0);
    expect(dropIndex(rows, 5, 10)).toBe(5);
  });
  test("table columns share the room, between a narrowest and a widest", () => {
    expect(columnWidth(320, 2)).toBe(160);
    expect(columnWidth(320, 5)).toBe(112);
    expect(columnWidth(1100, 3)).toBe(240);
  });
});
