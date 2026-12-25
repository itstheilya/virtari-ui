/* A document the engine cannot hold whole must be named, shown as fully as it can be, and never saved with the loss by accident. */
import { createRef } from "react";
import { act, render } from "@virtari-packages/native-test";
import { engine, resetEngine } from "./engineMock";

jest.mock("react-native-enriched-html", () => require("./engineMock"));
// eslint-disable-next-line import/first
import { RichEditor, RichText, readableHtml, richSupport, type RichEditorHandle } from "../src";

beforeEach(resetEngine);

const PLAIN = `<h2>Title</h2><p>Some <b>bold</b>, <span style="color: #dc2626">red</span> and <a href="https://a.example">a link</a>.</p><ul><li>one</li></ul><ul data-type="checklist"><li data-checked="true">done</li></ul><blockquote>q</blockquote><pre>code</pre><p><img src="https://a.example/a.png" alt="A"></p>`;
const FULL = `<p>H<sub>2</sub>O and x<sup>th</sup></p><table><tr><th>A</th><th>B</th></tr><tr><td><p>1</p></td><td colspan="2">2</td></tr></table><ul><li>a<ul><li>b</li></ul></li></ul><hr>`
  + `<aside data-callout="info">Note</aside><details open><summary>More</summary><p>inside</p></details><figure data-width="wide"><img src="https://a.example/a.png"><figcaption>Cap</figcaption></figure>`
  + `<figure data-vds-editor-media="video"><video src="https://a.example/v.mp4" title="Tour">fallback</video></figure><iframe src="javascript:alert(1)"></iframe><div data-embed="poll" data-data="{}"></div>`
  + `<p data-indent="2">in</p><p><span data-comment="c1">noted</span> <span data-mention="ada" data-trigger="@">@Ada</span> <mark data-color="yellow">hi</mark> <span style="text-transform: uppercase">loud</span></p><pre data-language="ts">x</pre>`;

test("a document of what the engine holds is supported, and each thing it would lose is named once", () => {
  expect(richSupport(PLAIN)).toEqual({ supported: true, lost: [] });
  expect(richSupport("")).toEqual({ supported: true, lost: [] });
  expect(richSupport(FULL)).toEqual({ supported: false, lost: ["table", "nestedList", "divider", "media", "callout", "toggle", "caption", "block", "comment", "mention", "indent", "script", "case", "highlight", "codeLanguage"] });
  expect(richSupport("<ul><li>a</li></ul><ol><li>b</li></ol>").supported).toBe(true);
  expect(richSupport("<p>a < b <!-- <table> --></p>").supported).toBe(true);
});

test("for reading, what the engine drops becomes what it draws", () => {
  const shown = readableHtml(FULL);
  expect(shown).toContain("<p>H₂O and xth</p>");
  expect(shown).toContain("<p><b>A</b> · <b>B</b></p><p>1  · 2</p>");
  expect(shown).toContain("<p>———</p>");
  expect(shown).toContain("<blockquote>Note</blockquote>");
  expect(shown).toContain("<p><b>More</b></p><p>inside</p>");
  expect(shown).toContain("<p><i>Cap</i></p>");
  expect(shown).toContain(`<p><a href="https://a.example/v.mp4">▶ Tour</a></p>`);
  expect(shown).not.toMatch(/javascript|<table|<video|<iframe|fallback|<mark/);
  expect(shown).toContain(`<span style="background-color: #fef08a">hi</span>`);
  // A document the engine holds is not touched, but for the spelling of a checklist.
  expect(readableHtml(PLAIN)).toBe(PLAIN.replace("checklist", "checkbox"));
});

test("RichText shows such a document through that", async () => {
  await render(<RichText html={FULL} />);
  expect(engine.text.children).toContain("<p><b>More</b></p>");
  expect(engine.text.children).not.toContain("<table");
});

test("RichEditor says what would be lost, stays read-only, and gives the document back as it came", async () => {
  const lost = jest.fn();
  const ref = createRef<RichEditorHandle>();
  await render(<RichEditor ref={ref} defaultValue={FULL} onUnsupportedContent={lost} />);
  expect(lost).toHaveBeenCalledTimes(1);
  expect(lost.mock.calls[0]![0].lost).toContain("table");
  expect(engine.props.editable).toBe(false);
  expect(await ref.current!.getHTML()).toBe(FULL);
  // A document it can hold opens for editing again, and one it cannot closes it.
  await act(async () => ref.current!.setValue(PLAIN));
  expect(engine.props.editable).toBe(true);
  expect(lost).toHaveBeenCalledTimes(1);
  await act(async () => ref.current!.setValue("<hr>"));
  expect(engine.props.editable).toBe(false);
  expect(lost).toHaveBeenLastCalledWith({ supported: false, lost: ["divider"] });
  await act(async () => ref.current!.clear());
  expect(engine.props.editable).toBe(true);
});

test("an app may let people edit anyway, and a document the engine holds never asks", async () => {
  const lost = jest.fn();
  await render(<RichEditor defaultValue={FULL} onUnsupportedContent={lost} allowLossyEditing />);
  expect(lost).toHaveBeenCalledTimes(1);
  expect(engine.props.editable).toBe(true);
  resetEngine();
  const quiet = jest.fn();
  await render(<RichEditor defaultValue={PLAIN} onUnsupportedContent={quiet} />);
  expect(quiet).not.toHaveBeenCalled();
  expect(engine.props.editable).toBe(true);
  expect(engine.props.defaultValue).toContain(`data-type="checkbox"`);
});
