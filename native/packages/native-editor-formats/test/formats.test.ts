import { isSafeLinkUrl, safeImageSource, toHTML, toMarkdown, type EditorBlock, type EditorValue } from "@virtari-packages/native-editor-document";
import { detectFormat, fromLexical, fromYoopta, openDocument, saveDocument, toLexical, toYoopta, LEXICAL_NODES } from "../src";
import { documents, json, plain, read } from "./documents";

type Json = Record<string, unknown>;
const lexical = [...documents("lexical", /\.json$/), ...documents("old", /lexical.*\.json$/)];
const yoopta = [...documents("yoopta", /\.json$/), ...documents("old", /yoopta.*\.json$/)];
const TEXT = ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6", "bullet", "number", "check", "quote", "callout", "toggle", "code"];
const edit = (value: EditorValue, index: number): EditorValue => ({ ...value, blocks: value.blocks.map((block, at) => (at === index ? { ...block, text: `${block.text} edited` } : block)) });
// The order of keys in stored JSON says nothing, so two nodes are compared without it.
const sorted = (value: unknown): unknown => Array.isArray(value) ? value.map(sorted) : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted((value as Json)[key])])) : value;
const same = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const children = (state: Json) => (state.root as Json).children as Json[];

describe("a web document opened and saved in its own format", () => {
  test.each(lexical)("$name comes back as it was stored", ({ text }) => {
    const stored = JSON.parse(text) as Json;
    expect(toLexical(fromLexical(stored))).toEqual(stored);
    // Stored as text, and through the one door.
    const opened = openDocument(text);
    expect(opened.format).toBe("lexical");
    expect(saveDocument(opened.value, opened.format)).toEqual(stored);
  });
  test.each(yoopta)("$name comes back as it was stored", ({ text }) => {
    const stored = JSON.parse(text) as Json;
    expect(toYoopta(fromYoopta(stored))).toEqual(stored);
    const opened = openDocument(text);
    expect(opened.format).toBe("yoopta");
    expect(saveDocument(opened.value, opened.format)).toEqual(stored);
    expect(Object.keys(toYoopta(fromYoopta(stored)))).toEqual(Object.keys(stored).sort((a, b) => ((stored[a] as Json).meta as Json).order as number - (((stored[b] as Json).meta as Json).order as number)));
  });
  test("survives a native save in between: the native JSON is plain JSON", () => {
    for (const { text } of lexical) expect(toLexical(JSON.parse(JSON.stringify(fromLexical(text))) as EditorValue)).toEqual(JSON.parse(text));
    for (const { text } of yoopta) expect(toYoopta(JSON.parse(JSON.stringify(fromYoopta(text))) as EditorValue)).toEqual(JSON.parse(text));
  });
  test("unknown nodes, unknown props and node state survive, and are shown as a note", () => {
    const text = (words: string, more: Json = {}) => ({ detail: 0, format: 0, mode: "normal", style: "", text: words, type: "text", version: 1, ...more });
    const stored = { root: { children: [
      { children: [text("a", { later: 1 }), { type: "later-inline", version: 3, payload: [1, 2] }, text(" b", { style: "letter-spacing: 2px;", detail: 1 })], direction: "rtl", format: "", indent: 0, type: "paragraph", version: 1, textFormat: 1, textStyle: "color: red;", later: { deep: true }, $: { other: 1 } },
      { type: "later-block", version: 7, children: [{ type: "later-child", text: "inside" }], anything: null },
      { children: [{ children: [text("x")], direction: null, format: "", indent: 0, type: "listitem", version: 1, value: 1, later: "item" }], direction: null, format: "", indent: 0, type: "list", version: 1, listType: "bullet", start: 1, tag: "ul", later: "list" },
    ], direction: "rtl", format: "", indent: 0, type: "root", version: 1, later: true }, later: "state" };
    const value = fromLexical(stored);
    expect(value.blocks.map((block) => block.type)).toEqual(["paragraph", "unknown", "bullet"]);
    expect(value.blocks[1]!.text).toBe("inside");
    expect(toLexical(value)).toEqual(stored);
    // Edited, the paragraph keeps its own unknown props, the unknown inline node and the text props.
    const edited = toLexical(edit(value, 0));
    expect(children(edited)[0]).toMatchObject({ direction: "rtl", later: { deep: true }, $: { other: 1 }, textStyle: "color: red;" });
    const inline = children(edited)[0]!.children as Json[];
    expect(inline[0]).toMatchObject({ text: "a", later: 1 });
    expect(inline[1]).toEqual({ type: "later-inline", version: 3, payload: [1, 2] });
    expect(inline[2]).toMatchObject({ text: " b", style: "letter-spacing: 2px;", detail: 1 });
    expect(inline[3]).toMatchObject({ text: " edited", style: "" });
    expect(children(edited).slice(1)).toEqual(children(stored).slice(1));
    expect(edited.later).toBe("state");

    const block = (id: string, type: string, root: Json, meta: Json = {}) => ({ id, type, value: [root], meta: { order: 0, depth: 0, ...meta } });
    const web: Json = {
      a: block("a", "Paragraph", { id: "a1", type: "paragraph", children: [{ text: "a", later: 1 }, { id: "a2", type: "later-inline", props: { nodeType: "inlineVoid", x: 1 }, children: [{ text: "" }] }, { text: " b" }], props: { nodeType: "block", later: [1] } }, { later: "meta" }),
      b: block("b", "LaterPlugin", { id: "b1", type: "later", children: [{ text: "inside" }], props: { any: 1 } }, { order: 1 }),
    };
    const read = fromYoopta(web);
    expect(read.blocks.map((item) => item.type)).toEqual(["paragraph", "unknown"]);
    expect(toYoopta(read)).toEqual(web);
    const changed = toYoopta(edit(read, 0));
    expect(changed.b).toEqual(web.b);
    expect(changed.a).toMatchObject({ meta: { later: "meta" }, value: [{ props: { later: [1] }, children: [{ text: "a", later: 1 }, { type: "later-inline", props: { x: 1 } }, { text: " b edited" }] }] });
  });
});

describe("one block edited on the phone", () => {
  test.each(lexical)("$name: only the node of that block changes", ({ text }) => {
    const stored = JSON.parse(text) as Json, value = fromLexical(stored);
    let edits = 0;
    value.blocks.forEach((block, index) => {
      if (!TEXT.includes(block.type)) return;
      const next = edit(value, index), saved = toLexical(next);
      const before = children(stored), after = children(saved);
      expect(after).toHaveLength(before.length);
      expect(after.filter((node, at) => !same(node, before[at]))).toHaveLength(1);
      expect(plain(fromLexical(saved))).toEqual(plain(next));
      edits++;
    });
    expect(edits).toBeGreaterThan(0);
  });
  test.each(yoopta)("$name: only that block changes", ({ text }) => {
    const stored = JSON.parse(text) as Json, value = fromYoopta(stored);
    let edits = 0;
    value.blocks.forEach((block, index) => {
      if (!TEXT.includes(block.type)) return;
      const next = edit(value, index), saved = toYoopta(next);
      expect(Object.keys(saved)).toEqual(Object.keys(toYoopta(value)));
      expect(Object.keys(saved).filter((key) => !same(saved[key], stored[key]))).toHaveLength(1);
      expect(plain(fromYoopta(saved))).toEqual(plain(next));
      edits++;
    });
    expect(edits).toBeGreaterThan(0);
  });
  test("an item inside a list changes alone", () => {
    const stored = json<Json>("lexical/typed.json"), value = fromLexical(stored);
    const index = value.blocks.findIndex((block) => block.type === "number" && block.text === "m");
    const saved = toLexical(edit(value, index));
    const list = (state: Json) => children(state).find((node) => node.type === "list" && node.listType === "number")!.children as Json[];
    expect(list(saved).map((item, at) => same(item, list(stored)[at]))).toEqual([true, false, true]);
  });
});

describe("an item of tabs, steps or slides edited on the phone", () => {
  const ITEMS = ["tabs", "steps", "carousel"];
  /** Every item with words gets one more word, as typing or a replace does. */
  const editItems = (value: EditorValue): EditorValue => ({ ...value, blocks: value.blocks.map((block) => (ITEMS.includes(block.type) && block.items ? {
    ...block, items: block.items.map((item) => ({ ...item, ...(item.title ? { title: { ...item.title, text: `${item.title.text} edited` } } : null), ...(item.body ? { body: { ...item.body, text: `${item.body.text} edited` } } : null) })),
  } : block)) });
  /** Every element under a node, by id. */
  const elements = (node: unknown, out = new Map<string, Json>()): Map<string, Json> => {
    if (Array.isArray(node)) node.forEach((item) => elements(item, out));
    else if (node && typeof node === "object") { const item = node as Json; if (typeof item.id === "string" && typeof item.type === "string") out.set(item.id, item); elements(item.children, out); }
    return out;
  };
  test.each(yoopta)("$name: what a plugin put on an item's elements stays", ({ text }) => {
    const stored = JSON.parse(text) as Json;
    const kinds = ["Tabs", "CodeGroup", "Steps", "Carousel"], blocks = Object.values(stored).filter((block): block is Json => kinds.includes((block as Json).type as string));
    // What a later Yoopta or a plugin of the app may add: a prop and a key on every element.
    let n = 0;
    for (const block of blocks) for (const element of elements(block.value).values()) { element.later = { n: ++n }; element.props = { ...(element.props as Json), later: n }; }
    const saved = toYoopta(editItems(fromYoopta(stored)));
    for (const block of blocks) {
      const after = elements((saved[block.id as string] as Json).value);
      for (const [id, element] of elements(block.value)) expect(after.get(id)).toMatchObject({ later: element.later, props: { later: (element.props as Json).later } });
      expect(JSON.stringify(saved[block.id as string])).toContain(" edited");
    }
    if (/plugins/.test(text) || blocks.length) expect(n).toBeGreaterThan(0);
  });
  test("lexical/full.json: a key on an item this editor has no field for stays", () => {
    const stored = json<Json>("lexical/full.json");
    const carried = children(stored).filter((node) => node.type === "vds-block" && ITEMS.includes((node.block as Json).type as string));
    expect(carried.length).toBe(3);
    for (const node of carried) for (const item of (node.block as Json).items as Json[]) { item.later = { deep: [1] }; if (item.image) (item.image as Json).later = 2; }
    const saved = toLexical(editItems(fromLexical(stored)));
    const after = children(saved).filter((node) => node.type === "vds-block" && ITEMS.includes((node.block as Json).type as string));
    for (const node of after) for (const item of (node.block as Json).items as Json[]) {
      expect(item.later).toEqual({ deep: [1] });
      if (item.image) expect((item.image as Json).later).toBe(2);
      if (item.title) expect((item.title as Json).text).toMatch(/ edited$/);
    }
  });
});

describe("a native document through a web format", () => {
  const native = json<EditorValue>("native/full.json");
  test("Lexical keeps every block and mark", () => {
    const saved = toLexical(native);
    expect(plain(fromLexical(saved))).toEqual(plain(native));
    // Nothing is carried: the blocks alone give the same nodes again.
    expect(fromLexical(saved).blocks.filter((block) => block.source).map((block) => block.type)).toEqual([]);
    expect(toLexical(fromLexical(saved))).toEqual(saved);
  });
  test("Yoopta keeps every block and mark", () => {
    const saved = toYoopta(native);
    expect(plain(fromYoopta(saved))).toEqual(plain(native));
    expect(fromYoopta(saved).blocks.filter((block) => block.source).map((block) => block.type)).toEqual([]);
    expect(Object.keys(saved)).toHaveLength(new Set(Object.keys(saved)).size);
  });
  test("what react-editor returned for it reads as the same document", () => {
    // lexical/full.json is what react-editor gave back after opening `toLexical(native/full.json)`.
    expect(plain(fromLexical(json("lexical/full.json")))).toEqual(plain(native));
    // The media node keeps its state, so a video's poster, and the depth and side of media, are returned.
    expect(plain(fromLexical(json("lexical/native-losses.json")))).toEqual(plain(json<EditorValue>("native/losses.json")));
    expect(JSON.stringify(json("lexical/native-losses.json"))).toContain('"$":{"vds":{"indent":2,"poster":"https://example.org/p.jpg","align":"center"}}');
  });
  test("what the Yoopta editor returned for it reads as the same document", () => {
    expect(toYoopta(native)).toEqual(json("yoopta/full.json"));
    expect(plain(fromYoopta(json("yoopta/full.json")))).toEqual(plain(native));
    // A side chosen as left, the words of a slide with a picture, the description of a video and the side of a cell.
    const losses = json<EditorValue>("native/losses.json");
    expect(toYoopta(losses)).toEqual(json("yoopta/native-losses.json"));
    expect(plain(fromYoopta(json("yoopta/native-losses.json")))).toEqual(plain(losses));
  });
  test("only node types react-editor registers are written", () => {
    const seen = new Set<string>();
    const walk = (node: unknown) => { if (Array.isArray(node)) node.forEach(walk); else if (node && typeof node === "object") { const item = node as Json; if (typeof item.type === "string" && ("version" in item)) seen.add(item.type); walk(item.children); } };
    walk(toLexical(native).root);
    expect([...seen].filter((type) => !LEXICAL_NODES.includes(type))).toEqual([]);
    for (const type of ["vds-callout", "vds-toggle", "vds-toggle-title", "vds-toggle-content", "vds-mention", "vds-block", "vds-editor-media", "mark", "table", "list", "code", "horizontalrule", "link"]) expect(seen).toContain(type);
  });
  test("an editor with fewer nodes gets none it does not have", () => {
    const nodes = ["root", "paragraph", "text", "linebreak", "tab", "heading", "quote", "list", "listitem", "vds-block"];
    const seen = new Set<string>();
    const walk = (node: unknown) => { if (Array.isArray(node)) node.forEach(walk); else if (node && typeof node === "object") { const item = node as Json; if (typeof item.type === "string" && "version" in item) seen.add(item.type); walk(item.children); } };
    const saved = toLexical(native, { nodes });
    walk(saved.root);
    expect([...seen].filter((type) => !nodes.includes(type))).toEqual([]);
    // A table has no node there, so it rides whole and comes back.
    expect(plain(fromLexical(saved)).blocks.find((block) => block.type === "table")).toEqual(plain(native).blocks.find((block) => block.type === "table"));
  });
  test("a block with no node in the format is carried and returned", () => {
    const value: EditorValue = { version: 1, blocks: [{ id: "p", type: "embed", text: "", kind: "poll", data: { q: "Why?" } }, { id: "f", type: "later" as EditorBlock["type"], text: "new", extra: [1] } as EditorBlock, { id: "h", type: "h5", text: "Five" }] };
    expect(children(toLexical(value)).map((node) => node.type)).toEqual(["vds-block", "vds-block", "heading"]);
    expect(plain(fromLexical(toLexical(value)))).toEqual(plain(value));
    const web = toYoopta(value);
    expect(Object.values(web).map((block) => (block as Json).type)).toEqual(["Paragraph", "Paragraph", "HeadingThree"]);
    expect(plain(fromYoopta(web))).toEqual(plain(value));
  });
  test("a Yoopta document saved as Lexical and opened again goes back to Yoopta whole", () => {
    const stored = json<Json>("yoopta/starter.json");
    const there = fromLexical(toLexical(fromYoopta(stored)));
    expect(plain(there)).toEqual(plain(fromYoopta(stored)));
  });
});

describe("marks in Lexical", () => {
  const paragraph = (marks: EditorValue["blocks"][number]["marks"], text = "abcdef"): EditorValue => ({ version: 1, blocks: [{ id: "p", type: "paragraph", text, marks }] });
  const inline = (value: EditorValue) => children(toLexical(value))[0]!.children as Json[];
  test("formats are Lexical's bits", () => {
    const bits: Array<[string, number]> = [["bold", 1], ["italic", 2], ["strike", 4], ["underline", 8], ["code", 16], ["sub", 32], ["sup", 64]];
    for (const [type, bit] of bits) expect(inline(paragraph([{ type: type as "bold", start: 0, end: 6 }]))[0]).toMatchObject({ format: bit, text: "abcdef" });
    expect(inline(paragraph([{ type: "bold", start: 0, end: 6 }, { type: "italic", start: 0, end: 6 }, { type: "case", value: "uppercase", start: 0, end: 6 }]))[0]).toMatchObject({ format: 1 | 2 | 512 });
    const read = fromLexical({ root: { children: [{ children: [{ detail: 0, format: 1 | 8 | 64 | 128 | 256, mode: "normal", style: "", text: "x", type: "text", version: 1 }], direction: null, format: "", indent: 0, type: "paragraph", version: 1 }], direction: null, format: "", indent: 0, type: "root", version: 1 } });
    expect(read.blocks[0]!.marks!.map((mark) => mark.type).sort()).toEqual(["bold", "case", "highlight", "sup", "underline"]);
  });
  test("colors and fonts are the text node's style, with keys as the tokens of react-editor", () => {
    const [node] = inline(paragraph([{ type: "color", color: "red", start: 0, end: 6 }, { type: "highlight", color: "yellow", start: 0, end: 6 }, { type: "font", value: "Georgia", start: 0, end: 6 }, { type: "size", value: "24px", start: 0, end: 6 }]));
    expect(node!.style).toBe("color: var(--vds-color-danger-text);background-color: var(--vds-color-warning-bg-hover);font-family: Georgia;font-size: 24px;");
    expect(inline(paragraph([{ type: "color", color: "#3366ff", start: 0, end: 6 }]))[0]!.style).toBe("color: #3366ff;");
    const styled = (style: string) => fromLexical({ root: { children: [{ children: [{ detail: 0, format: 0, mode: "normal", style, text: "x", type: "text", version: 1 }], direction: null, format: "", indent: 0, type: "paragraph", version: 1 }], direction: null, format: "", indent: 0, type: "root", version: 1 } }).blocks[0]!.marks;
    // A key comes back from its token, from the token with a fallback, and from the value the native exporter writes.
    expect(styled("color: var(--vds-color-danger-text);")).toEqual([{ type: "color", color: "red", start: 0, end: 1 }]);
    expect(styled("color: var(--vds-color-info-text, #2563eb);background-color: var(--vds-color-success-bg);")).toEqual([{ type: "color", color: "blue", start: 0, end: 1 }, { type: "highlight", color: "green", start: 0, end: 1 }]);
    expect(styled("color: #dc2626;background-color: #fef08a;")).toEqual([{ type: "color", color: "red", start: 0, end: 1 }, { type: "highlight", color: "yellow", start: 0, end: 1 }]);
    expect(styled("color: rgb(51, 102, 255);")).toEqual([{ type: "color", color: "#3366ff", start: 0, end: 1 }]);
    // A style value cannot carry a second declaration or an address into the document.
    expect(inline(paragraph([{ type: "font", value: "x;background:url(https://evil.example/a)", start: 0, end: 6 }]))[0]!.style).toBe("");
    expect(inline(paragraph([{ type: "color", color: "red;position:fixed", start: 0, end: 6 }]))[0]!.style).toBe("");
  });
  test("comments are MarkNode ids, also where two overlap", () => {
    const nodes = inline(paragraph([{ type: "comment", id: "c1", start: 0, end: 4 }, { type: "comment", id: "c2", start: 2, end: 6 }]));
    expect(nodes.map((node) => [node.type, node.ids, (node.children as Json[]).map((child) => child.text).join("")])).toEqual([["mark", ["c1"], "ab"], ["mark", ["c1", "c2"], "cd"], ["mark", ["c2"], "ef"]]);
    expect(plain(fromLexical(toLexical(paragraph([{ type: "comment", id: "c1", start: 0, end: 4 }, { type: "comment", id: "c2", start: 2, end: 6 }])))).blocks[0]!.marks).toEqual([{ type: "comment", start: 0, end: 4 }, { type: "comment", start: 2, end: 6 }]);
  });
  test("a link holds its text, a mention is one node, a line break is a node", () => {
    const nodes = inline(paragraph([{ type: "link", href: "https://example.org", start: 0, end: 2 }, { type: "mention", id: "u1", trigger: "@", start: 3, end: 6 }], "ab @Al\nx"));
    expect(nodes.map((node) => node.type)).toEqual(["link", "text", "vds-mention", "linebreak", "text"]);
    expect(nodes[0]).toMatchObject({ url: "https://example.org", children: [{ text: "ab" }] });
    expect(nodes[2]).toMatchObject({ id: "u1", trigger: "@", text: "@Al" });
  });
});

describe("which format a stored document is in", () => {
  test("is told from its shape", () => {
    expect(detectFormat(read("native/full.json"))).toBe("native");
    expect(detectFormat(json("native/full.json"))).toBe("native");
    expect(detectFormat(read("lexical/full.json"))).toBe("lexical");
    expect(detectFormat(json("yoopta/starter.json"))).toBe("yoopta");
    expect(detectFormat(JSON.stringify(read("lexical/full.json")))).toBe("lexical");
    for (const { text } of documents("html", /\.html$/)) expect(detectFormat(text)).toBe("html");
    for (const { text } of documents("old", /\.html$/)) expect(detectFormat(text)).toBe("html");
    expect(detectFormat(read("native/full.md"))).toBe("markdown");
    expect(detectFormat("# Title\n\nSome **words**.")).toBe("markdown");
    expect(detectFormat("Just a line.\nAnd another, with 2 < 3.")).toBe("text");
    expect(detectFormat("")).toBe("text");
    expect(detectFormat("{\"not\": \"a document\"}")).toBe("text");
    expect(detectFormat(null)).toBe("text");
    expect(detectFormat(42)).toBe("text");
    expect(detectFormat({})).toBe("yoopta");
  });
  test("every format opens and saves", () => {
    const native = json<EditorValue>("native/full.json");
    expect(openDocument(native)).toEqual({ format: "native", value: native });
    expect(saveDocument(native, "native")).toBe(native);
    expect(plain(openDocument(saveDocument(native, "html")).value)).toEqual(plain(native));
    expect(plain(openDocument(saveDocument(native, "markdown")).value)).toEqual(plain(native));
    expect(openDocument("one\n\ntwo").value.blocks.map((block) => block.text)).toEqual(["one", "", "two"]);
    expect(saveDocument(openDocument("one\n\ntwo").value, "text")).toBe("one\n\ntwo");
    expect(openDocument(undefined).value.blocks).toHaveLength(1);
    expect(saveDocument(fromLexical({ root: { children: [], direction: null, format: "", indent: 0, type: "root", version: 1 } }), "lexical")).toEqual({ root: { children: [], direction: null, format: "", indent: 0, type: "root", version: 1 } });
    expect(toYoopta(fromYoopta({}))).toEqual({});
  });
  test("native JSON from outside is made safe to edit", () => {
    const { value } = openDocument({ version: 1, blocks: [{ type: "paragraph", text: "ab", marks: [{ type: "bold", start: -4, end: 99 }, { type: "link", href: "javascript:alert(1)", start: 0, end: 1 }, "junk"] }, { id: "x", type: "image", src: "javascript:alert(1)" }, { id: "x", type: "paragraph", text: 5, indent: 99 }, null, { text: "no type" }] });
    expect(value.blocks).toHaveLength(3);
    expect(value.blocks[0]).toMatchObject({ text: "ab", marks: [{ type: "bold", start: 0, end: 2 }] });
    expect(value.blocks[1]).toMatchObject({ id: "x", src: "" });
    expect(value.blocks[2]!.id).not.toBe("x");
    expect(value.blocks[2]).toMatchObject({ text: "", indent: 7 });
  });
});

/* ── Hostile input ───────────────────────────────────────────────────── */

const ADDRESS = /^(href|src|poster|url|embedUrl|avatar)$/;
function addresses(value: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 600 || typeof value !== "object" || value === null) return out;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string" && ADDRESS.test(key)) out.push(item);
    else addresses(item, out, depth + 1);
  }
  return out;
}
const safe = (address: string) => isSafeLinkUrl(address) || safeImageSource(address) !== "";
function valid(value: EditorValue): void {
  expect(value.version).toBe(1);
  expect(value.blocks.length).toBeGreaterThan(0);
  expect(new Set(value.blocks.map((block) => block.id)).size).toBe(value.blocks.length);
  for (const block of value.blocks) {
    expect(typeof block.id === "string" && block.id !== "" && typeof block.type === "string" && typeof block.text === "string").toBe(true);
    for (const mark of block.marks ?? []) expect(mark.start >= 0 && mark.end <= block.text.length && mark.end > mark.start).toBe(true);
    if (block.indent !== undefined) expect(block.indent >= 1 && block.indent <= 7).toBe(true);
  }
  expect(addresses(value).filter((address) => !safe(address))).toEqual([]);
}
/** A small seeded generator, so a failure can be run again. */
function random(seed: number) {
  let state = seed;
  return () => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const JUNK: unknown[] = [null, 0, -1, 1e21, "", "javascript:alert(1)", " JaVa\tScRiPt:alert(1)", "data:text/html,<script>alert(1)</script>", [], {}, true, "x".repeat(300), { type: "evil", children: [{ type: "evil" }] }, [[[[[]]]]], { text: 5 }, "<img src=x onerror=alert(1)>", -0.5, { root: null }];
function mutate(value: unknown, next: () => number, depth = 0): unknown {
  if (next() < 0.03) return JUNK[Math.floor(next() * JUNK.length)];
  if (Array.isArray(value)) {
    const out = value.map((item) => mutate(item, next, depth + 1));
    if (next() < 0.05) out.splice(Math.floor(next() * out.length), 1);
    if (next() < 0.03) out.push(JUNK[Math.floor(next() * JUNK.length)]);
    return out;
  }
  if (value && typeof value === "object") {
    const out: Json = {};
    for (const [key, item] of Object.entries(value)) if (next() > 0.02) out[key] = mutate(item, next, depth + 1);
    if (next() < 0.02) out.url = "javascript:alert(1)";
    if (next() < 0.02) out.src = "vbscript:x";
    return out;
  }
  return value;
}

describe("hostile input", () => {
  test("a damaged document never throws and never yields an unsafe address", () => {
    const next = random(20261225);
    for (const [docs, from, to] of [[lexical, fromLexical, toLexical], [yoopta, fromYoopta, toYoopta]] as const) {
      for (const { text } of docs) {
        const stored: unknown = JSON.parse(text);
        for (let round = 0; round < 40; round++) {
          const damaged = mutate(stored, next);
          const value = from(damaged);
          valid(value);
          const saved = to(value);
          expect(addresses(saved).filter((address) => !safe(address))).toEqual([]);
          valid(from(saved));
          expect(toHTML(value)).not.toMatch(/(href|src|poster)="\s*(javascript|vbscript|data:text)/i);
          toMarkdown(value);
          // Cut anywhere, it is still not a reason to throw.
          const cut = text.slice(0, Math.floor(next() * text.length));
          valid(openDocument(cut).value);
          valid(from(cut));
        }
      }
    }
  });
  test("a damaged native document saves without throwing", () => {
    const next = random(7), native = json<EditorValue>("native/full.json");
    for (let round = 0; round < 200; round++) {
      const damaged = mutate(native, next) as EditorValue;
      const lex = toLexical(damaged), yoo = toYoopta(damaged);
      expect(addresses(lex).filter((address) => !safe(address))).toEqual([]);
      expect(addresses(yoo).filter((address) => !safe(address))).toEqual([]);
      valid(openDocument(damaged).value);
      valid(fromLexical(lex));
      valid(fromYoopta(yoo));
    }
  });
  test("what is not a document opens empty", () => {
    for (const input of [undefined, null, 0, "", "{", "[1,2", "null", "\"text\"", [], [1], { root: 1 }, { root: { children: "x" } }, { a: 1 }, () => 1, Symbol("x"), "{\"root\":{\"children\":[{\"type\":\"paragraph\",\"children\":[{\"type\":\"text\",\"text\":\"cut"]) {
      for (const from of [fromLexical, fromYoopta]) { const value = from(input); expect(value.blocks).toHaveLength(1); expect(value.blocks[0]).toMatchObject({ type: "paragraph", text: "" }); }
      valid(openDocument(input).value);
      expect(() => detectFormat(input)).not.toThrow();
    }
    for (const value of [undefined, null, 5, "x", {}, { blocks: 5 }, { version: 1, blocks: [null, 5, "x", { type: 5 }, { type: "table", table: { rows: "x" } }, { id: "t", type: "tabs", items: "x" }] }]) {
      expect(() => toLexical(value as unknown as EditorValue)).not.toThrow();
      expect(() => toYoopta(value as unknown as EditorValue)).not.toThrow();
      expect(() => saveDocument(value as unknown as EditorValue, "html")).not.toThrow();
      expect(() => saveDocument(value as unknown as EditorValue, "markdown")).not.toThrow();
      expect(() => saveDocument(value as unknown as EditorValue, "text")).not.toThrow();
    }
  });
  test("unsafe addresses are left out, wherever they sit", () => {
    const text = (words: string) => ({ detail: 0, format: 0, mode: "normal", style: "", text: words, type: "text", version: 1 });
    const stored = { root: { children: [
      { children: [{ children: [text("click")], direction: null, format: "", indent: 0, type: "link", version: 1, rel: null, target: null, title: null, url: "java\tscript:alert(1)" }], direction: null, format: "", indent: 0, type: "paragraph", version: 1 },
      { type: "vds-editor-media", version: 1, alt: "", kind: "image", src: "javascript:alert(1)" },
      { type: "vds-editor-media", version: 1, alt: "", kind: "embed", src: "data:text/html,<script>1</script>" },
      { type: "vds-block", version: 1, block: { id: "f", type: "file", text: "x", src: "javascript:alert(1)" } },
      { type: "later", version: 1, url: "vbscript:x", children: [{ type: "deep", src: "javascript:1" }] },
    ], direction: null, format: "", indent: 0, type: "root", version: 1 } };
    const value = fromLexical(stored);
    expect(JSON.stringify(value)).not.toMatch(/javascript|vbscript|data:text/i);
    expect(value.blocks[0]).toMatchObject({ type: "paragraph", text: "click" });
    expect(value.blocks[0]!.marks?.some((mark) => mark.type === "link")).not.toBe(true);
    expect(JSON.stringify(toLexical(value))).not.toMatch(/javascript|vbscript|data:text/i);
    const web = { a: { id: "a", type: "Paragraph", meta: { order: 0, depth: 0 }, value: [{ id: "a1", type: "paragraph", children: [{ id: "l", type: "link", props: { url: "javascript:alert(1)", nodeType: "inline" }, children: [{ text: "click" }] }] }] }, b: { id: "b", type: "Image", meta: { order: 1, depth: 0 }, value: [{ id: "b1", type: "image", props: { src: "javascript:alert(1)", nodeType: "void" }, children: [{ text: "" }] }] } };
    const read = fromYoopta(web);
    expect(JSON.stringify(read)).not.toMatch(/javascript/i);
    expect(JSON.stringify(toYoopta(read))).not.toMatch(/javascript/i);
    // A native block that holds one does not hand it to the web.
    const native: EditorValue = { version: 1, blocks: [{ id: "p", type: "paragraph", text: "ab", marks: [{ type: "link", href: "javascript:alert(1)", start: 0, end: 2 }] }, { id: "i", type: "image", text: "", src: "javascript:alert(1)" }, { id: "v", type: "video", text: "", src: "https://example.org/v.mp4", poster: "javascript:alert(1)" }, { id: "f", type: "file", text: "x", src: "javascript:alert(1)" }] };
    expect(JSON.stringify(toLexical(native))).not.toMatch(/javascript/i);
    expect(JSON.stringify(toYoopta(native))).not.toMatch(/javascript/i);
  });
  test("deep and huge documents finish", () => {
    const text = (words: string) => ({ detail: 0, format: 0, mode: "normal", style: "", text: words, type: "text", version: 1 });
    let deep: Json = { children: [text("bottom")], type: "listitem", version: 1 };
    for (let level = 0; level < 3000; level++) deep = { children: [{ children: [deep], type: "list", listType: "bullet", version: 1 }], type: "listitem", version: 1 };
    const started = Date.now();
    valid(fromLexical({ root: { children: [{ children: [deep], type: "list", listType: "bullet", version: 1 }], type: "root", version: 1 } }));
    const many = { root: { children: Array.from({ length: 20000 }, (_, index) => ({ children: [text(`line ${index}`)], direction: null, format: "", indent: 0, type: "paragraph", version: 1, textFormat: 0, textStyle: "" })), direction: null, format: "", indent: 0, type: "root", version: 1 } };
    const value = fromLexical(many);
    expect(value.blocks).toHaveLength(20000);
    expect(toLexical(value)).toEqual(many);
    const wide = { t: { id: "t", type: "Table", meta: { order: 0, depth: 0 }, value: [{ id: "t0", type: "table", props: {}, children: Array.from({ length: 300 }, (_, r) => ({ id: `r${r}`, type: "table-row", children: Array.from({ length: 40 }, (_, c) => ({ id: `c${r}-${c}`, type: "table-data-cell", props: { colSpan: 1e9, rowSpan: 1e9 }, children: [{ text: "x" }] })) })) }] } };
    valid(fromYoopta(wide));
    toYoopta(fromYoopta(wide));
    expect(Date.now() - started).toBeLessThan(15000);
  });
});
