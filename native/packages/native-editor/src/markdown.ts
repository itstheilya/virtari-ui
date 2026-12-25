/* Markdown out. What Markdown has no words for is written as the small HTML that `fromMarkdown` reads back. */
import { escapeHtml } from "./html-tokens";
import { inlineHtml } from "./html-write";
import { segmentsOf } from "./marks";
import { childrenEnd, headingLevel, isListBlock, isUnknownBlock, ordinalsOf } from "./model";
import type { EditorBlock, EditorCalloutTone, EditorText, EditorValue } from "./types";

export { fromMarkdown } from "./markdown-read";

const escapeText = (text: string) => text.replace(/([\\*_`[\]~<|])/g, "\\$1");
/** A line that would start a heading, list or quote keeps its first character as text. */
const escapeLead = (text: string) => text.replace(/^(\d+)([.)]\s)/, "$1\\$2").replace(/^([#>+-])/, "\\$1");

export const ALERTS: Record<EditorCalloutTone, string> = { info: "NOTE", success: "TIP", warning: "WARNING", danger: "CAUTION", neutral: "IMPORTANT" };

interface Wrap { key: string; open: string; close: string }

/* Marks open and close like brackets, so a run that is bold and partly italic comes out as `**a _b_**`. */
export function inlineMarkdown(unit: EditorText): string {
  let out = "";
  const open: Wrap[] = [];
  const closeTo = (depth: number) => {
    if (open.length <= depth) return;
    // A closing marker cannot follow a space, so trailing spaces move outside it.
    const space = /\s*$/.exec(out)![0];
    out = out.slice(0, out.length - space.length);
    while (open.length > depth) out += open.pop()!.close;
    out += space;
  };
  for (const segment of segmentsOf(unit)) {
    const wanted: Wrap[] = [];
    if (segment.comment) wanted.push({ key: `comment:${segment.comment}`, open: `<span data-comment="${escapeHtml(segment.comment)}">`, close: "</span>" });
    if (segment.href !== undefined) wanted.push({ key: `link:${segment.href}`, open: "[", close: `](${segment.href.replace(/[()\s]/g, encodeURIComponent)})` });
    if (segment.mention !== undefined) wanted.push({ key: `mention:${segment.mention}`, open: `<span data-mention="${escapeHtml(segment.mention)}" data-trigger="${escapeHtml(segment.text[0] ?? "@")}">`, close: "</span>" });
    if (segment.color) wanted.push({ key: `color:${segment.color}`, open: `<span data-color="${escapeHtml(segment.color)}">`, close: "</span>" });
    if (segment.highlight) wanted.push({ key: `highlight:${segment.highlight}`, open: segment.highlight === "yellow" ? "<mark>" : `<mark data-color="${escapeHtml(segment.highlight)}">`, close: "</mark>" });
    if (segment.underline) wanted.push({ key: "underline", open: "<u>", close: "</u>" });
    if (segment.bold) wanted.push({ key: "bold", open: "**", close: "**" });
    if (segment.italic) wanted.push({ key: "italic", open: "_", close: "_" });
    if (segment.strike) wanted.push({ key: "strike", open: "~~", close: "~~" });
    let keep = 0;
    while (keep < open.length && wanted.some((wrap) => wrap.key === open[keep]!.key)) keep++;
    closeTo(keep);
    let body = segment.text;
    const fresh = wanted.filter((wrap) => !open.some((item) => item.key === wrap.key));
    if (fresh.length && body.trim()) {
      const lead = /^\s*/.exec(body)![0];
      out += lead;
      body = body.slice(lead.length);
      for (const wrap of fresh) { out += wrap.open; open.push(wrap); }
    }
    if (segment.code && body.trim()) {
      const fence = "`".repeat(Math.max(0, ...(body.match(/`+/g) ?? []).map((run) => run.length)) + 1);
      out += fence.length > 1 ? `${fence} ${body} ${fence}` : `\`${body}\``;
    } else out += escapeText(body);
  }
  closeTo(0);
  return out;
}

function tableMarkdown(block: EditorBlock): string {
  const rows = block.table?.rows ?? [];
  if (!rows.length) return "";
  const line = (cells: EditorText[]) => `| ${cells.map((cell) => inlineMarkdown(cell).replace(/\n/g, "<br>") || " ").join(" | ")} |`;
  // A Markdown table always has a title row. Without one, the titles are left empty.
  const head = block.table?.header ? rows[0]! : rows[0]!.map(() => ({ text: "" }));
  const body = block.table?.header ? rows.slice(1) : rows;
  return [line(head), `| ${head.map(() => "---").join(" | ")} |`, ...body.map(line)].join("\n");
}

function blockMarkdown(block: EditorBlock, ordinal: number): string {
  const level = headingLevel(block.type);
  if (block.align && block.align !== "start" && (level || block.type === "paragraph")) {
    const tag = level ? `h${level}` : "p";
    return `<${tag} align="${block.align}">${inlineHtml(block)}</${tag}>`;
  }
  if (level) return `${"#".repeat(level)} ${inlineMarkdown(block)}`;
  if (isUnknownBlock(block)) return `<!-- block:${JSON.stringify(block).replace(/>/g, "\\u003e")} -->`;
  switch (block.type) {
    case "bullet": return `- ${inlineMarkdown(block)}`;
    case "number": return `${ordinal}. ${inlineMarkdown(block)}`;
    case "check": return `- [${block.checked ? "x" : " "}] ${inlineMarkdown(block)}`;
    case "quote": return inlineMarkdown(block).split("\n").map((line) => `> ${line}`).join("\n");
    case "callout": return [`[!${ALERTS[block.tone ?? "info"]}]`, ...inlineMarkdown(block).split("\n")].map((line) => `> ${line}`).join("\n");
    case "code": {
      const fence = "`".repeat(Math.max(3, ...(block.text.match(/`{3,}/g) ?? []).map((run) => run.length + 1)));
      return `${fence}${block.language ?? ""}\n${block.text}\n${fence}`;
    }
    case "divider": return "---";
    case "image": {
      if (block.width && block.width !== "full") return `<figure data-width="${block.width}"><img src="${escapeHtml(block.src ?? "")}" alt="${escapeHtml(block.text)}">${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>`;
      return `![${escapeText(block.text)}](${(block.src ?? "").replace(/[()\s]/g, encodeURIComponent)}${block.caption ? ` "${block.caption.replace(/"/g, "'")}"` : ""})`;
    }
    case "table": return tableMarkdown(block);
    // `>` would end the comment early, so it is written as its escape.
    case "embed": return `<!-- embed:${(block.kind ?? "embed").replace(/[^\w-]/g, "")} ${JSON.stringify(block.data ?? {}).replace(/>/g, "\\u003e")} -->`;
    default: return escapeLead(inlineMarkdown(block));
  }
}

function rangeMarkdown(blocks: EditorBlock[], ordinals: number[], from: number, to: number, base: number): string {
  let out = "";
  for (let i = from; i < to; i++) {
    const block = blocks[i]!, previous = i > from ? blocks[i - 1] : undefined;
    const pad = "    ".repeat(Math.max(0, (block.indent ?? 0) - base));
    if (previous) out += isListBlock(previous) && isListBlock(block) ? "\n" : "\n\n";
    if (block.type === "toggle") {
      const end = Math.min(to, childrenEnd(blocks, i));
      const inner = rangeMarkdown(blocks, ordinals, i + 1, end, (block.indent ?? 0) + 1);
      out += `<details${block.collapsed ? "" : " open"}>\n<summary>${inlineHtml(block)}</summary>\n${inner ? `\n${inner}\n` : ""}\n</details>`;
      i = end - 1;
    } else out += blockMarkdown(block, ordinals[i] ?? 1).split("\n").map((line) => pad + line).join("\n");
  }
  return out;
}

/**
 * The document as Markdown, with tables, nested lists, to-dos and code. Marks
 * become `**bold**`, `_italic_`, `~~strike~~`, `` `code` `` and `[links](url)`;
 * underline, colors, mentions, alignment, toggles and embeds are written as HTML.
 */
export function toMarkdown(value: EditorValue): string {
  return rangeMarkdown(value.blocks, ordinalsOf(value.blocks), 0, value.blocks.length, 0);
}
