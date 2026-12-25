/*
 * What the engine cannot hold. It reads every document into its own small set: paragraphs, six headings, flat lists, checklists,
 * a quote, a code block, images, and bold, italic, underline, strike, inline code, links, mentions, color, highlight, size and
 * face. Everything else is flattened to that when it is read, and is gone when the document is written again. So a document that
 * holds more must not be edited without saying so, and to show it, the parts the engine drops are first turned into parts it keeps.
 */
import { isSafeHref, readTag, type Tag } from "./sanitize";

/** A part of a document the engine loses. */
export type RichLoss =
  | "table" | "nestedList" | "divider" | "media" | "callout" | "toggle" | "caption" | "block" | "comment" | "mention" | "indent" | "script" | "case"
  | "highlight" | "codeLanguage" | "math";

export interface RichSupport {
  /** True when the engine keeps the whole document. */
  supported: boolean;
  /** What it would lose, each named once. */
  lost: RichLoss[];
}

const ORDER: RichLoss[] = ["table", "nestedList", "divider", "media", "callout", "toggle", "caption", "block", "comment", "mention", "indent", "script", "case", "highlight", "codeLanguage", "math"];
const TABLE = new Set(["table", "thead", "tbody", "tfoot", "tr", "td", "th", "colgroup", "col", "caption"]);
const MEDIA = new Set(["video", "audio", "iframe", "embed", "object", "canvas", "svg"]);
const attribute = (tag: Tag, name: string): string | undefined => { const found = tag.attributes.find(([key]) => key.toLowerCase() === name); return found ? found[1] ?? "" : undefined; };

/** Calls `visit` for every tag of a document, in order. Comments and what is not a tag are passed over. */
function eachTag(html: string, visit: (tag: Tag, at: number) => number | void): void {
  for (let i = 0; i < html.length;) {
    const open = html.indexOf("<", i);
    if (open < 0) return;
    if (html.startsWith("<!--", open)) { const close = html.indexOf("-->", open + 4); i = close < 0 ? html.length : close + 3; continue; }
    const tag = readTag(html, open);
    if (!tag) { i = open + 1; continue; }
    i = visit(tag, open) ?? tag.end;
  }
}

/**
 * Says what `RichEditor` would lose from a document: tables, lists inside lists, dividers, video and other media, callouts,
 * toggles, captions, blocks of an app, comments, mentions written as spans, indents, raised and lowered text, letter case,
 * `mark` highlights, the language of a code block and formulas. Ask before opening a document that another editor wrote.
 */
export function richSupport(html: string): RichSupport {
  const lost = new Set<RichLoss>();
  let items = 0;
  eachTag(html, (tag) => {
    const { name } = tag;
    if (name === "li") { items = Math.max(0, items + (tag.closing ? -1 : 1)); return; }
    if (tag.closing) return;
    if (TABLE.has(name)) lost.add("table");
    else if ((name === "ul" || name === "ol") && items > 0) lost.add("nestedList");
    else if (name === "hr") lost.add("divider");
    else if (MEDIA.has(name) || (name === "figure" && attribute(tag, "data-vds-editor-media") !== undefined)) lost.add("media");
    else if (name === "aside") lost.add("callout");
    else if (name === "details" || name === "summary") lost.add("toggle");
    else if (name === "figcaption") lost.add("caption");
    else if (name === "sub" || name === "sup") lost.add("script");
    else if (name === "mark") lost.add("highlight");
    else if (name === "math") lost.add("math");
    else if (name === "pre" && attribute(tag, "data-language")) lost.add("codeLanguage");
    if (attribute(tag, "data-embed") !== undefined || attribute(tag, "data-block") !== undefined) lost.add("block");
    if (attribute(tag, "data-comment") !== undefined) lost.add("comment");
    if (name !== "mention" && attribute(tag, "data-mention") !== undefined) lost.add("mention");
    if (attribute(tag, "data-math") !== undefined) lost.add("math");
    const style = (attribute(tag, "style") ?? "").toLowerCase();
    if (attribute(tag, "data-indent") !== undefined || /(^|;)\s*(padding-inline-start|padding-left|margin-left|margin-inline-start|text-indent)\s*:\s*[1-9.]/.test(style)) lost.add("indent");
    if (/(^|;)\s*text-transform\s*:\s*(uppercase|lowercase|capitalize)/.test(style)) lost.add("case");
  });
  const list = ORDER.filter((loss) => lost.has(loss));
  return { supported: !list.length, lost: list };
}

const escapeText = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const RAISED: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", i: "ⁱ" };
const LOWERED: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎" };
/** Blocks that cannot stand inside the paragraph a table row or a summary becomes. */
const BLOCKS = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "pre"]);

/**
 * The engine's own spelling for what it can hold but another editor writes differently: a checklist. Used before a document is
 * edited or shown, and it loses nothing.
 */
export function engineHtml(html: string): string {
  return /data-type\s*=\s*["']?checklist/i.test(html) ? html.replace(/(<ul\b[^>]*\sdata-type\s*=\s*)(["']?)checklist\2/gi, "$1\"checkbox\"") : html;
}

/**
 * A document for reading, with the parts the engine drops turned into parts it draws: a table row becomes a line with its cells
 * side by side, a divider a line of dashes, a callout a quote, a toggle its title in bold above what it holds, a caption a line
 * in italics, a video a link to it, and raised and lowered digits their Unicode forms. It is for `RichText` only: saving it would
 * save the loss.
 */
export function readableHtml(html: string): string {
  if (richSupport(html).supported) return engineHtml(html);
  let out = "", from = 0;
  /** Inside a table row or a summary, where the engine takes one paragraph. */
  let line = 0, cells = 0;
  const put = (text: string, upTo: number, next: number) => { out += html.slice(from, upTo) + text; from = next; };
  eachTag(html, (tag, at) => {
    const { name, closing, end } = tag;
    if (MEDIA.has(name) && !closing) {
      // Everything up to the end tag is the element's own: sources and fallback text.
      const close = new RegExp(`</${name}\\s*>`, "i").exec(html.slice(end));
      const stop = close ? end + close.index + close[0].length : end;
      const inner = close ? html.slice(end, end + close.index) : "";
      const address = attribute(tag, "src") ?? /<source\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/i.exec(inner)?.[1] ?? "";
      const web = /^(https?:)?\/\//i.test(address.trim()) && isSafeHref(address);
      put(web ? `<p><a href="${escapeText(address.trim())}">▶ ${escapeText(attribute(tag, "title") || address.trim())}</a></p>` : "", at, stop);
      return stop;
    }
    if (name === "table" || name === "thead" || name === "tbody" || name === "tfoot" || name === "colgroup" || name === "col" || name === "figure" || name === "details") { put("", at, end); return; }
    if (name === "tr" || name === "caption") { line = Math.max(0, line + (closing ? -1 : 1)); cells = 0; put(closing ? "</p>" : "<p>", at, end); return; }
    if (name === "td" || name === "th") { put(closing ? (name === "th" ? "</b>" : "") : `${cells++ ? " · " : ""}${name === "th" ? "<b>" : ""}`, at, end); return; }
    if (name === "summary") { line = Math.max(0, line + (closing ? -1 : 1)); put(closing ? "</b></p>" : "<p><b>", at, end); return; }
    if (line && BLOCKS.has(name)) { put(closing ? " " : "", at, end); return; }
    if (name === "hr") { put("<p>———</p>", at, end); return; }
    if (name === "aside") { put(closing ? "</blockquote>" : "<blockquote>", at, end); return; }
    if (name === "figcaption") { put(closing ? "</i></p>" : "<p><i>", at, end); return; }
    if (name === "mark") {
      const color = /(^|;)\s*background(-color)?\s*:\s*([^;]+)/i.exec(attribute(tag, "style") ?? "")?.[3]?.trim();
      put(closing ? "</span>" : `<span style="background-color: ${escapeText(color || "#fef08a")}">`, at, end);
      return;
    }
    if ((name === "sub" || name === "sup") && !closing) {
      const close = html.indexOf(`</${name}>`, end);
      const inner = close < 0 ? "" : html.slice(end, close);
      const table = name === "sup" ? RAISED : LOWERED;
      if (inner && [...inner].every((character) => table[character])) { put([...inner].map((character) => table[character]).join(""), at, close + name.length + 3); return close + name.length + 3; }
      put("", at, end);
      return;
    }
    if (name === "sub" || name === "sup") put("", at, end);
  });
  return engineHtml(out + html.slice(from));
}
