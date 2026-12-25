/* HTML out. Everything is escaped, and an address is written only when it is safe. */
import { COLOR_KEYS, EXPORT_COLORS, EXPORT_HIGHLIGHTS, readColor } from "./colors";
import { escapeHtml } from "./html-tokens";
import { segmentsOf } from "./marks";
import { childrenEnd, headingLevel, isListBlock, isUnknownBlock, ordinalsOf, tableLayout } from "./model";
import { isSafeLinkUrl, safeImageSource } from "./safe-url";
import type { EditorBlock, EditorColorKey, EditorTable, EditorText, EditorValue } from "./types";

const attr = (name: string, value: string | number | undefined | false) => (value === undefined || value === false || value === "" ? "" : ` ${name}="${escapeHtml(String(value))}"`);
const isKey = (value: string): value is EditorColorKey => (COLOR_KEYS as readonly string[]).includes(value);

/** One declaration, when the value cannot end it or load anything. */
const cssValue = (name: string, value: string | undefined) => (value && !/[;{}<>\\]|url\s*\(|expression/i.test(value) ? `${name}:${value};` : "");

/** The inline HTML of a text: its marks as nested tags. */
export function inlineHtml(unit: EditorText): string {
  let out = "", at = 0;
  const notes = (unit.marks ?? []).filter((mark) => mark.type === "comment" && mark.id);
  for (const segment of segmentsOf(unit)) {
    const from = at, to = (at += segment.text.length);
    let piece = escapeHtml(segment.text).replace(/\n/g, "<br>");
    if (segment.code) piece = `<code>${piece}</code>`;
    if (segment.sub) piece = `<sub>${piece}</sub>`;
    else if (segment.sup) piece = `<sup>${piece}</sup>`;
    if (segment.strike) piece = `<s>${piece}</s>`;
    if (segment.underline) piece = `<u>${piece}</u>`;
    if (segment.italic) piece = `<em>${piece}</em>`;
    if (segment.bold) piece = `<strong>${piece}</strong>`;
    const ink = readColor(segment.color), fill = readColor(segment.highlight);
    if (ink) piece = `<span${attr("data-color", ink)}${attr("style", `color:${isKey(ink) ? EXPORT_COLORS[ink] : ink}`)}>${piece}</span>`;
    if (fill) piece = `<mark${attr("data-color", fill)}${attr("style", `background-color:${isKey(fill) ? EXPORT_HIGHLIGHTS[fill] : fill}`)}>${piece}</mark>`;
    const look = [cssValue("font-family", segment.font), cssValue("font-size", segment.size), cssValue("text-transform", segment.case)].join("");
    if (look) piece = `<span${attr("style", look.slice(0, -1))}>${piece}</span>`;
    // A formula in a line is a block written whole, as the web editor writes it.
    if (segment.math !== undefined) piece = `<span${attr("data-block", JSON.stringify({ type: "math", text: segment.math }))}>${piece}</span>`;
    if (segment.mention !== undefined) piece = `<span data-mention="${escapeHtml(segment.mention)}"${attr("data-trigger", segment.text[0])}>${piece}</span>`;
    // Two notes may cover the same words: each is written.
    for (const id of new Set(notes.filter((mark) => mark.start <= from && mark.end >= to).map((mark) => mark.id!))) piece = `<span${attr("data-comment", id)}>${piece}</span>`;
    if (segment.href !== undefined && isSafeLinkUrl(segment.href)) piece = `<a${attr("href", segment.href)}>${piece}</a>`;
    out += piece;
  }
  return out;
}

/** Blocks with no tags of their own: written whole, so every reader hands them on. */
const WHOLE: readonly string[] = ["file", "math", "toc", "tabs", "steps", "carousel"];
/** What a reader that does not know a whole block still shows: the file as a link, the formula, the titles. */
function wholeText(block: EditorBlock): string {
  if (block.type === "file" && block.src && isSafeLinkUrl(block.src)) return `<a${attr("href", block.src)}>${escapeHtml(block.text || block.src)}</a>`;
  if (block.type === "math") return escapeHtml(block.text);
  return (block.items ?? []).map((item) => escapeHtml([item.title?.text, item.body?.text].filter(Boolean).join(": "))).filter(Boolean).join("<br>");
}
/** The address of a video or a framed page: a web address, or nothing. */
const webSource = (value: string | undefined, framed: boolean): string => {
  const source = (value ?? "").trim();
  if (!source || !isSafeLinkUrl(source) || /^(mailto|tel|sms):/i.test(source)) return !framed && /^blob:/i.test(source) ? source : "";
  return framed && !/^(https?:)?\/\//i.test(source) ? "" : source;
};

/** A table with its merged cells, colors, alignment and widths. A cell another one covers is not written. */
export function tableHtml(table: EditorTable | undefined, indent = 0): string {
  const rows = table?.rows ?? [];
  if (!table || !rows.length) return `<table${attr("data-indent", indent > 0 && indent)}><tbody></tbody></table>`;
  const places = tableLayout(table), titled = table.header === true;
  const line = (r: number) => `<tr>${rows[r]!.map((cell, c) => {
    const place = places[r]?.[c];
    if (place && (place.row !== r || place.column !== c)) return "";
    const tag = (titled && r === 0) || cell.header ? "th" : "td", fill = readColor(cell.background);
    const style = [fill ? `background-color:${isKey(fill) ? EXPORT_HIGHLIGHTS[fill] : fill}` : "", cell.align ? `text-align:${cell.align}` : ""].filter(Boolean).join(";");
    return `<${tag}${attr("colspan", (place?.colSpan ?? 1) > 1 && place!.colSpan)}${attr("rowspan", (place?.rowSpan ?? 1) > 1 && place!.rowSpan)}${attr("data-color", fill && isKey(fill) && fill)}${attr("style", style)}>${inlineHtml(cell)}</${tag}>`;
  }).join("")}</tr>`;
  const widths = table.widths?.length === rows[0]!.length ? `<colgroup>${table.widths.map((width) => `<col${attr("style", `width:${width}px`)}>`).join("")}</colgroup>` : "";
  const head = titled ? `<thead>${line(0)}</thead>` : "";
  return `<table${attr("data-indent", indent > 0 && indent)}>${widths}${head}<tbody>${rows.map((_, r) => (head && r === 0 ? "" : line(r))).join("")}</tbody></table>`;
}

function blockHtml(block: EditorBlock, indent: number): string {
  const side = attr("style", block.align && `text-align:${block.align}`);
  const place = `${attr("data-indent", indent > 0 && indent)}${side}`;
  // A block of a later release goes out whole, so that release can read it back.
  if (isUnknownBlock(block) || WHOLE.includes(block.type) || (block.type === "embed" && block.src && (block.kind || block.data))) return `<div${attr("data-indent", indent > 0 && indent)}${attr("data-block", JSON.stringify(block))}>${wholeText(block)}</div>`;
  const level = headingLevel(block.type);
  if (level) return `<h${level}${place}>${inlineHtml(block)}</h${level}>`;
  switch (block.type) {
    case "quote": return `<blockquote${place}>${inlineHtml(block)}</blockquote>`;
    case "callout": return `<aside${attr("data-callout", block.tone ?? "info")}${place}>${inlineHtml(block)}</aside>`;
    // One `pre` of plain text: the web editor reads a `code` inside it as a second block.
    case "code": return `<pre${attr("data-language", block.language)}${attr("data-indent", indent > 0 && indent)}>${escapeHtml(block.text)}</pre>`;
    case "divider": return `<hr${attr("data-indent", indent > 0 && indent)}>`;
    case "image": {
      const src = safeImageSource(block.src);
      if (!src) return "";
      const ratio = typeof block.aspectRatio === "number" && block.aspectRatio > 0 ? block.aspectRatio : undefined;
      const image = `<img${attr("src", src)}${attr("alt", block.text)}${attr("data-aspect-ratio", ratio)}>`;
      const wrapped = block.caption || (block.width && block.width !== "full") || indent > 0 || side;
      return wrapped ? `<figure${attr("data-width", block.width)}${attr("data-indent", indent > 0 && indent)}${side}>${image}${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>` : image;
    }
    case "video": {
      const src = webSource(block.src, false), poster = safeImageSource(block.poster);
      if (!src) return "";
      const ratio = typeof block.aspectRatio === "number" && block.aspectRatio > 0 ? block.aspectRatio : undefined;
      return `<figure data-vds-editor-media="video"${attr("data-width", block.width)}${attr("data-aspect-ratio", ratio)}${attr("data-indent", indent > 0 && indent)}${side}><video controls${attr("src", src)}${attr("poster", poster)}${attr("aria-label", block.text)}></video>${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>`;
    }
    case "table": return tableHtml(block.table, indent);
    case "embed": {
      const src = webSource(block.src, true);
      const ratio = typeof block.aspectRatio === "number" && block.aspectRatio > 0 ? block.aspectRatio : undefined;
      if (src) return `<figure data-vds-editor-media="embed"${attr("data-width", block.width)}${attr("data-aspect-ratio", ratio)}${attr("data-indent", indent > 0 && indent)}${side}><iframe${attr("src", src)}${attr("title", block.text)}></iframe>${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>`;
      return `<div${attr("data-embed", block.kind ?? "embed")}${attr("data-data", block.data ? JSON.stringify(block.data) : undefined)}${attr("data-indent", indent > 0 && indent)}></div>`;
    }
    default: return `<p${place}>${inlineHtml(block)}</p>`;
  }
}

/** Writes `blocks[from, to)`, whose shallowest level is `base`. Lists nest by level, and a toggle holds what is under it. */
function rangeHtml(blocks: EditorBlock[], from: number, to: number, base: number): string {
  let out = "";
  for (let i = from; i < to;) {
    const block = blocks[i]!, level = Math.max(0, (block.indent ?? 0) - base);
    if (block.type === "toggle") {
      const end = Math.min(to, childrenEnd(blocks, i));
      out += `<details${block.collapsed ? "" : " open"}${attr("data-group", block.group)}${attr("data-indent", level > 0 && level)}><summary>${inlineHtml(block)}</summary>${rangeHtml(blocks, i + 1, end, (block.indent ?? 0) + 1)}</details>`;
      i = end;
    } else if (isListBlock(block)) {
      const [list, next] = listHtml(blocks, i, to, Math.min(base, block.indent ?? 0));
      out += list;
      i = next;
    } else {
      out += blockHtml(block, level);
      i++;
    }
  }
  return out;
}

/**
 * One list whose items sit at `level`, starting at `from`. A deeper list goes inside the item before it. A deeper block
 * that is not a list item ends the list, since the web editors hold only text and lists in an item: it is written after
 * the list with its level, and the list goes on after it, counting from where it stopped.
 */
function listHtml(blocks: EditorBlock[], from: number, to: number, level: number): [string, number] {
  const items: string[] = [];
  let kind = "", first = 1, i = from;
  while (i < to) {
    const item = blocks[i]!, indent = item.indent ?? 0;
    if (!isListBlock(item) || indent < level) break;
    if (indent > level) {
      const [inner, next] = listHtml(blocks, i, to, level + 1);
      if (!kind) kind = /^<ol/.test(inner) ? "number" : /^<ul data-type/.test(inner) ? "check" : "bullet";
      if (items.length) items[items.length - 1] += inner; else items.push(`<li>${inner}`);
      i = next;
      continue;
    }
    // An item that says where its list starts ends the list before it.
    if (kind && (item.type !== kind || (items.length && item.startAt !== undefined))) break;
    if (!kind) { kind = item.type; first = kind === "number" ? ordinals(blocks)[i] ?? 1 : 1; }
    items.push(`<li${kind === "check" ? attr("data-checked", String(Boolean(item.checked))) : ""}${attr("style", item.align && `text-align:${item.align}`)}>${inlineHtml(item)}`);
    i++;
  }
  const tag = kind === "number" ? "ol" : "ul";
  return [`<${tag}${kind === "check" ? " data-type=\"checklist\"" : ""}${attr("start", first !== 1 && first)}>${items.map((item) => `${item}</li>`).join("")}</${tag}>`, i];
}

let counted: { blocks: EditorBlock[]; ordinals: number[] } | undefined;
/** The numbers of a document's items, counted once for the document being written. */
const ordinals = (blocks: EditorBlock[]) => (counted?.blocks === blocks ? counted : (counted = { blocks, ordinals: ordinalsOf(blocks) })).ordinals;

/** The document as HTML: semantic tags, no scripts, no handlers, safe addresses only. */
export function toHTML(value: EditorValue): string {
  try { return rangeHtml(value.blocks, 0, value.blocks.length, 0); } finally { counted = undefined; }
}
