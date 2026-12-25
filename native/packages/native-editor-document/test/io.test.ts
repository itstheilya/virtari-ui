import { createBlock, MAX_INDENT, fromHTML, fromMarkdown, toHTML, toMarkdown, toPlainText, type EditorBlock, type EditorValue } from "../src";
import { decodeEntities, tokenizeHtml } from "../src/html-tokens";
import { isSafeLinkUrl, safeImageSource } from "../src/safe-url";

type Bare = Omit<EditorBlock, "id">;
const bare = (value: EditorValue): Bare[] => value.blocks.map(({ id: _id, table, ...rest }) => (table ? { ...rest, table: { ...table, rows: table.rows.map((row) => row.map(({ id: _cell, ...cell }) => cell)) } as never } : rest));
const cell = (text: string, marks?: EditorBlock["marks"]) => ({ id: text, text, ...(marks ? { marks } : null) });

/** One of everything the document can hold. */
const FULL: EditorValue = {
  version: 1,
  blocks: [
    createBlock("h1", { text: "Title", align: "center" }),
    createBlock("h4", { text: "Four" }),
    createBlock("h6", { text: "Six" }),
    createBlock("paragraph", { text: "Bold under blue lit @Ada note link code.", marks: [
      { type: "bold", start: 0, end: 4 }, { type: "underline", start: 5, end: 10 }, { type: "color", start: 11, end: 15, color: "blue" },
      { type: "highlight", start: 16, end: 19, color: "green" }, { type: "mention", start: 20, end: 24, id: "u1", trigger: "@" },
      { type: "comment", start: 25, end: 29, id: "t1" }, { type: "link", start: 30, end: 34, href: "https://virtari.dev/?a=1&b=2" }, { type: "code", start: 35, end: 39 },
    ] }),
    createBlock("paragraph", { text: "custom ink", marks: [{ type: "color", start: 0, end: 6, color: "#3366ff" }, { type: "highlight", start: 7, end: 10, color: "yellow" }] }),
    createBlock("paragraph", { text: "to the end", align: "end" }),
    createBlock("bullet", { text: "one" }),
    createBlock("bullet", { text: "nested", indent: 1 }),
    createBlock("number", { text: "deep a", indent: 2 }),
    createBlock("number", { text: "deep b", indent: 2 }),
    createBlock("check", { text: "done", indent: 1, checked: true }),
    createBlock("check", { text: "open", indent: 1, checked: false }),
    createBlock("bullet", { text: "two" }),
    createBlock("number", { text: "first" }),
    createBlock("number", { text: "second" }),
    createBlock("quote", { text: "Quoted", marks: [{ type: "italic", start: 0, end: 6 }] }),
    createBlock("callout", { text: "Careful now", tone: "warning" }),
    createBlock("toggle", { text: "More", marks: [{ type: "bold", start: 0, end: 4 }] }),
    createBlock("paragraph", { text: "inside", indent: 1 }),
    createBlock("bullet", { text: "inner item", indent: 1 }),
    createBlock("toggle", { text: "Closed", collapsed: true }),
    createBlock("paragraph", { text: "hidden", indent: 1 }),
    createBlock("code", { text: "const a = `x`;\n\n<b>not bold</b>", language: "ts" }),
    createBlock("divider"),
    createBlock("image", { text: "A chart", src: "https://virtari.dev/chart.png", caption: "Figure 1" }),
    createBlock("image", { text: "Small", src: "https://virtari.dev/s.png", width: "small" }),
    createBlock("table", { table: { header: true, rows: [[cell("Name"), cell("Role")], [cell("Ada", [{ type: "bold", start: 0, end: 3 }]), cell("a | b")]] } }),
    createBlock("embed", { kind: "poll", data: { question: "a > b?", options: ["yes", "no"] } }),
    createBlock("paragraph", { text: "# not a heading" }),
    createBlock("paragraph", { text: "1. not a list <u>not underlined</u> *plain* [x](y)" }),
  ],
};

describe("round trips", () => {
  test("Markdown writes and reads back every block and mark", () => {
    const markdown = toMarkdown(FULL);
    expect(bare(fromMarkdown(markdown))).toEqual(bare(FULL));
    expect(toMarkdown(fromMarkdown(markdown))).toBe(markdown);
  });
  test("HTML writes and reads back every block and mark", () => {
    const html = toHTML(FULL);
    expect(bare(fromHTML(html))).toEqual(bare(FULL));
    expect(toHTML(fromHTML(html))).toBe(html);
  });
  test("Markdown is Markdown where Markdown can say it", () => {
    const markdown = toMarkdown(FULL);
    expect(markdown).toContain("#### Four");
    expect(markdown).toContain("- one\n    - nested\n        1. deep a\n        2. deep b\n    - [x] done\n    - [ ] open\n- two\n1. first\n2. second");
    expect(markdown).toContain("| Name | Role |\n| --- | --- |\n| **Ada** | a \\| b |");
    expect(markdown).toContain("> [!WARNING]\n> Careful now");
    expect(markdown).toContain("<h1 align=\"center\">Title</h1>");
    expect(markdown).toContain("![A chart](https://virtari.dev/chart.png \"Figure 1\")");
    expect(markdown).toContain("\\# not a heading");
  });
  test("a table without titles, and plain text", () => {
    const plain: EditorValue = { version: 1, blocks: [createBlock("table", { table: { rows: [[cell("a"), cell("b")], [cell("c"), cell("d")]] } })] };
    expect(bare(fromMarkdown(toMarkdown(plain)))).toEqual(bare(plain));
    expect(bare(fromHTML(toHTML(plain)))).toEqual(bare(plain));
    expect(toPlainText(FULL).split("\n").slice(0, 4)).toEqual(["Title", "Four", "Six", "Bold under blue lit @Ada note link code."]);
  });
  test("an old document without the new fields is written as before", () => {
    const old: EditorValue = { version: 1, blocks: [{ id: "a", type: "h2", text: "Old" }, { id: "b", type: "bullet", text: "item", marks: [{ type: "bold", start: 0, end: 4 }] }, { id: "c", type: "image", text: "pic", src: "https://x.dev/p.png" }] };
    expect(toMarkdown(old)).toBe("## Old\n\n- **item**\n\n![pic](https://x.dev/p.png)");
    expect(fromMarkdown(toMarkdown(old)).version).toBe(1);
  });
});

describe("reading what others write", () => {
  test("common HTML: nested lists, task lists, styled spans, tables with th, figures, line breaks", () => {
    expect(bare(fromHTML(`
      <h2 style="text-align: right">Head</h2>
      <p>One<br>Two <span style="font-weight: 700; color: rgb(220, 38, 38)">red bold</span> <font color="#00ff00">green</font></p>
      <ul><li>a<ul><li>b</li></ul></li><li class="task-list-item"><input type="checkbox" checked> done</li></ul>
      <ol><li><p>one</p><p>more</p></li></ol>
      <table><tr><th>H</th></tr><tr><td>x<br>y</td></tr></table>
      <figure><img src="/a.png" alt="A" width="200" height="100"><figcaption>Cap</figcaption></figure>
      <pre><code class="language-js">a &lt; b\n  c</code></pre>
      <details><summary>Sum</summary><p>body</p></details>
    `))).toEqual([
      { type: "h2", text: "Head", align: "right" },
      { type: "paragraph", text: "One" },
      { type: "paragraph", text: "Two red bold green", marks: [{ type: "bold", start: 4, end: 12 }, { type: "color", color: "#dc2626", start: 4, end: 12 }, { type: "color", color: "#00ff00", start: 13, end: 18 }] },
      { type: "bullet", text: "a" },
      { type: "bullet", text: "b", indent: 1 },
      { type: "check", text: "done", checked: true },
      { type: "number", text: "one" },
      { type: "paragraph", text: "more", indent: 1 },
      { type: "table", text: "", table: { header: true, rows: [[{ text: "H" }], [{ text: "x\ny" }]] } },
      { type: "image", text: "A", src: "/a.png", aspectRatio: 2, caption: "Cap" },
      { type: "code", text: "a < b\n  c", language: "js" },
      { type: "toggle", text: "Sum", collapsed: true },
      { type: "paragraph", text: "body", indent: 1 },
    ]);
  });
  test("common Markdown: two-space nesting, setext-free headings, code spans with backticks, HTML blocks", () => {
    expect(bare(fromMarkdown("- a\n  - b\n    - c\n- d\n\n1) one\n   - under\n\nuse `` a`b `` here\n\n~~~\nfenced\n~~~\n\n<p align=\"center\">mid <b>bold</b></p>"))).toEqual([
      { type: "bullet", text: "a" }, { type: "bullet", text: "b", indent: 1 }, { type: "bullet", text: "c", indent: 2 }, { type: "bullet", text: "d" },
      { type: "number", text: "one" }, { type: "bullet", text: "under", indent: 1 },
      { type: "paragraph", text: "use a`b here", marks: [{ type: "code", start: 4, end: 7 }] },
      { type: "code", text: "fenced" },
      { type: "paragraph", text: "mid bold", align: "center", marks: [{ type: "bold", start: 4, end: 8 }] },
    ]);
  });
});

describe("hostile input", () => {
  const text = (value: EditorValue) => JSON.stringify(value);
  test("scripts, styles, frames and handlers never reach the document", () => {
    const value = fromHTML(`<p onclick="alert(1)">Hi<script>alert("x")</script><style>p{}</style><iframe src="https://evil"></iframe><img src=x onerror="alert(2)"></p><SCRIPT>bad()</SCRIPT><svg onload=alert(3)><text>t</text></svg><object data="x"></object>after`);
    expect(text(value)).not.toMatch(/alert|script|onerror|onclick|iframe|bad\(|onload/i);
    expect(toPlainText(value)).toBe("Hi\nafter");
    expect(value.blocks.filter((block) => block.type === "image").map((block) => block.src)).toEqual(["x"]);
  });
  test("an unclosed script swallows the rest and an unclosed tag does not hang", () => {
    expect(toPlainText(fromHTML("<p>safe</p><script>alert(1)"))).toBe("safe");
    expect(toPlainText(fromHTML("<p>a<b>b<i>c"))).toBe("abc");
    expect(toPlainText(fromHTML("</p></div></b>x<"))).toBe("x<");
    expect(toPlainText(fromHTML("<a href=\"x\" <b>q</b>"))).toBe("q");
  });
  test("unsafe addresses are dropped on the way in and on the way out", () => {
    for (const href of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "java\tscript:alert(1)", "&#106;avascript:alert(1)", "data:text/html,<script>1</script>", "vbscript:x", "file:///etc/passwd"]) {
      expect(fromHTML(`<a href="${href}">x</a>`).blocks[0]!.marks).toBeUndefined();
    }
    expect(fromMarkdown("[x](javascript:alert(1))").blocks[0]!.marks).toBeUndefined();
    expect(fromMarkdown("![x](javascript:alert(1))").blocks.some((block) => block.type === "image")).toBe(false);
    expect(fromHTML("<img src=\"data:text/html;base64,AAAA\">").blocks.some((block) => block.type === "image")).toBe(false);
    expect(fromHTML("<img src=\"data:image/png;base64,AAAA\">").blocks[0]).toMatchObject({ type: "image" });
    const stored: EditorValue = { version: 1, blocks: [
      { id: "a", type: "paragraph", text: "x", marks: [{ type: "link", start: 0, end: 1, href: "javascript:alert(1)" }] },
      { id: "b", type: "image", text: "\"><script>1</script>", src: "javascript:alert(1)" },
      { id: "c", type: "paragraph", text: "<img src=x onerror=alert(1)> & \"quotes\"", marks: [{ type: "color", start: 0, end: 4, color: "red;background:url(javascript:1)" }] },
      { id: "d", type: "embed", text: "", kind: "\"><script>", data: { a: "</div><script>alert(1)</script>" } },
    ] };
    const html = toHTML(stored);
    expect(html).not.toMatch(/<script|javascript:|<img src=x/);
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt; &amp; &quot;quotes&quot;");
    expect(toMarkdown(stored)).not.toMatch(/<script>alert/);
    expect(isSafeLinkUrl("/relative") && isSafeLinkUrl("#top") && isSafeLinkUrl("mailto:a@b.c") && isSafeLinkUrl("tel:+1")).toBe(true);
    expect(safeImageSource(" https://x.dev/a.png ")).toBe("https://x.dev/a.png");
  });
  test("entities decode once and never into markup or control characters", () => {
    expect(decodeEntities("&lt;b&gt; &amp;lt; &#x41;&#66; &nbsp;&unknown; &#0;&#xD800;&#99999999;")).toBe("<b> &lt; AB \u00a0&unknown; ");
    expect(toPlainText(fromHTML("&lt;script&gt;alert(1)&lt;/script&gt;"))).toBe("<script>alert(1)</script>");
    expect(tokenizeHtml("<a title=\"a > b\" href='x'>").at(0)).toMatchObject({ type: "open", tag: "a", attrs: { title: "a > b", href: "x" } });
  });
  test("deep nesting and long input finish quickly", () => {
    const deep = `${"<div><ul><li>".repeat(2000)}x${"</li></ul></div>".repeat(2000)}`;
    const started = Date.now();
    const value = fromHTML(deep);
    expect(value.blocks[0]).toMatchObject({ text: "x", indent: MAX_INDENT });
    const long = fromMarkdown(`${"*".repeat(5000)} ${"[".repeat(3000)} ${"<span>".repeat(3000)}\n${"> ".repeat(2000)}q\n${"| a ".repeat(500)}|\n${"| --- ".repeat(500)}|`);
    expect(long.blocks.length).toBeGreaterThan(0);
    expect(Date.now() - started).toBeLessThan(3000);
  });
  test("Markdown with broken structure still gives a document", () => {
    expect(bare(fromMarkdown("```\nnever closed"))).toEqual([{ type: "code", text: "never closed" }]);
    expect(bare(fromMarkdown("<details>\n<summary>S</summary>\n\nno end"))).toEqual([{ type: "toggle", text: "S", collapsed: true }, { type: "paragraph", text: "no end", indent: 1 }]);
    expect(bare(fromMarkdown("<!-- embed:poll {broken -->"))).toEqual([{ type: "embed", text: "", kind: "poll" }]);
    expect(bare(fromMarkdown("| a |\n| - |"))).toEqual([{ type: "table", text: "", table: { header: true, rows: [[{ text: "a" }]] } }]);
    expect(bare(fromMarkdown("[a](%E0%A4%A)"))).toEqual([{ type: "paragraph", text: "a", marks: [{ type: "link", start: 0, end: 1, href: "%E0%A4%A" }] }]);
  });
});
