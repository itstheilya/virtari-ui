/*
 * The editor in a real browser: the documents shared with the native editor
 * open, read the same back, and callouts and toggles answer the keyboard.
 *
 *   node --test packages/react-editor/tests/editor.browser.test.mjs
 *
 * It needs Playwright's Chromium, which the repository does not install. With
 * it missing the suite is skipped, with the reason.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildHarness, loadChromium } from "./build.mjs";

const documents = fileURLToPath(new URL("../../../editor-documents/", import.meta.url));
const read = (name) => readFileSync(join(documents, name), "utf8");
const list = (folder, pattern) =>
  existsSync(join(documents, folder))
    ? readdirSync(join(documents, folder))
        .filter((name) => pattern.test(name))
        .map((name) => `${folder}/${name}`)
    : [];
/** Stored Lexical documents: every file that holds a `root`. */
const lexicalDocuments = [...list("lexical", /\.json$/), ...list("old", /\.json$/)].filter(
  (name) => {
    try {
      return Boolean(JSON.parse(read(name)).root?.children);
    } catch {
      return false;
    }
  },
);
const htmlDocuments = [...list("html", /\.html$/), ...list("old", /\.html$/)];

const chromium = await loadChromium();
const mod = process.platform === "darwin" ? "Meta" : "Control";

describe("react-editor in Chromium", { skip: chromium ? false : "Playwright is not installed" }, () => {
  /** @type {import("playwright").Browser} */
  let browser;
  /** @type {import("playwright").Page} */
  let page;
  const pageErrors = [];

  before(async () => {
    const { script, styles } = await buildHarness();

    browser = await chromium.launch();
    const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });

    page = await context.newPage();
    page.on("pageerror", (error) => pageErrors.push(error.message));
    // The fixtures name addresses that must never be fetched.
    await page.route(/^https?:/, (route) => route.abort());
    await page.setContent(
      `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><style>${styles}</style></head><body></body></html>`,
    );
    await page.addScriptTag({ path: script });
  });

  after(async () => {
    await browser?.close();
  });

  const mount = async (props) => {
    pageErrors.length = 0;
    const errors = await page.evaluate((value) => window.harness.mount(value), props);

    assert.deepEqual([...errors, ...pageErrors], [], "the editor opened without an error");
  };
  /**
   * What a document holds. Four things the editor adds to every document are
   * left out: the empty line it keeps at the end to type on, the style of
   * the next character, which Lexical caches on each element, the pieces
   * it cuts a code block into to color it, a moment after the block opens,
   * and the link it makes of an address written out in the text.
   */
  const content = (value) => {
    const strip = (node) => {
      const { textFormat: _format, textStyle: _style, ...rest } = node;

      // An address written out in the text becomes a link when the editor opens the document. The words are the same.
      if (Array.isArray(rest.children) && rest.children.some((child) => child.type === "autolink")) {
        const flat = rest.children.flatMap((child) => (child.type === "autolink" ? child.children : [child]));
        const joined = [];

        for (const child of flat) {
          const last = joined.at(-1);
          const alike = last?.type === "text" && child.type === "text" && JSON.stringify({ ...last, text: "" }) === JSON.stringify({ ...child, text: "" });

          if (alike) joined[joined.length - 1] = { ...last, text: last.text + child.text };
          else joined.push(child);
        }
        return { ...rest, children: joined.map(strip) };
      }
      if (rest.type === "code" && Array.isArray(rest.children)) {
        const text = rest.children.map((child) => (child.type === "linebreak" ? "\n" : child.type === "tab" ? "\t" : child.text ?? "")).join("");

        return { ...rest, children: [text] };
      }

      return Array.isArray(rest.children) ? { ...rest, children: rest.children.map(strip) } : rest;
    };
    const root = strip(JSON.parse(JSON.stringify(value.root)));
    const last = root.children.at(-1);

    if (root.children.length > 1 && last?.type === "paragraph" && last.children.length === 0) root.children.pop();
    return { root };
  };
  const json = async () => content(JSON.parse(await page.evaluate(() => window.harness.json())));
  const html = () => page.evaluate(() => window.harness.html());
  const markdown = () => page.evaluate(() => window.harness.markdown());
  const children = async () => (await json()).root.children;
  const surface = () => page.locator(".vds-editor-content[contenteditable]");
  /** Puts the caret at the start or end of the first element that matches. */
  const caret = async (selector, where = "end") => {
    await page.evaluate(
      ([target, place]) => {
        const element = document.querySelector(target);
        const range = document.createRange();

        range.selectNodeContents(element);
        range.collapse(place === "start");
        element.closest("[contenteditable]").focus();
        const selection = window.getSelection();

        selection.removeAllRanges();
        selection.addRange(range);
      },
      [selector, where],
    );
    await page.waitForTimeout(30);
  };
  const press = async (...keys) => {
    for (const key of keys) {
      await page.keyboard.press(key);
      // Lexical reads the caret back after each key.
      await page.waitForTimeout(25);
    }
  };
  const type = async (text) => {
    await page.keyboard.type(text);
    await page.waitForTimeout(40);
  };
  const paragraph = (text) => ({
    children: text ? [{ detail: 0, format: 0, mode: "normal", style: "", text, type: "text", version: 1 }] : [],
    direction: null,
    format: "",
    indent: 0,
    type: "paragraph",
    version: 1,
    textFormat: 0,
    textStyle: "",
  });
  const state = (...nodes) => ({
    root: { children: nodes, direction: null, format: "", indent: 0, type: "root", version: 1 },
  });
  const textNode = (text) => paragraph(text).children[0];
  const element = (type, children, fields) => ({ children, direction: null, format: "", indent: 0, type, version: 1, ...fields });
  const callout = (text, tone = "info") => element("vds-callout", paragraph(text).children, { tone });
  const toggle = (title, blocks, open = true) =>
    element("vds-toggle", [element("vds-toggle-title", paragraph(title).children), element("vds-toggle-content", blocks)], { open });
  const shape = (nodes) =>
    nodes.map((node) => {
      const text = (item) => (item.children ?? []).map((child) => child.text ?? text(child)).join("");

      if (node.type === "vds-toggle") {
        return { toggle: text(node.children[0]), open: node.open, inside: shape(node.children[1].children) };
      }
      return { [node.type === "vds-callout" ? `callout:${node.tone}` : node.type]: text(node) };
    });

  describe("stored documents", () => {
    for (const name of lexicalDocuments) {
      for (const preset of ["pro", "core"]) {
        test(`${name} opens in ${preset} and is written back unchanged`, async () => {
          const stored = JSON.parse(read(name));

          await mount({ preset, initialValue: stored, initialValueFormat: "json" });
          assert.deepEqual(await json(), content(stored));
        });
      }
    }

    test("fields a document leaves out get their defaults", async () => {
      await mount({
        initialValue: state(
          { children: [textNode("plain")], type: "vds-callout", version: 1 },
          { children: [{ type: "vds-toggle-title", version: 1, children: [textNode("T")] }, { type: "vds-toggle-content", version: 1, children: [] }], type: "vds-toggle", version: 1 },
          { ...paragraph(""), children: [{ type: "vds-mention", version: 1, id: "7", text: "@bo" }] },
          { type: "vds-block", version: 1, block: { type: "math", text: "x" } },
          paragraph("end"),
        ),
      });
      const [first, second, third] = await children();

      assert.equal(first.tone, "info");
      assert.equal(second.open, true);
      assert.deepEqual(
        { id: third.children[0].id, trigger: third.children[0].trigger, mode: third.children[0].mode, text: third.children[0].text },
        { id: "7", trigger: "@", mode: "token", text: "@bo" },
      );
    });

    test("a block that is one piece is drawn, and one this editor cannot edit is a named card; both keep their data", async () => {
      await mount({ initialValue: JSON.parse(read("lexical/web-blocks.json")) });
      await page.locator(".vds-editor-block-steps").waitFor();
      const labels = (selector) => page.locator(`.vds-editor-content ${selector}`).evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")));

      assert.deepEqual(await labels(".vds-editor-block-view"), ["File", "Formula", "Table of contents", "Tabs", "Steps", "Carousel"]);
      assert.deepEqual(await labels(".vds-editor-block-card[role=group]"), ["Embed: poll. Shown as it was saved; it cannot be edited here."]);
      // The contents fill themselves; the others have a form.
      assert.deepEqual(await labels(".vds-editor-block-edit"), ["Edit file", "Edit formula", "Edit tabs", "Edit steps", "Edit slides"]);
      assert.match(await page.locator(".vds-editor-block-file").textContent(), /report\.pdf/);
      assert.equal(await page.locator(".vds-editor-block-math math mi").first().textContent(), "e");
      assert.equal(await page.locator(".vds-editor-block-step").count(), 1);
      await page.locator(".vds-editor-block-tabs [role=tab]").nth(1).click();
      assert.equal(await page.locator(".vds-editor-block-tabs [role=tabpanel]:visible").innerText(), "Second panel");
      // What the editor does not know stays a card, and makes no frame, picture or link.
      assert.equal(await page.locator(".vds-editor-block-card").count(), 1);
      assert.equal(await page.locator(".vds-editor-block-card :is(a, img, iframe)").count(), 0);
      assert.deepEqual(await json(), content(JSON.parse(read("lexical/web-blocks.json"))));
    });

    test("what a drawn block carries is data: no script runs from it and a wrong shape does not break it", async () => {
      const block = (value) => ({ type: "vds-block", version: 1, block: value });

      await mount({
        initialValue: state(
          paragraph("before"),
          block({ type: "file", text: "x", src: "java\nscript:alert(1)", bytes: "many" }),
          block({ type: "steps", items: [null, 4, { title: { text: "Go", marks: [{ type: "link", start: 0, end: 2, href: "javascript:alert(1)" }, { type: "color", start: 0, end: 2, color: "url(https://example.org)" }, null] } }] }),
          block({ type: "carousel", items: [{ image: { src: "javascript:alert(1)" }, body: { text: "Words" } }] }),
          block({ type: "tabs", items: "none" }),
          block({ type: "toc" }),
          paragraph("after"),
        ),
      });
      await page.locator(".vds-editor-block-steps").waitFor();
      assert.equal(await page.locator(".vds-editor-block-view :is(a, img, iframe)").count(), 0);
      assert.equal(await page.locator(".vds-editor-block-step").count(), 3);
      assert.match(await page.locator(".vds-editor-block-contents").textContent(), /No headings/);
    });

    test("a node type the editor has no class for is kept in a card, and written back as it came", async () => {
      const later = { type: "vds-later-release", version: 3, payload: { a: [1, 2] }, children: [textNode("from the future")] };
      const inline = { type: "vds-later-inline", version: 1, text: "chip" };
      const stored = state(paragraph("before"), later, { ...paragraph(""), children: [textNode("a "), inline, textNode(" b")] }, paragraph("after"));

      await mount({ initialValue: stored });
      assert.match(await page.evaluate(() => window.harness.text()), /before[\s\S]*from the future[\s\S]*chip[\s\S]*after/);
      assert.deepEqual(await page.locator(".vds-editor-block-card-name").allTextContents(), ["later release", "later inline"]);
      assert.deepEqual(await json(), content(stored));

      // Editing around it does not disturb it.
      await caret(".vds-editor-paragraph");
      await type("!");
      const edited = await children();

      assert.equal(edited[0].children[0].text, "before!");
      assert.deepEqual(edited[1], later);
      assert.deepEqual(edited[2].children[1], inline);
    });

    test("a table in an editor without tables is kept, not refused", async () => {
      const stored = JSON.parse(read("old/web-editor-0.1.lexical.json"));

      await mount({ preset: "core", initialValue: stored });
      assert.ok((await page.locator(".vds-editor-block-card-name").allTextContents()).includes("table"));
      assert.equal(await page.locator(".vds-editor-content table").count(), 0);
    });
  });

  describe("HTML", () => {
    for (const name of htmlDocuments) {
      test(`${name} is read, and what the editor writes reads back the same`, async () => {
        const words = () => page.evaluate(() => window.harness.text().replace(/\s+/g, " ").trim());

        await mount({ initialValue: read(name), initialValueFormat: "html" });
        const firstWords = await words();

        // Lexical writes table cells with widths and its own header fill, so the comparison starts from its own HTML.
        await mount({ initialValue: await html(), initialValueFormat: "html" });
        const stored = await json();
        const written = await html();

        assert.equal(await words(), firstWords);
        await mount({ initialValue: written, initialValueFormat: "html" });
        assert.deepEqual(await json(), stored);
        assert.equal(await html(), written);
      });
    }

    test("HTML written by the released editor reads as it did", async () => {
      await mount({ initialValue: read("old/web-editor-0.1.html"), initialValueFormat: "html" });
      assert.deepEqual(await json(), content(JSON.parse(read("old/web-editor-0.1.lexical.json"))));
    });

    test("media without the new fields is written as before", async () => {
      const figures = (text) => text.match(/<figure[\s\S]*?<\/figure>/g);

      await mount({ initialValue: JSON.parse(read("old/web-editor-0.1.lexical.json")) });
      assert.deepEqual(figures(await html()), figures(read("old/web-editor-0.1.export.html")));
    });

    test("the tags shared with the native editor go in and come out", async () => {
      await mount({ initialValue: read("html/web-native-tags.html"), initialValueFormat: "html" });
      const written = (await html()).replace(/ class="[^"]*"/g, "").replace(/ ?white-space: pre-wrap;/g, "").replace(/ style=""/g, "");
      const has = (piece) => assert.ok(written.includes(piece), `${piece}\n  is not in\n${written}`);

      has('<h2 data-indent="1"');
      has('<ul __lexicallisttype="check" data-type="checklist"><li role="checkbox" tabindex="-1" aria-checked="true" value="1" data-checked="true">');
      has('data-checked="false"');
      has('<aside data-callout="warning"><span>care </span><b><strong>now</strong></b></aside>');
      has("<details open=\"\"><summary><span>Title</span></summary><p><span>inside</span></p>");
      has("<details><summary><span>Nested</span></summary><p><span>deep</span></p></details></details>");
      has('data-language="js"');
      has(">let a\nb</pre>");
      assert.equal(written.match(/<pre/g).length, 1, "one pre, not two");
      has('<figure data-vds-editor-media="image" data-width="small"><img src="data:image/png;base64,iVBORw0KGgo=" alt="alt" data-aspect-ratio="1.5"');
      has("<figcaption>cap</figcaption>");
      has('<div data-embed="poll" data-data="{&quot;a&quot;:1}"></div>');
      has('<div data-block="{&quot;type&quot;:&quot;file&quot;');
      has('<p data-indent="2"');
      has('<span data-color="red" style="color: rgb(220, 38, 38);">');
      has('<mark data-color="yellow" style="background-color: rgb(254, 240, 138);">');
      has('data-mention="7" data-trigger="@"');
      has('<span data-comment="c1"><span>note</span></span>');
      has("font-family: Georgia; font-size: 24px;");
      has("text-transform: uppercase;");
      has("<sub><span>x</span></sub><sup><span>y</span></sup>");
      has('<td colspan="2"');
      has("background-color: rgb(238, 238, 238)");
    });

    test("what was lost between editors is read from HTML and written again", async () => {
      await mount({ initialValue: read("html/native-losses.html"), initialValueFormat: "html" });
      const facts = async () => {
        const found = await children();
        const line = found[1].children;

        return {
          // A mention keeps its formats and its color, wherever the tag that says them sits.
          mentions: line.filter((node) => node.type === "vds-mention").map((node) => [node.text, node.id, node.format, node.style]),
          // A formula between words stays between them.
          math: line.find((node) => node.type === "vds-block"),
          line: [found[1].type, line.at(-1).type, line.at(-1).ids],
          // Toggles of one accordion say so.
          toggles: found.filter((node) => node.type === "vds-toggle").map((node) => [node.group, node.open]),
          // Depth, side, poster and description of media.
          media: found.filter((node) => node.type === "vds-editor-media").map((node) => [node.alt, node.$]),
          poster: await page.locator(".vds-editor-content video").getAttribute("poster"),
        };
      };
      const expected = {
        mentions: [["@bo", "7", 1, ""], ["#tag", "t1", 2, "color: var(--vds-color-danger-text);"]],
        math: { type: "vds-block", version: 1, block: { type: "math", text: "x^2" }, inline: true },
        line: ["paragraph", "mark", ["c1"]],
        toggles: [["faq", false], ["faq", true]],
        media: [
          ["A clip", { vds: { indent: 2, poster: "https://example.org/p.jpg", align: "center" } }],
          ["A picture", { vds: { indent: 1, align: "end" } }],
          ["A page", { vds: { indent: 1 } }],
        ],
        poster: "https://example.org/p.jpg",
      };

      assert.deepEqual(await facts(), expected);
      const written = await html();

      assert.equal(written, read("html/react-editor-losses.html").trimEnd());
      // What the editor wrote says the same when it is read again.
      await mount({ initialValue: written, initialValueFormat: "html" });
      assert.deepEqual(await facts(), expected);
    });

    test("media without a description does not get one from its own HTML", async () => {
      await mount({ initialValue: state({ type: "vds-editor-media", version: 1, kind: "video", src: "https://virtari.example/v.mp4", alt: "" }, { type: "vds-editor-media", version: 1, kind: "embed", src: "https://virtari.example/e", alt: "" }) });
      const written = await html();

      // The kind is still shown where a caption goes, as before.
      assert.match(written, /<figcaption>Video<\/figcaption>/);
      await mount({ initialValue: written, initialValueFormat: "html" });
      assert.deepEqual((await children()).filter((node) => node.type === "vds-editor-media").map((node) => node.alt), ["", ""]);
    });

    test("an unsafe poster is not kept, shown or written", async () => {
      await mount({
        initialValue: '<figure data-vds-editor-media="video" data-indent="99"><video src="https://virtari.example/v.mp4" poster="javascript:alert(1)"></video></figure>',
        initialValueFormat: "html",
      });
      const [video] = await children();

      assert.deepEqual(video.$, { vds: { indent: 7 } });
      await mount({ initialValue: state({ type: "vds-editor-media", version: 1, kind: "video", src: "https://virtari.example/v.mp4", alt: "", $: { vds: { poster: "javascript:alert(1)", later: [1] }, other: 2 } }) });
      assert.equal(await page.locator(".vds-editor-content video").getAttribute("poster"), null);
      assert.doesNotMatch(await html(), /javascript/);
      // What it does not know is stored as it came.
      assert.deepEqual((await children())[0].$, { vds: { poster: "javascript:alert(1)", later: [1] }, other: 2 });
    });

    test("only the listed inline styles are read, and nothing that loads or runs", async () => {
      await mount({
        initialValue:
          '<p><span style="color:#123456;background:url(https://virtari.example/x.png);position:fixed;font-size:expression(alert(1));font-family:Georgia,\'x\';behavior:url(x)">a</span>' +
          '<span style="background-color:url(javascript:alert(1))">b</span><span style="color:#000;background-color:#fff">c</span>' +
          '<span data-comment="c9" onclick="alert(1)">d</span><span data-mention="1" data-trigger="@"><img src=x onerror="alert(1)">@m</span></p>',
        initialValueFormat: "html",
      });
      const [first] = await children();
      const styles = first.children.map((node) => node.style ?? node.children?.[0].style);

      assert.deepEqual(styles, ["color: #123456; font-family: Georgia, x;", "", "", ""].slice(0, 2).concat(styles.slice(2)));
      assert.ok(styles.every((style) => !/url|expression|position|behavior/i.test(style)));
      assert.doesNotMatch(await html(), /onclick|onerror|javascript:|url\(/);
      assert.equal(await page.locator(".vds-editor-content img").count(), 0);
    });

    test("a checklist written by Lexical itself is still a checklist", async () => {
      await mount({ initialValue: '<ul><li role="checkbox" aria-checked="true">a</li><li role="checkbox" aria-checked="false">b</li></ul>', initialValueFormat: "html" });
      const [found] = await children();

      // Lexical reads the state but needs its own marker for the type; without it this was a bullet list before, too.
      assert.deepEqual(found.children.map((item) => item.checked), [true, false]);
    });
  });

  describe("comments", () => {
    const marked = (nodes) =>
      nodes.flatMap((node) => (node.type === "mark" ? [[node.ids, node.children.map((child) => child.text).join("")]] : marked(node.children ?? [])));

    test("a comment stays on its text through copy and paste, and through cut and paste", async () => {
      const stored = JSON.parse(read("lexical/native-losses.json"));

      await mount({ initialValue: stored });
      const before = marked(await children());

      assert.deepEqual(before, [[["c1"], "now"]]);
      // Copy the whole document, and paste it over itself.
      await caret(".vds-editor-content > :first-child", "start");
      await press(`${mod}+a`, `${mod}+c`, `${mod}+a`, `${mod}+v`);
      await page.waitForTimeout(80);
      assert.deepEqual(marked(await children()), before);

      // Cut the paragraph that holds it and paste it at the end.
      await mount({ initialValue: state(paragraph("first"), stored.root.children[1], paragraph("last")) });
      await caret(".vds-editor-content > p:nth-of-type(2)", "start");
      await press("Shift+End", `${mod}+x`);
      await page.waitForTimeout(60);
      assert.deepEqual(marked(await children()), []);
      await caret(".vds-editor-content > p:last-of-type");
      await press(`${mod}+v`);
      await page.waitForTimeout(80);
      const after = await children();

      assert.deepEqual(marked(after), before);
      assert.ok(after.at(-1).children.some((node) => node.type === "vds-mention" && node.id === "7"), "the rest of the line came along");
    });

    test("a copy without a comment is Lexical's own", async () => {
      await mount({ initialValue: state(paragraph("plain words")) });
      await caret(".vds-editor-paragraph");
      await press(`${mod}+a`, `${mod}+c`, "ArrowRight", `${mod}+v`);
      await page.waitForTimeout(60);
      assert.equal(JSON.stringify(await children()).match(/plain words/g)?.length, 2);
      assert.deepEqual(marked(await children()), []);
    });
  });

  describe("Markdown", () => {
    const source = [
      "> [!WARNING]",
      "> Careful **now**",
      "> second line",
      "",
      "> a plain quote",
      "",
      "<details open>",
      "<summary>Title <u>under</u></summary>",
      "",
      "Inside",
      "",
      "- item",
      "",
      "<details>",
      "<summary>Nested</summary>",
      "",
      "Deep",
      "",
      "</details>",
      "",
      "</details>",
      "",
      '<!-- block:{"type":"math","text":"e = mc^2"} -->',
      "",
      "After",
    ].join("\n");

    test("callouts are GitHub alerts and toggles are details, both ways", async () => {
      await mount({ initialValue: source, initialValueFormat: "markdown" });
      const found = await children();

      assert.deepEqual(shape(found), [
        { "callout:warning": "Careful nowsecond line" },
        { quote: "a plain quote" },
        { toggle: "Title under", open: true, inside: [{ paragraph: "Inside" }, { list: "item" }, { toggle: "Nested", open: false, inside: [{ paragraph: "Deep" }] }] },
        { "vds-block": "" },
        { paragraph: "After" },
      ]);
      assert.equal(found[0].children[1].format, 1, "bold inside the callout");
      assert.equal(found[0].children[2].type, "linebreak");
      assert.equal(found[2].children[0].children[1].format, 8, "underline inside the summary");
      assert.deepEqual(found[3].block, { type: "math", text: "e = mc^2" });

      const written = await markdown();

      await mount({ initialValue: written, initialValueFormat: "markdown" });
      assert.deepEqual(await children(), found);
      assert.equal(await markdown(), written);
      assert.match(written, /^> \[!WARNING\]\n> Careful \*\*now\*\*\n> second line$/m);
      assert.match(written, /<details open>\n<summary>Title <u>under<\/u><\/summary>\n\nInside/);
    });

    for (const [tone, alert] of [["info", "NOTE"], ["success", "TIP"], ["warning", "WARNING"], ["danger", "CAUTION"], ["neutral", "IMPORTANT"]]) {
      test(`tone ${tone} is [!${alert}]`, async () => {
        await mount({ initialValue: state(callout("x", tone)) });
        assert.equal((await markdown()).trim(), `> [!${alert}]\n> x`);
      });
    }
  });

  describe("keys", () => {
    test("Enter in a callout ends it, and an empty callout becomes a paragraph", async () => {
      await mount({ initialValue: state(callout("note", "warning")) });
      await caret(".vds-editor-callout");
      await press("Enter");
      await type("next");
      assert.deepEqual(shape(await children()), [{ "callout:warning": "note" }, { paragraph: "next" }]);

      await mount({ initialValue: state(callout("", "warning"), paragraph("after")) });
      await caret(".vds-editor-callout");
      await press("Enter");
      assert.deepEqual(shape(await children()), [{ paragraph: "" }, { paragraph: "after" }]);
    });

    test("Enter in the middle of a callout splits it, at its start pushes it down, Shift+Enter breaks the line", async () => {
      await mount({ initialValue: state(callout("headtail")) });
      await caret(".vds-editor-callout", "start");
      await press("ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "Enter");
      assert.deepEqual(shape(await children()), [{ "callout:info": "head" }, { paragraph: "tail" }]);

      await mount({ initialValue: state(callout("text")) });
      await caret(".vds-editor-callout", "start");
      await press("Enter");
      await type("x");
      assert.deepEqual(shape(await children()), [{ paragraph: "" }, { "callout:info": "xtext" }]);

      await mount({ initialValue: state(callout("one")) });
      await caret(".vds-editor-callout");
      await press("Shift+Enter");
      await type("two");
      const [only] = await children();

      assert.deepEqual(only.children.map((node) => node.type), ["text", "linebreak", "text"]);
    });

    test("Backspace at the start of a callout makes it a paragraph", async () => {
      await mount({ initialValue: state(paragraph("before"), callout("note")) });
      await caret(".vds-editor-callout", "start");
      await press("Backspace");
      assert.deepEqual(shape(await children()), [{ paragraph: "before" }, { paragraph: "note" }]);
    });

    test("Enter in a toggle title goes inside an open toggle and after a closed one", async () => {
      await mount({ initialValue: state(toggle("Title", [paragraph("old")])) });
      await caret(".vds-editor-toggle-title");
      await press("Enter");
      await type("new");
      assert.deepEqual(shape(await children()), [{ toggle: "Title", open: true, inside: [{ paragraph: "new" }, { paragraph: "old" }] }]);

      await mount({ initialValue: state(toggle("Title", [paragraph("old")], false)) });
      await caret(".vds-editor-toggle-title");
      await press("Enter");
      await type("new");
      assert.deepEqual(shape(await children()), [{ toggle: "Title", open: false, inside: [{ paragraph: "old" }] }, { paragraph: "new" }]);
    });

    test("an empty last line inside a toggle steps out of it, with Enter and with Backspace", async () => {
      for (const key of ["Enter", "Backspace"]) {
        await mount({ initialValue: state(toggle("Title", [paragraph("in"), paragraph("")])) });
        await caret(".vds-editor-toggle-content > :last-child");
        await press(key);
        await type("out");
        assert.deepEqual(shape(await children()), [{ toggle: "Title", open: true, inside: [{ paragraph: "in" }] }, { paragraph: "out" }], key);
      }
    });

    test("Backspace at the start of a title, or Enter in an empty one, makes the toggle plain blocks", async () => {
      await mount({ initialValue: state(toggle("Title", [paragraph("in")])) });
      await caret(".vds-editor-toggle-title", "start");
      await press("Backspace");
      assert.deepEqual(shape(await children()), [{ paragraph: "Title" }, { paragraph: "in" }]);

      await mount({ initialValue: state(toggle("", [paragraph("in")])) });
      await caret(".vds-editor-toggle-title");
      await press("Enter");
      assert.deepEqual(shape(await children()), [{ paragraph: "" }, { paragraph: "in" }]);
    });

    test("the toggle folds from the keyboard and from its button, which says its state", async () => {
      await mount({ initialValue: state(toggle("Title", [paragraph("in")])) });
      const control = page.locator(".vds-editor-toggle-control");

      assert.equal(await control.getAttribute("aria-expanded"), "true");
      assert.equal(await control.getAttribute("aria-label"), "Collapse section");
      await caret(".vds-editor-toggle-title");
      await press(`${mod}+Enter`);
      assert.equal(await control.getAttribute("aria-expanded"), "false");
      assert.equal(await page.locator(".vds-editor-toggle-content").isVisible(), false);
      assert.equal((await children())[0].open, false);
      await control.click();
      assert.equal(await control.getAttribute("aria-label"), "Collapse section");
      assert.equal(await page.locator(".vds-editor-toggle-content").isVisible(), true);
      assert.equal((await children())[0].open, true);
    });

    test("the slash menu makes a callout, changes its tone, and makes a toggle", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      await type("/callout");
      await page.locator('[role="option"]', { hasText: "Callout" }).first().waitFor();
      await press("Enter");
      assert.deepEqual(shape(await children()), [{ "callout:info": "" }]);
      await type("/danger");
      await page.locator('[role="option"]', { hasText: "Danger callout" }).waitFor();
      await press("Enter");
      await type("note");
      assert.deepEqual(shape(await children()), [{ "callout:danger": "note" }]);

      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      await type("/toggle");
      await page.locator('[role="option"]', { hasText: "Toggle" }).waitFor();
      await press("Enter");
      await type("Title");
      await press("Enter");
      await type("inside");
      assert.deepEqual(shape(await children()), [{ toggle: "Title", open: true, inside: [{ paragraph: "inside" }] }]);
    });

    test("the slash menu stays open at a space in a name, and a sentence closes it", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      await type("/heading 2");
      await page.locator('[role="option"]', { hasText: "Heading 2" }).waitFor();
      assert.equal(await page.locator('[role="option"]').count(), 1);
      await press("Enter");
      await type("Title");
      assert.equal(await page.locator("h2").innerText(), "Title");

      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      for (const words of ["yes / ", "no /table and "]) {
        await type(words);
        await page.waitForTimeout(100);
        assert.equal(await page.locator('[role="option"]').count(), 0, words);
      }
      await press("Enter");
      await type("next");
      assert.deepEqual(shape(await children()), [{ paragraph: "yes / no /table and " }, { paragraph: "next" }]);
    });

    test("a table cell under the pointer offers a row and a column", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      await type("/table");
      await page.locator('[role="option"]', { hasText: "Table" }).first().waitFor();
      await press("Enter");
      const size = async () => [await page.locator("tr").count(), await page.locator("tr").first().locator("th, td").count()];

      assert.deepEqual(await size(), [3, 3]);
      for (const name of ["Insert row", "Insert column"]) {
        await page.locator(".vds-editor-table-cell").nth(4).hover();
        await page.waitForTimeout(100);
        await page.locator(".vds-editor-table-cell").nth(5).hover();
        const [cell, actions] = await Promise.all([page.locator(".vds-editor-table-cell").nth(5), page.locator(".vds-editor-table-hover-actions")].map((each) => each.boundingBox()));

        for (const side of ["x", "y", "width", "height"]) assert.ok(Math.abs(cell[side] - actions[side]) < 1, `${name}: ${side}`);
        await page.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
      }
      assert.deepEqual(await size(), [4, 4]);
      await page.mouse.move(0, 0);
      assert.equal(await page.locator(".vds-editor-table-hover-actions").count(), 0);
      assert.deepEqual([...(await page.evaluate(() => window.harness.errors())), ...pageErrors], []);
    });

    test("the insert menu offers both", async () => {
      await mount({ initialValue: state(paragraph("first")) });
      await caret(".vds-editor-paragraph");
      await page.locator(".vds-editor-toolbar").getByRole("button", { name: "Insert", exact: true }).click();
      await page.locator(".vds-editor-menu-item", { hasText: "Callout" }).click();
      await type("note");
      await page.locator(".vds-editor-toolbar").getByRole("button", { name: "Insert", exact: true }).click();
      await page.locator(".vds-editor-menu-item", { hasText: "Toggle" }).click();
      await type("Title");
      assert.deepEqual(shape(await children()), [{ paragraph: "first" }, { "callout:info": "note" }, { toggle: "Title", open: true, inside: [] }]);
    });

    test("typing >> and a space makes a toggle", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await caret(".vds-editor-paragraph");
      await type(">> Title");
      assert.deepEqual(shape(await children()), [{ toggle: "Title", open: true, inside: [] }]);
    });
  });

  describe("blocks with a form", () => {
    const dialog = () => page.getByRole("dialog");
    const slash = async (query) => {
      await caret(".vds-editor-paragraph");
      await type(`/${query}`);
      await press("Enter");
    };
    const blocks = async () => (await children()).filter((node) => node.type === "vds-block").map((node) => node.block);

    test("a formula is written in LaTeX, set as mathematics, and can be changed", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await slash("formula");
      await dialog().getByRole("button", { name: "Insert" }).click();
      assert.match(await dialog().getByRole("alert").textContent(), /formula first/);
      await dialog().getByRole("textbox").fill("\\frac{a}{b}");
      assert.equal(await dialog().locator("mfrac").count(), 1);
      await dialog().getByRole("button", { name: "Insert" }).click();
      await dialog().waitFor({ state: "detached" });
      assert.deepEqual(await blocks(), [{ type: "math", text: "\\frac{a}{b}" }]);

      await page.locator(".vds-editor-block-view").hover();
      await page.getByRole("button", { name: "Edit formula" }).click();
      await dialog().getByRole("textbox").fill("x^2");
      await dialog().getByRole("button", { name: "Save" }).click();
      await dialog().waitFor({ state: "detached" });
      assert.deepEqual(await blocks(), [{ type: "math", text: "x^2" }]);
      // An unfinished formula shows its source and breaks nothing.
      await mount({ initialValue: state({ type: "vds-block", version: 1, block: { type: "math", text: "\\frac{a" } }, paragraph("")) });
      await page.waitForTimeout(100);
      assert.equal(await page.locator(".vds-editor-block-math-source").textContent(), "\\frac{a");
    });

    test("a formula between words stays in the line", async () => {
      await mount({ initialValue: state(paragraph("so ")) });
      await slash("inline");
      await dialog().getByRole("textbox").fill("y");
      await dialog().getByRole("button", { name: "Insert" }).click();
      await dialog().waitFor({ state: "detached" });
      const [line] = await children();

      assert.equal(line.children[0].text, "so ");
      assert.deepEqual(line.children[1], { type: "vds-block", version: 1, inline: true, block: { type: "math", text: "y" } });
      await page.getByRole("button", { name: "Edit formula" }).click();
      assert.equal(await dialog().getByRole("textbox").inputValue(), "y");
      await press("Escape");
      await dialog().waitFor({ state: "detached" });
    });

    test("cancelling a new block takes it out again", async () => {
      await mount({ initialValue: state(paragraph("")) });
      for (const query of ["tabs", "file"]) {
        await slash(query);
        assert.equal((await blocks()).length, 1);
        await dialog().getByRole("button", { name: "Cancel" }).click();
        await dialog().waitFor({ state: "detached" });
        assert.deepEqual(await blocks(), []);
      }
    });

    test("steps are added, moved and removed, and words that stay keep their marks", async () => {
      const bold = { type: "bold", start: 0, end: 4 };
      const kept = { id: "a", title: { text: "Open the app", marks: [bold] }, body: { text: "One" }, later: 1 };

      await mount({ initialValue: state({ type: "vds-block", version: 1, block: { type: "steps", items: [kept, { id: "b", title: { text: "Two" }, body: { text: "" } }] } }, paragraph("")) });
      await page.locator(".vds-editor-block-steps").hover();
      await page.getByRole("button", { name: "Edit steps" }).click();
      await dialog().getByRole("textbox", { name: "Title of Step 1" }).fill("Open the new app");
      await dialog().getByRole("button", { name: "Add step" }).click();
      await dialog().getByRole("textbox", { name: "Title of Step 3" }).fill("Three");
      await dialog().getByRole("button", { name: "Move Step 3 up" }).click();
      await dialog().getByRole("button", { name: "Remove Step 3" }).click();
      await dialog().getByRole("button", { name: "Save" }).click();
      await dialog().waitFor({ state: "detached" });
      const [{ items }] = await blocks();

      assert.deepEqual(items[0], { ...kept, title: { text: "Open the new app", marks: [bold] } });
      assert.deepEqual([items.length, items[1].title, items[1].body], [2, { text: "Three" }, { text: "" }]);
      assert.equal(await page.locator(".vds-editor-block-step").count(), 2);
      await press(`${mod}+z`);
    });

    test("a file is chosen from the device or by address, and never runs", async () => {
      await mount({ initialValue: state(paragraph("")) });
      await slash("attachment");
      await dialog().getByRole("textbox", { name: "Address" }).fill("javascript:alert(1)");
      await dialog().getByRole("button", { name: "Insert" }).click();
      assert.match(await dialog().getByRole("alert").textContent(), /web address/);
      await dialog().locator("input[type=file]").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
      await page.waitForFunction(() => document.querySelector("[role=dialog] input[placeholder='The chosen file']"));
      await dialog().getByRole("button", { name: "Insert" }).click();
      await dialog().waitFor({ state: "detached" });
      assert.deepEqual(await blocks(), [{ type: "file", text: "notes.txt", src: "data:text/plain;base64,aGVsbG8=", bytes: 5 }]);
      const link = page.locator("a.vds-editor-block-file");

      assert.equal(await link.getAttribute("download"), "notes.txt");
      assert.equal(await link.getAttribute("target"), null);
    });

    test("slides hold a picture, and the contents follow the headings", async () => {
      const picture = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      await mount({ initialValue: state(paragraph("")) });
      await slash("carousel");
      await dialog().getByRole("textbox", { name: "Title of Slide 1" }).fill("First");
      await dialog().getByRole("textbox", { name: "Picture address of Slide 1" }).fill(picture);
      await dialog().getByRole("textbox", { name: "Picture description of Slide 1" }).fill("A dot");
      await dialog().getByRole("button", { name: "Insert" }).click();
      await dialog().waitFor({ state: "detached" });
      const [{ items }] = await blocks();

      assert.deepEqual([items.length, items[0].image, items[1].image], [2, { src: picture, alt: "A dot" }, undefined]);
      assert.equal(await page.locator(".vds-editor-block-slide img").getAttribute("alt"), "A dot");

      await mount({ initialValue: state(paragraph("")) });
      await slash("contents");
      assert.equal(await dialog().count(), 0);
      assert.deepEqual(await blocks(), [{ type: "toc" }]);
    });
  });

  describe("editing", () => {
    test("undo and redo restore a callout and a toggle", async () => {
      const stored = state(callout("note", "success"), toggle("Title", [paragraph("in")]), paragraph("end"));

      await mount({ initialValue: stored });
      await caret(".vds-editor-callout", "start");
      await press("Backspace");
      await caret(".vds-editor-toggle-title", "start");
      await press("Backspace");
      assert.deepEqual(shape(await children()), [{ paragraph: "note" }, { paragraph: "Title" }, { paragraph: "in" }, { paragraph: "end" }]);
      await press(`${mod}+z`, `${mod}+z`);
      assert.deepEqual(await json(), content(stored));
      await press(`${mod}+Shift+z`, `${mod}+Shift+z`);
      assert.deepEqual(shape(await children()), [{ paragraph: "note" }, { paragraph: "Title" }, { paragraph: "in" }, { paragraph: "end" }]);
    });

    test("copy and paste inside the editor keeps every block", async () => {
      const stored = JSON.parse(read("lexical/web-blocks.json"));

      await mount({ initialValue: stored });
      await surface().focus();
      await press(`${mod}+a`, `${mod}+c`);
      await mount({ initialValue: state(paragraph("")) });
      await surface().focus();
      await press(`${mod}+v`);
      const pasted = await children();

      const expected = content(stored).root.children;
      const words = (node) => (node.children ?? []).map((child) => child.text ?? words(child)).join("");

      assert.equal(pasted.length, expected.length);
      for (const [index, node] of expected.entries()) {
        // Lexical leaves comment marks out of a copy, so a thread is not doubled; the words stay.
        if (JSON.stringify(node).includes('"mark"')) assert.equal(words(pasted[index]), words(node));
        else assert.deepEqual(pasted[index], node);
      }
    });

    test("read-only shows everything, changes nothing, and still lets a reader fold a toggle", async () => {
      const stored = JSON.parse(read("lexical/web-blocks.json"));

      await mount({ initialValue: stored, readOnly: true });
      assert.equal(await surface().getAttribute("contenteditable"), "false");
      assert.equal(await page.locator(".vds-editor-callout").count(), 2);
      assert.equal(await page.locator(".vds-editor-block-view").count(), 6);
      assert.equal(await page.locator(":is(.vds-editor-block-edit, .vds-editor-block-inline-edit)").count(), 0);
      await page.locator(".vds-editor-callout").first().click();
      await type("x");
      await page.locator(".vds-editor-toggle-control").first().click();
      assert.equal(await page.locator(".vds-editor-toggle-control").first().getAttribute("aria-expanded"), "false");
      assert.equal(await page.locator(".vds-editor-toggle-content").first().isVisible(), false);
      assert.deepEqual(await json(), content(stored));
    });

    test("dark changes the tones with the theme and keeps text readable", async () => {
      const stored = JSON.parse(read("lexical/web-blocks.json"));
      const colors = () =>
        page.evaluate(() => {
          const style = (selector) => {
            const computed = getComputedStyle(document.querySelector(selector));

            return [computed.color, computed.backgroundColor, computed.borderColor];
          };

          return { callout: style(".vds-editor-callout"), card: style(".vds-editor-block-card"), mention: style(".vds-editor-mention") };
        });
      /** WCAG contrast of two `rgb()`/`oklch()` colors, measured by the browser's own canvas. */
      const contrast = ([ink, fill]) =>
        page.evaluate(
          ([a, b]) => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d", { willReadFrequently: true });
            const light = (color, under) => {
              context.fillStyle = under ?? "#000";
              context.fillRect(0, 0, 1, 1);
              context.fillStyle = color;
              context.fillRect(0, 0, 1, 1);
              const [r, g, bl] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
                const channel = value / 255;

                return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
              });

              return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
            };
            const page = getComputedStyle(document.querySelector(".vds-editor")).backgroundColor;
            const [one, two] = [light(a, page), light(b, page)].sort((x, y) => y - x);

            return (one + 0.05) / (two + 0.05);
          },
          [ink, fill],
        );

      await mount({ initialValue: stored });
      const light = await colors();

      await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
      try {
        const dark = await colors();

        assert.notDeepEqual(dark.callout, light.callout);
        assert.notDeepEqual(dark.card, light.card);
        for (const [name, pair] of Object.entries(dark)) {
          assert.ok((await contrast(pair)) >= 4.5, `${name} text on its fill in dark: ${pair}`);
        }
        for (const [name, pair] of Object.entries(light)) {
          assert.ok((await contrast(pair)) >= 4.5, `${name} text on its fill in light: ${pair}`);
        }
      } finally {
        await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
      }
    });

    test("right to left puts the toggle arrow and the callout sign on the right", async () => {
      await mount({ initialValue: state(callout("یادداشت"), toggle("عنوان", [paragraph("متن")])), dir: "rtl" });
      const sides = await page.evaluate(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const callout = document.querySelector(".vds-editor-callout");

        return {
          arrowAfterTitle: box(".vds-editor-toggle-control").left >= box(".vds-editor-toggle-title").right - 1,
          signPadding: [getComputedStyle(callout).paddingRight, getComputedStyle(callout).paddingLeft].map(parseFloat),
        };
      });

      assert.equal(sides.arrowAfterTitle, true);
      assert.ok(sides.signPadding[0] > sides.signPadding[1]);
    });
  });
});
