/* HTML out. Everything is escaped, and an address is written only when it is safe. */
import { COLOR_KEYS, EXPORT_COLORS, EXPORT_HIGHLIGHTS, readColor } from "./colors";
import { escapeHtml } from "./html-tokens";
import { segmentsOf } from "./marks";
import { childrenEnd, headingLevel, isListBlock, isUnknownBlock } from "./model";
import { isSafeLinkUrl, safeImageSource } from "./safe-url";
import type { EditorBlock, EditorColorKey, EditorText, EditorValue } from "./types";

const attr = (name: string, value: string | number | undefined | false) => (value === undefined || value === false || value === "" ? "" : ` ${name}="${escapeHtml(String(value))}"`);
const isKey = (value: string): value is EditorColorKey => (COLOR_KEYS as readonly string[]).includes(value);

/** The inline HTML of a text: its marks as nested tags. */
export function inlineHtml(unit: EditorText): string {
  let out = "";
  for (const segment of segmentsOf(unit)) {
    let piece = escapeHtml(segment.text).replace(/\n/g, "<br>");
    if (segment.code) piece = `<code>${piece}</code>`;
    if (segment.strike) piece = `<s>${piece}</s>`;
    if (segment.underline) piece = `<u>${piece}</u>`;
    if (segment.italic) piece = `<em>${piece}</em>`;
    if (segment.bold) piece = `<strong>${piece}</strong>`;
    const ink = readColor(segment.color), fill = readColor(segment.highlight);
    if (ink) piece = `<span${attr("data-color", ink)}${attr("style", `color:${isKey(ink) ? EXPORT_COLORS[ink] : ink}`)}>${piece}</span>`;
    if (fill) piece = `<mark${attr("data-color", fill)}${attr("style", `background-color:${isKey(fill) ? EXPORT_HIGHLIGHTS[fill] : fill}`)}>${piece}</mark>`;
    if (segment.mention !== undefined) piece = `<span data-mention="${escapeHtml(segment.mention)}"${attr("data-trigger", segment.text[0])}>${piece}</span>`;
    if (segment.comment) piece = `<span${attr("data-comment", segment.comment)}>${piece}</span>`;
    if (segment.href !== undefined && isSafeLinkUrl(segment.href)) piece = `<a${attr("href", segment.href)}>${piece}</a>`;
    out += piece;
  }
  return out;
}

function blockHtml(block: EditorBlock, indent: number): string {
  const place = `${attr("data-indent", indent > 0 && indent)}${attr("style", block.align && `text-align:${block.align}`)}`;
  // A block of a later release goes out whole, so that release can read it back.
  if (isUnknownBlock(block)) return `<div${attr("data-indent", indent > 0 && indent)}${attr("data-block", JSON.stringify(block))}></div>`;
  const level = headingLevel(block.type);
  if (level) return `<h${level}${place}>${inlineHtml(block)}</h${level}>`;
  switch (block.type) {
    case "quote": return `<blockquote${place}>${inlineHtml(block)}</blockquote>`;
    case "callout": return `<aside${attr("data-callout", block.tone ?? "info")}${place}>${inlineHtml(block)}</aside>`;
    case "code": return `<pre${attr("data-indent", indent > 0 && indent)}><code${attr("class", block.language && `language-${block.language}`)}>${escapeHtml(block.text)}</code></pre>`;
    case "divider": return "<hr>";
    case "image": {
      const src = safeImageSource(block.src);
      if (!src) return "";
      const image = `<img${attr("src", src)}${attr("alt", block.text)}>`;
      return block.caption || (block.width && block.width !== "full") ? `<figure${attr("data-width", block.width)}>${image}${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>` : image;
    }
    case "table": {
      const rows = block.table?.rows ?? [];
      const row = (cells: EditorText[], tag: string) => `<tr>${cells.map((cell) => `<${tag}>${inlineHtml(cell)}</${tag}>`).join("")}</tr>`;
      const head = block.table?.header && rows.length ? `<thead>${row(rows[0]!, "th")}</thead>` : "";
      return `<table>${head}<tbody>${rows.slice(head ? 1 : 0).map((cells) => row(cells, "td")).join("")}</tbody></table>`;
    }
    case "embed": return `<div${attr("data-embed", block.kind ?? "embed")}${attr("data-data", block.data ? JSON.stringify(block.data) : undefined)}></div>`;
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
      out += `<details${block.collapsed ? "" : " open"}${attr("data-indent", level > 0 && level)}><summary>${inlineHtml(block)}</summary>${rangeHtml(blocks, i + 1, end, (block.indent ?? 0) + 1)}</details>`;
      i = end;
    } else if (isListBlock(block)) {
      const [list, next] = listHtml(blocks, i, to, block.indent ?? 0);
      out += list;
      i = next;
    } else {
      out += blockHtml(block, level);
      i++;
    }
  }
  return out;
}

/** One list at `level`, starting at `from`: items of one kind, each holding the deeper blocks that follow it. Returns the HTML and where it stopped. */
function listHtml(blocks: EditorBlock[], from: number, to: number, level: number): [string, number] {
  const kind = blocks[from]!.type, tag = kind === "number" ? "ol" : "ul";
  let out = `<${tag}${kind === "check" ? " data-type=\"checklist\"" : ""}>`, i = from;
  while (i < to && blocks[i]!.type === kind && (blocks[i]!.indent ?? 0) === level) {
    const item = blocks[i]!;
    let end = i + 1;
    while (end < to && (blocks[end]!.indent ?? 0) > level) end++;
    out += `<li${kind === "check" ? attr("data-checked", String(Boolean(item.checked))) : ""}${attr("style", item.align && `text-align:${item.align}`)}>${inlineHtml(item)}${rangeHtml(blocks, i + 1, end, level + 1)}</li>`;
    i = end;
  }
  return [`${out}</${tag}>`, i];
}

/** The document as HTML: semantic tags, no scripts, no handlers, safe addresses only. */
export function toHTML(value: EditorValue): string {
  return rangeHtml(value.blocks, 0, value.blocks.length, 0);
}
