import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { addMark, clearMarks, fromHTML, fromMarkdown, normalizeMarks, toHTML, toMarkdown, MAX_INDENT, type EditorBlock, type EditorMark, type EditorText, type EditorValue } from "../src";

/* The shared documents at the repository root: what the web editors and this one really write. */
const ROOT = path.join(__dirname, "../../../../editor-documents");
const read = (name: string) => readFileSync(path.join(ROOT, name), "utf8");
const files = (folder: string, match: RegExp) => readdirSync(path.join(ROOT, folder)).filter((name) => match.test(name)).sort().map((name) => `${folder}/${name}`);
/** A document without ids: they are made new on every read. */
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value, (key, item: unknown) => (key === "id" ? undefined : item))) as T;
const doc = (...blocks: Array<Partial<EditorBlock>>): EditorValue => ({ version: 1, blocks: blocks.map((block, index) => ({ id: `b${index}`, type: "paragraph", text: "", ...block })) as EditorBlock[] });
const find = (value: EditorValue, type: string, text?: string) => value.blocks.find((block) => block.type === type && (text === undefined || block.text === text));

describe("documents of the released editors", () => {
  test("the HTML this editor wrote before opens as the document it was", () => {
    const was = JSON.parse(read("old/native.json")) as EditorValue;
    const now = fromHTML(read("old/native.html"));
    // The old writer put a block of a later release out as a paragraph of its text.
    const last = was.blocks.length - 1;
    expect(plain(now.blocks.slice(0, last))).toEqual(plain(was.blocks.slice(0, last)));
    expect(now.blocks[last]).toMatchObject({ type: "paragraph", text: "later" });
  });
  test("the old JSON goes to HTML and Markdown and back as it was", () => {
    const was = JSON.parse(read("old/native.json")) as EditorValue;
    expect(plain(fromHTML(toHTML(was)))).toEqual(plain(was));
    expect(plain(fromMarkdown(toMarkdown(was)))).toEqual(plain(was));
  });
  test("what the web editor exported opens with what the reader used to drop", () => {
    const value = fromHTML(read("old/react-editor.html"));
    expect(find(value, "video")).toMatchObject({ src: "https://a.b/v.mp4" });
    expect(find(value, "embed")).toMatchObject({ src: "https://www.youtube.com/embed/x" });
    expect(value.blocks.filter((block) => block.type === "check").map((block) => block.checked)).toEqual([true, false]);
    expect(find(value, "code")).toMatchObject({ text: "let a = 1;\nb()", language: "js" });
    expect(find(value, "paragraph", "ind")).toMatchObject({ indent: 2 });
    expect(find(value, "number", "n")).toMatchObject({ startAt: 3 });
    expect(value.blocks[0]!.marks).toEqual(expect.arrayContaining([{ type: "sub", start: 12, end: 13 }, { type: "sup", start: 13, end: 14 }]));
    const table = find(value, "table")!.table!;
    expect(table).toMatchObject({ header: true, widths: [100, 200] });
    expect(table.rows[1]![0]).toMatchObject({ text: "m x", colSpan: 2, background: "#eeeeee" });
    expect(table.rows[2]![0]).toMatchObject({ text: "r", rowSpan: 2 });
    // The alternative text is not a caption.
    expect(find(value, "image")).toMatchObject({ text: "alt" });
    expect(find(value, "image")!.caption).toBeUndefined();
  });
});

describe("every field through HTML and Markdown", () => {
  const full = JSON.parse(read("native/full.json")) as EditorValue;
  test("the full document comes back from HTML", () => {
    expect(plain(fromHTML(toHTML(full)))).toEqual(plain(full));
    expect(plain(fromHTML(read("html/native.html")))).toEqual(plain(full));
  });
  test("the full document comes back from Markdown", () => {
    expect(plain(fromMarkdown(toMarkdown(full)))).toEqual(plain(full));
    expect(plain(fromMarkdown(read("native/full.md")))).toEqual(plain(full));
  });
  test.each([...files("html", /\.html$/), ...files("old", /\.html$/)])("%s is read the same after a save", (name) => {
    const value = fromHTML(read(name));
    expect(value.blocks.length).toBeGreaterThan(1);
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
  });
  test("text styles the web editor writes are marks", () => {
    const [block] = fromHTML('<p><span style="font-family: Georgia; font-size: 24px; text-transform: uppercase">abc</span> <sub>d</sub><span style="vertical-align: super">e</span></p>').blocks;
    expect(block!.marks).toEqual(expect.arrayContaining([
      { type: "font", value: "Georgia", start: 0, end: 3 }, { type: "size", value: "24px", start: 0, end: 3 }, { type: "case", value: "uppercase", start: 0, end: 3 },
      { type: "sub", start: 4, end: 5 }, { type: "sup", start: 5, end: 6 },
    ]));
    expect(toHTML(doc(block!))).toContain("<sub>d</sub><sup>e</sup>");
  });
  test("two comments on the same words both come back", () => {
    const marks: EditorMark[] = [{ type: "comment", id: "c1", start: 0, end: 4 }, { type: "comment", id: "c2", start: 2, end: 6 }];
    const value = doc({ text: "abcdef", marks });
    expect(fromHTML(toHTML(value)).blocks[0]!.marks).toEqual(marks);
    expect(fromMarkdown(toMarkdown(value)).blocks[0]!.marks).toEqual(marks);
  });
  test("a numbered list keeps where it starts, also after a nested item", () => {
    const value = doc({ type: "bullet", text: "a" }, { type: "bullet", text: "b", indent: 1 }, { type: "number", text: "n", startAt: 3 }, { type: "number", text: "m" });
    expect(toHTML(value)).toContain('<ol start="3">');
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
  });
  test("code keeps its line breaks, tabs and last empty line", () => {
    const value = doc({ type: "code", language: "ts", text: "a\n\tb\n" });
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
    // The web editor ends a line with a break element.
    expect(fromHTML('<pre data-language="js">a<br>b</pre>').blocks[0]).toMatchObject({ type: "code", text: "a\nb", language: "js" });
    expect(fromHTML('<pre><code class="language-js">a\nb\n</code></pre>').blocks[0]).toMatchObject({ text: "a\nb" });
  });
  test("a table keeps merged cells, cell color, alignment and column widths", () => {
    const cell = (text: string, more: object = {}) => ({ id: text, text, ...more });
    const value = doc({ type: "table", table: { header: true, widths: [80, 160], rows: [[cell("h"), cell("k")], [cell("wide", { colSpan: 2, background: "yellow", align: "center" }), cell("")], [cell("tall", { rowSpan: 2, header: true }), cell("x")], [cell(""), cell("y")]] } });
    expect(toHTML(value)).toContain('colspan="2"');
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
  });
  test("video, embed, file, formula, contents, tabs, steps and slides come back whole", () => {
    const value = doc(
      { type: "video", src: "https://example.org/v.mp4", poster: "https://example.org/p.jpg", text: "clip", caption: "cap", width: "wide", aspectRatio: 1.5 },
      { type: "embed", src: "https://example.org/e", text: "page", caption: "seen", width: "small", aspectRatio: 2 },
      { type: "file", src: "https://example.org/a.pdf", text: "a.pdf", bytes: 12 },
      { type: "math", text: "x^2" },
      { type: "toc" },
      { type: "tabs", items: [{ id: "t1", title: { text: "One" }, body: { text: "body", marks: [{ type: "bold", start: 0, end: 4 }] } }] },
      { type: "steps", items: [{ id: "s1", title: { text: "First" }, body: { text: "do" } }] },
      { type: "carousel", items: [{ id: "k1", image: { src: "https://example.org/1.png", alt: "one" } }] },
      { type: "toggle", text: "Q", group: "faq", collapsed: true },
    );
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
    expect(toHTML(value)).toContain("<video");
  });
  test("alignment is kept on text blocks", () => {
    const value = doc({ type: "h3", text: "h", align: "center" }, { type: "paragraph", text: "p", align: "right" }, { type: "quote", text: "one\ntwo", align: "center", marks: [{ type: "bold", start: 0, end: 3 }] }, { type: "callout", tone: "warning", text: "c", align: "justify" });
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    expect(plain(fromMarkdown(toMarkdown(value)))).toEqual(plain(value));
  });
  test("indent is kept on every kind of block", () => {
    const value = doc({ type: "h2", text: "h", indent: 1 }, { type: "quote", text: "q", indent: 2, align: "center" }, { type: "code", text: "c", indent: 1 }, { type: "divider", indent: 1 }, { type: "image", src: "https://example.org/a.png", indent: 2 }, { type: "paragraph", text: "p", indent: MAX_INDENT });
    expect(plain(fromHTML(toHTML(value)))).toEqual(plain(value));
    // The web editor writes indent as padding, 40 pixels a level.
    expect(fromHTML('<p style="padding-inline-start: 80px">x</p>').blocks[0]).toMatchObject({ indent: 2 });
  });
});

describe("what other editors and the release before wrote", () => {
  const full = JSON.parse(read("native/full.json")) as EditorValue;
  /** The types release 0.2 did not know and so wrote whole, as JSON. */
  const WHOLE = ["video", "file", "math", "toc", "tabs", "steps", "carousel"];
  const whole = (value: EditorValue) => plain(value.blocks.filter((block) => WHOLE.includes(block.type)));
  test("blocks release 0.2 wrote whole open as the blocks they are, from HTML and from Markdown", () => {
    expect(whole(full)).toHaveLength(7);
    expect(read("old/native-0.2.html")).toContain("data-block=\"{&quot;id&quot;:&quot;n30&quot;,&quot;type&quot;:&quot;video&quot;");
    expect(whole(fromHTML(read("old/native-0.2.html")))).toEqual(whole(full));
    expect(whole(fromMarkdown(read("old/native-0.2.md")))).toEqual(whole(full));
  });
  test("what was lost between editors comes back whole from HTML and Markdown", () => {
    const losses = JSON.parse(read("native/losses.json")) as EditorValue;
    expect(plain(fromHTML(toHTML(losses)))).toEqual(plain(losses));
    expect(plain(fromMarkdown(toMarkdown(losses)))).toEqual(plain(losses));
    expect(plain(fromHTML(read("html/native-losses.html")))).toEqual(plain(losses));
    // What the web editor wrote after reading that HTML.
    const web = fromHTML(read("html/react-editor-losses.html"));
    expect(find(web, "video")).toMatchObject({ poster: "https://example.org/p.jpg", indent: 2, align: "center", caption: "Watch" });
    expect(find(web, "image")).toMatchObject({ indent: 1, align: "end", aspectRatio: 2 });
    expect(web.blocks.filter((block) => block.type === "toggle").map((block) => [block.group, block.collapsed])).toEqual([["faq", true], ["faq", undefined]]);
    expect(web.blocks[1]!.marks).toEqual(expect.arrayContaining([
      { type: "mention", id: "7", trigger: "@", start: 4, end: 7 }, { type: "bold", start: 4, end: 7 }, { type: "italic", start: 12, end: 16 },
      { type: "math", value: "x^2", start: 23, end: 26 }, { type: "comment", id: "c1", start: 27, end: 30 },
    ]));
  });
  test("the rich editor's to-do list and picture", () => {
    const value = fromHTML(read("html/rich-editor.html"));
    expect(value.blocks.filter((block) => block.type === "check").map((block) => [block.text, block.checked])).toEqual([["done", true], ["open", false]]);
    expect(find(value, "image")!.aspectRatio).toBeCloseTo(320 / 180);
    expect(fromHTML('<ul data-type="checkbox"><li checked="">a</li><li>b</li></ul><ul><li checked>plain</li></ul>').blocks.map((block) => [block.type, block.checked])).toEqual([["check", true], ["check", false], ["bullet", undefined]]);
  });
  test("a picture states its shape on the tag itself", () => {
    const [image] = fromHTML('<img src="https://a.b/c.png" alt="a" data-aspect-ratio="2" width="10" height="10">').blocks;
    expect(image).toMatchObject({ type: "image", aspectRatio: 2 });
    expect(fromHTML('<img src="https://a.b/c.png" data-aspect-ratio="-1">').blocks[0]!.aspectRatio).toBeUndefined();
    expect(plain(fromHTML(toHTML(doc(image!))))).toEqual(plain(doc(image!)));
  });
});

describe("a block written whole is checked field by field", () => {
  const whole = (block: unknown) => `<div data-block="${JSON.stringify(block).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></div>`;
  const comment = (block: unknown) => `<!-- block:${JSON.stringify(block)} -->`;
  const hostile = [
    { type: "file", text: 7, src: "javascript:alert(1)", bytes: "many", indent: "3", align: "up", marks: "bold", source: { format: "exe", data: 1 }, data: [1] },
    { type: "video", src: "data:text/html,<script>1</script>", poster: "javascript:alert(2)", aspectRatio: -3, width: "huge", caption: { a: 1 } },
    { type: "embed", src: "/local", kind: 5, data: { url: "javascript:alert(3)", ok: 1 } },
    { type: "embed", src: "mailto:a@b.c" },
    { type: "math", text: "x", marks: [{ type: "link", start: 0, end: 1, href: "javascript:alert(4)" }, { type: "bold", start: "0", end: 1 }, null, { type: "bold", start: 0, end: 99 }] },
    { type: "tabs", items: [null, 3, { id: 9, title: "no", body: { text: "b", marks: [{ type: "link", start: 0, end: 1, href: "vbscript:x" }] }, image: { src: "javascript:alert(5)", alt: 4 } }, { id: "ok", title: { text: "T" }, image: { src: "https://a.b/i.png", aspectRatio: "2" } }] },
    { type: "steps", items: "none" },
    { type: "carousel", items: [{ id: "k", image: "x" }], table: { rows: "x" } },
    { type: "toc", indent: 99, checked: "yes", collapsed: 1, group: 2, startAt: "1", language: 3, tone: "loud" },
  ];
  test.each([["HTML", (block: unknown) => fromHTML(whole(block))], ["Markdown", (block: unknown) => fromMarkdown(comment(block))]] as const)("%s: a wrong kind of value or an unsafe address is left out", (_name, open) => {
    const blocks = hostile.map((block) => plain(open(block).blocks[0]!));
    expect(JSON.stringify(blocks)).not.toMatch(/javascript|vbscript|data:text|mailto/i);
    expect(blocks).toEqual([
      { type: "file", text: "" },
      { type: "video", text: "" },
      { type: "embed", text: "", data: { ok: 1 } },
      { type: "embed", text: "" },
      { type: "math", text: "x", marks: [{ type: "bold", start: 0, end: 1 }] },
      { type: "tabs", text: "", items: [{ body: { text: "b" } }, { title: { text: "T" }, image: { src: "https://a.b/i.png" } }] },
      { type: "steps", text: "" },
      { type: "carousel", text: "", items: [{}] },
      { type: "toc", text: "", indent: 7 },
    ]);
  });
  test("keys that name a prototype never reach the document", () => {
    const json = '{"type":"file","text":"f","__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"data":{"__proto__":{"polluted":true},"a":{"constructor":1,"b":2}},"items":[{"id":"i","__proto__":{"polluted":true}}],"source":{"format":"html","data":{"__proto__":{"polluted":1},"keep":1}}}';
    for (const value of [fromHTML(`<div data-block="${json.replace(/"/g, "&quot;")}"></div>`), fromMarkdown(`<!-- block:${json} -->`), fromHTML(`<div data-embed="poll" data-data="${json.replace(/"/g, "&quot;")}"></div>`)]) {
      const [block] = value.blocks;
      expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
      expect((block as { polluted?: boolean }).polluted).toBeUndefined();
      expect(Object.getPrototypeOf(block)).toBe(Object.prototype);
      expect(JSON.stringify(block)).not.toMatch(/__proto__|constructor|polluted/);
      if (block!.type === "file") expect(plain(block)).toEqual({ type: "file", text: "f", data: { a: { b: 2 } }, items: [{}], source: { format: "html", data: { keep: 1 } } });
    }
    expect(fromHTML('<div data-block="{&quot;type&quot;:&quot;__proto__&quot;}"></div><p>x</p>').blocks.map((block) => block.type)).toEqual(["paragraph"]);
  });
  test("a block of a later release still comes whole, without what could run", () => {
    const later = { type: "hologram", text: "h", width: "huge", depth: { z: 3, href: "javascript:alert(1)" }, src: "javascript:alert(2)", source: { format: "web", data: { loop: true } } };
    expect(plain(fromHTML(whole(later)).blocks[0])).toEqual({ type: "hologram", text: "h", width: "huge", depth: { z: 3 }, source: { format: "web", data: { loop: true } } });
  });
});

describe("addresses in what is read", () => {
  test("a video, a frame or a whole block with an unsafe address does not bring it in", () => {
    const html = '<video src="javascript:alert(1)" poster="javascript:alert(2)"></video><iframe src="javascript:alert(3)"></iframe><iframe src="data:text/html,<script>alert(4)</script>"></iframe>'
      + `<div data-block="${JSON.stringify({ type: "file", text: "f", src: "javascript:alert(5)" }).replace(/"/g, "&quot;")}"></div>`
      + `<div data-block="${JSON.stringify({ type: "carousel", items: [{ id: "k", image: { src: "vbscript:x" } }] }).replace(/"/g, "&quot;")}"></div><p>end</p>`;
    const value = fromHTML(html);
    expect(JSON.stringify(value)).not.toMatch(/javascript|vbscript|data:text/i);
    expect(toHTML(value)).not.toMatch(/javascript|vbscript|data:text|<script/i);
    expect(toMarkdown(value)).not.toMatch(/javascript|vbscript|data:text|<script/i);
    expect(value.blocks.at(-1)).toMatchObject({ text: "end" });
  });
  test("a frame is never written for an address that is not a web page", () => {
    const html = toHTML(doc({ type: "embed", src: "javascript:alert(1)" }, { type: "video", src: "javascript:alert(1)", poster: "javascript:alert(2)" }));
    expect(html).not.toMatch(/javascript|<iframe|<video/i);
  });
});

describe("marks for the new text styles", () => {
  test("two mentions side by side stay two", () => {
    const marks: EditorMark[] = [{ type: "mention", id: "1", trigger: "@", start: 0, end: 2 }, { type: "mention", id: "1", trigger: "@", start: 2, end: 4 }];
    expect(normalizeMarks(marks, 4)).toHaveLength(2);
  });
  test("a text has one font, one size and one case at a place", () => {
    const first = addMark<EditorText>({ text: "abcdef" }, { type: "size", value: "12px", start: 0, end: 4 });
    const { marks = [] } = addMark(first, { type: "size", value: "24px", start: 2, end: 6 });
    for (let at = 0; at < 6; at++) expect(marks.filter((mark) => mark.start <= at && mark.end > at)).toHaveLength(1);
    expect(marks).toEqual([{ type: "size", value: "12px", start: 0, end: 2 }, { type: "size", value: "24px", start: 2, end: 6 }]);
  });
  test("clearing formats takes the new ones too", () => {
    const unit = { text: "abcdef", marks: [{ type: "sub", start: 0, end: 6 }, { type: "sup", start: 0, end: 6 }, { type: "font", value: "Georgia", start: 0, end: 6 }, { type: "size", value: "24px", start: 0, end: 6 }, { type: "case", value: "uppercase", start: 0, end: 6 }, { type: "comment", id: "c", start: 0, end: 6 }] as EditorMark[] };
    expect(clearMarks(unit).marks ?? []).toEqual([{ type: "comment", id: "c", start: 0, end: 6 }]);
  });
});
