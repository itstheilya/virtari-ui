/* HTML in. Reads what `toHTML` writes and ordinary HTML from other editors, and keeps only what the document can hold. */
import { readColor } from "./colors";
import { readStyle, tokenizeHtml } from "./html-tokens";
import { normalizeMarks } from "./marks";
import { createBlock, createBlockId, isUnknownBlock } from "./model";
import { isSafeLinkUrl, safeImageSource } from "./safe-url";
import { MAX_INDENT, type EditorAlignment, type EditorBlock, type EditorBlockType, type EditorCalloutTone, type EditorImageWidth, type EditorMark, type EditorTableCell, type EditorText, type EditorValue } from "./types";

type Style = Omit<EditorMark, "start" | "end">;
const ALIGN = ["start", "center", "end", "justify", "left", "right"];
const TONES = ["neutral", "info", "success", "warning", "danger"];

/** The marks an inline tag stands for. */
export function tagMarks(tag: string, attrs: Record<string, string>): Style[] {
  const out: Style[] = [];
  const style = readStyle(attrs.style);
  if (tag === "b" || tag === "strong") { if (!/normal|^[1-4]00$/.test(style["font-weight"] ?? "")) out.push({ type: "bold" }); }
  else if (/^(bold|bolder|[6-9]00)$/.test(style["font-weight"] ?? "")) out.push({ type: "bold" });
  if (tag === "i" || tag === "em" || tag === "cite" || style["font-style"] === "italic") out.push({ type: "italic" });
  const line = `${style["text-decoration"] ?? ""} ${style["text-decoration-line"] ?? ""}`;
  if (tag === "u" || tag === "ins" || line.includes("underline")) out.push({ type: "underline" });
  if (tag === "s" || tag === "strike" || tag === "del" || line.includes("line-through")) out.push({ type: "strike" });
  if (tag === "code" || tag === "kbd" || tag === "samp" || tag === "tt") out.push({ type: "code" });
  if (tag === "a" && attrs.href && isSafeLinkUrl(attrs.href)) out.push({ type: "link", href: attrs.href.trim() });
  if (attrs["data-mention"] !== undefined) return [{ type: "mention", id: attrs["data-mention"], trigger: attrs["data-trigger"] || "@" }];
  if (attrs["data-comment"]) out.push({ type: "comment", id: attrs["data-comment"] });
  const ink = readColor(attrs["data-color"] && tag !== "mark" ? attrs["data-color"] : style.color ?? (tag === "font" ? attrs.color : undefined));
  if (ink) out.push({ type: "color", color: ink });
  const fill = readColor(tag === "mark" ? attrs["data-color"] ?? style["background-color"] ?? "yellow" : attrs["data-highlight"] ?? style["background-color"] ?? style.background);
  if (fill) out.push({ type: "highlight", color: fill });
  return out;
}

const HEADING = /^h[1-6]$/;
const BLOCK_TAGS = new Set(["p", "div", "section", "article", "header", "footer", "main", "nav", "address", "dd", "dt", "dl", "center", "form", "fieldset", "body", "html", "tbody", "tfoot", "caption", "colgroup"]);

/** A block of a later release, as `toHTML` and `toMarkdown` write it. Null for a type this release knows, which has its own tags. */
export function readUnknownBlock(json: string): EditorBlock | null {
  try {
    const parsed = JSON.parse(json) as Partial<EditorBlock> | null;
    if (!parsed || typeof parsed.type !== "string" || !isUnknownBlock({ type: parsed.type })) return null;
    return { ...parsed, type: parsed.type, id: createBlockId(), text: typeof parsed.text === "string" ? parsed.text : "" };
  } catch { return null; }
}

interface Frame { tag: string; apply?: () => void }

/**
 * Reads HTML into a document. Scripts, styles, frames, event handlers and
 * unsafe addresses never reach the result; unknown tags are read as their text.
 */
export function fromHTML(html: string): EditorValue {
  const blocks: EditorBlock[] = [];
  let text = "", marks: EditorMark[] = [];
  let type: EditorBlockType = "paragraph", fields: Partial<EditorBlock> = {};
  const inline: Array<{ tag: string; styles: Style[]; start: number }> = [];
  const frames: Frame[] = [];
  const lists: Array<{ ordered: boolean; check: boolean; done: boolean }> = [];
  let quote = 0, base = 0, pre: { language?: string } | null = null;
  let table: { rows: EditorTableCell[][]; header: boolean; row: EditorTableCell[] | null } | null = null;
  let figure: EditorBlock | null = null, caption = false;
  let align: EditorAlignment | undefined;

  const closeMarks = () => { for (const item of inline) { for (const style of item.styles) marks.push({ ...style, start: item.start, end: text.length }); item.start = 0; } };
  const take = (): EditorText => {
    closeMarks();
    const lead = pre ? 0 : /^\s*/.exec(text)![0].length;
    const body = pre ? text.replace(/^\n/, "").replace(/\n$/, "") : text.trimEnd().slice(lead);
    const clean = normalizeMarks(marks.map((mark) => ({ ...mark, start: mark.start - lead, end: mark.end - lead })), body.length);
    text = ""; marks = [];
    return clean.length && !pre ? { text: body, marks: clean } : { text: body };
  };
  const indentFields = (): Partial<EditorBlock> => {
    const indent = Math.min(MAX_INDENT, base + Math.max(0, lists.length - 1));
    return { ...(indent ? { indent } : null), ...(align ? { align } : null) };
  };
  /** Ends the block being read. Empty text makes no block unless `force`. */
  const flush = (force = false) => {
    if (table?.row || caption) return;
    const body = take();
    if (!body.text && !force) return;
    const list = lists[lists.length - 1];
    // The first text of an item is the item. What follows inside it is a paragraph one level in.
    const item = type === "paragraph" && list && !list.done;
    if (item) list.done = true;
    const kind: EditorBlockType = item ? (list.check ? "check" : list.ordered ? "number" : "bullet") : type === "paragraph" && quote && !list ? "quote" : type;
    const place = indentFields();
    if (list && !item) place.indent = Math.min(MAX_INDENT, (place.indent ?? 0) + 1);
    blocks.push(createBlock(kind, { ...body, ...place, ...(kind === "check" ? { checked: false } : null), ...(item || type !== "paragraph" ? fields : null) }));
    if (!item) { type = "paragraph"; fields = {}; }
  };
  const push = (block: EditorBlock) => { flush(); blocks.push(block); };
  const readAlign = (attrs: Record<string, string>) => {
    const value = (readStyle(attrs.style)["text-align"] ?? attrs.align ?? "").toLowerCase();
    return ALIGN.includes(value) ? (value as EditorAlignment) : undefined;
  };

  for (const token of tokenizeHtml(html)) {
    if (token.type === "text") {
      if (pre) { text += token.text; continue; }
      const piece = token.text.replace(/[\s\u200b]+/g, (space) => (space.includes("\u00a0") ? space : " "));
      text += !text || /\s$/.test(text) ? piece.replace(/^ /, "") : piece;
      continue;
    }
    const { tag } = token;
    if (token.type === "open") {
      const { attrs } = token;
      if (pre) { if (tag === "code") pre.language = /language-([\w+#-]+)/.exec(attrs.class ?? "")?.[1] ?? attrs["data-language"] ?? pre.language; continue; }
      if (tag === "br") { if (table?.row || caption || quote) text += "\n"; else flush(Boolean(text)); continue; }
      if (tag === "hr") { push(createBlock("divider")); continue; }
      if (tag === "img") {
        const src = safeImageSource(attrs.src);
        if (!src) continue;
        const width = Number(attrs.width), height = Number(attrs.height);
        const image = createBlock("image", { text: attrs.alt ?? "", src, ...(width > 0 && height > 0 ? { aspectRatio: width / height } : null) });
        if (figure) Object.assign(figure, { text: image.text, src, ...(image.aspectRatio ? { aspectRatio: image.aspectRatio } : null) });
        else if (!table?.row) push(image);
        continue;
      }
      if (tag === "input") { if (attrs.type === "checkbox" && lists.length) { lists[lists.length - 1]!.check = true; fields = { ...fields, checked: "checked" in attrs }; } continue; }
      if (token.selfClosing) continue;
      if (tag === "pre") { flush(); pre = { language: attrs["data-language"] }; continue; }
      if (HEADING.test(tag)) { flush(); type = tag as EditorBlockType; align = readAlign(attrs); frames.push({ tag, apply: () => { flush(); align = undefined; } }); continue; }
      if (tag === "ul" || tag === "ol") { flush(); lists.push({ ordered: tag === "ol", done: true, check: attrs["data-type"] === "checklist" || /task|check/.test(attrs.class ?? "") }); continue; }
      if (tag === "li") {
        flush();
        const list = lists[lists.length - 1];
        if (list) list.done = false;
        if (list && (attrs["data-checked"] !== undefined || /task-list-item/.test(attrs.class ?? ""))) { list.check = true; fields = { checked: attrs["data-checked"] === "true" }; }
        else if (list?.check) fields = { checked: false };
        continue;
      }
      if (tag === "blockquote") { flush(); quote++; continue; }
      if (tag === "aside" || attrs["data-callout"] !== undefined) {
        flush();
        const tone = TONES.includes(attrs["data-callout"] ?? "") ? (attrs["data-callout"] as EditorCalloutTone) : "info";
        type = "callout"; fields = { tone };
        frames.push({ tag, apply: () => flush() });
        continue;
      }
      if (tag === "details") { flush(); const at = blocks.length, open = "open" in attrs; frames.push({ tag, apply: () => { flush(); base = Math.max(0, base - 1); const head = blocks[at]; if (head?.type === "toggle" && !open) head.collapsed = true; } }); continue; }
      if (tag === "summary") { flush(); type = "toggle"; frames.push({ tag, apply: () => { flush(true); base = Math.min(MAX_INDENT, base + 1); } }); continue; }
      if (tag === "figure") { flush(); const width = attrs["data-width"]; figure = createBlock("image", width === "small" || width === "wide" ? { width: width as EditorImageWidth } : {}); continue; }
      if (tag === "figcaption") { flush(); caption = true; continue; }
      if (tag === "table") { flush(); table = { rows: [], header: false, row: null }; continue; }
      if (tag === "thead") { if (table) table.header = true; continue; }
      if (tag === "tr") { if (table) { table.row = []; text = ""; marks = []; } continue; }
      if (tag === "td" || tag === "th") { if (table?.row) { if (tag === "th" && !table.rows.length) table.header = true; text = ""; marks = []; } continue; }
      if (attrs["data-block"]) { const block = readUnknownBlock(attrs["data-block"]); if (block) push(block); continue; }
      if (attrs["data-embed"]) {
        let data: Record<string, unknown> | undefined;
        try { const parsed: unknown = JSON.parse(attrs["data-data"] ?? "null"); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed as Record<string, unknown>; } catch { /* Not JSON: an embed without data. */ }
        push(createBlock("embed", { kind: attrs["data-embed"], ...(data ? { data } : null) }));
        continue;
      }
      if (BLOCK_TAGS.has(tag)) {
        flush();
        const indent = Number(attrs["data-indent"]);
        const before = base;
        if (indent > 0 && !lists.length) base = Math.min(MAX_INDENT, base + Math.floor(indent));
        align = readAlign(attrs) ?? align;
        frames.push({ tag, apply: () => { flush(); base = before; align = undefined; } });
        continue;
      }
      inline.push({ tag, styles: tagMarks(tag, attrs), start: text.length });
      continue;
    }
    // A closing tag.
    if (tag === "pre") { if (pre) { const language = pre.language; const body = take(); pre = null; blocks.push(createBlock("code", { text: body.text, ...(language ? { language } : null) })); } continue; }
    if (pre) continue;
    if (tag === "ul" || tag === "ol") { flush(); lists.pop(); fields = {}; continue; }
    if (tag === "li") { flush(); fields = {}; const list = lists[lists.length - 1]; if (list) list.done = true; continue; }
    if (tag === "blockquote") { flush(); quote = Math.max(0, quote - 1); continue; }
    if (tag === "figcaption") { caption = false; const body = take(); if (figure && body.text) figure.caption = body.text; continue; }
    if (tag === "figure") { if (figure?.src) blocks.push(figure); figure = null; continue; }
    if (tag === "td" || tag === "th") { if (table?.row) table.row.push({ id: createBlockId(), ...take() }); continue; }
    if (tag === "tr") { if (table?.row) { if (table.row.length) table.rows.push(table.row); table.row = null; } continue; }
    if (tag === "table") {
      if (table?.rows.length) {
        const width = Math.max(...table.rows.map((row) => row.length));
        const rows = table.rows.map((row) => [...row, ...Array.from({ length: width - row.length }, () => ({ id: createBlockId(), text: "" }))]);
        blocks.push(createBlock("table", { table: { rows, ...(table.header ? { header: true } : null) } }));
      }
      table = null; text = ""; marks = [];
      continue;
    }
    let frame = -1;
    for (let i = frames.length - 1; i >= 0; i--) if (frames[i]!.tag === tag) { frame = i; break; }
    if (frame >= 0) { for (const item of frames.splice(frame).reverse()) item.apply?.(); continue; }
    for (let i = inline.length - 1; i >= 0; i--) {
      if (inline[i]!.tag !== tag) continue;
      const [item] = inline.splice(i, 1);
      for (const style of item!.styles) marks.push({ ...style, start: item!.start, end: text.length });
      break;
    }
  }
  flush();
  for (const item of frames.reverse()) item.apply?.();
  return { version: 1, blocks: blocks.length ? blocks : [createBlock()] };
}

/** True when text is HTML and not prose that happens to hold a `<`. */
export const looksLikeHtml = (text: string) => /<\/?(p|div|span|br|h[1-6]|ul|ol|li|table|a|b|i|strong|em|img|blockquote|pre|meta|html|body)\b[^>]*>/i.test(text);
