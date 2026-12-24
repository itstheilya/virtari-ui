import { createBlock, normalizeMarks, ordinalOf, segmentsOf, type EditorBlock, type EditorMark, type EditorValue } from "./model";

const escapeText = (text: string) => text.replace(/([\\*_`[\]~])/g, "\\$1");

interface Wrap { key: string; open: string; close: string }

/* Marks open and close like brackets, so a run that is bold and partly italic comes out as `**a _b_**`. */
function inline(block: EditorBlock): string {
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
  for (const segment of segmentsOf(block)) {
    const wanted: Wrap[] = [];
    if (segment.href !== undefined) wanted.push({ key: `link:${segment.href}`, open: "[", close: `](${segment.href.replace(/[()\s]/g, encodeURIComponent)})` });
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
    out += segment.code && body.trim() ? `\`${body}\`` : escapeText(body);
  }
  closeTo(0);
  return out;
}

/** The document as Markdown. Marks become `**bold**`, `_italic_`, `~~strike~~`, `` `code` `` and `[links](url)`. */
export function toMarkdown(value: EditorValue): string {
  const list = (block: EditorBlock) => block.type === "bullet" || block.type === "number" || block.type === "check";
  let out = "";
  value.blocks.forEach((block, index) => {
    const previous = value.blocks[index - 1];
    if (previous) out += list(previous) && list(block) ? "\n" : "\n\n";
    switch (block.type) {
      case "h1": out += `# ${inline(block)}`; break;
      case "h2": out += `## ${inline(block)}`; break;
      case "h3": out += `### ${inline(block)}`; break;
      case "bullet": out += `- ${inline(block)}`; break;
      case "number": out += `${ordinalOf(value.blocks, index)}. ${inline(block)}`; break;
      case "check": out += `- [${block.checked ? "x" : " "}] ${inline(block)}`; break;
      case "quote": out += inline(block).split("\n").map((line) => `> ${line}`).join("\n"); break;
      case "code": out += `\`\`\`${block.language ?? ""}\n${block.text}\n\`\`\``; break;
      case "divider": out += "---"; break;
      case "image": out += `![${escapeText(block.text)}](${block.src ?? ""})`; break;
      default: out += inline(block);
    }
  });
  return out;
}

const INLINE = /\\([\\*_`[\]~])|`([^`\n]+)`|\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*|__(?=\S)([\s\S]+?)(?<=\S)__|~~(?=\S)([\s\S]+?)(?<=\S)~~|\*(?=\S)([^*]+?)(?<=\S)\*|(?<![A-Za-z0-9])_(?=\S)([^_]+?)(?<=\S)_(?![A-Za-z0-9])|\[((?:\\.|[^\]\\])*)\]\(([^)\s]*)\)/g;

function parseInline(source: string): { text: string; marks: EditorMark[] } {
  let text = "";
  const marks: EditorMark[] = [];
  let last = 0;
  const nested = (inner: string, type: EditorMark["type"], href?: string) => {
    const child = parseInline(inner);
    const start = text.length;
    for (const mark of child.marks) marks.push({ ...mark, start: mark.start + start, end: mark.end + start });
    text += child.text;
    if (child.text) marks.push(href === undefined ? { type, start, end: text.length } : { type, start, end: text.length, href });
  };
  for (const match of source.matchAll(INLINE)) {
    text += source.slice(last, match.index);
    last = match.index + match[0].length;
    const [, escaped, code, strong, strongAlt, strike, emphasis, emphasisAlt, label, href] = match;
    if (escaped !== undefined) text += escaped;
    else if (code !== undefined) { marks.push({ type: "code", start: text.length, end: text.length + code.length }); text += code; }
    else if (strong !== undefined || strongAlt !== undefined) nested((strong ?? strongAlt)!, "bold");
    else if (strike !== undefined) nested(strike, "strike");
    else if (emphasis !== undefined || emphasisAlt !== undefined) nested((emphasis ?? emphasisAlt)!, "italic");
    else if (label !== undefined) nested(label, "link", decodeURIComponent(href ?? ""));
  }
  text += source.slice(last);
  return { text, marks: normalizeMarks(marks, text.length) };
}

function textBlock(type: EditorBlock["type"], source: string, fields: Partial<EditorBlock> = {}): EditorBlock {
  const { text, marks } = parseInline(source);
  return createBlock(type, marks.length ? { text, marks, ...fields } : { text, ...fields });
}

/**
 * Reads the Markdown that `toMarkdown` writes, and common Markdown beyond it.
 * Headings below level three become level three, nested lists become flat,
 * and tables and raw HTML stay as paragraph text.
 */
export function fromMarkdown(markdown: string): EditorValue {
  const blocks: EditorBlock[] = [];
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push(textBlock("paragraph", paragraph.join(" ")));
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = /^\s*(```|~~~)\s*([\w+-]*)\s*$/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i]!.trimStart().startsWith(fence[1]!); i++) body.push(lines[i]!);
      blocks.push(createBlock("code", fence[2] ? { text: body.join("\n"), language: fence[2] } : { text: body.join("\n") }));
      continue;
    }
    if (!line.trim()) { flush(); continue; }
    let match: RegExpExecArray | null;
    if ((match = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line))) { flush(); blocks.push(textBlock(`h${Math.min(3, match[1]!.length)}` as "h1", match[2]!)); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); blocks.push(createBlock("divider")); continue; }
    if ((match = /^\s*!\[((?:\\.|[^\]\\])*)\]\(([^)\s]*)\)\s*$/.exec(line))) { flush(); blocks.push(createBlock("image", { text: match[1]!.replace(/\\(.)/g, "$1"), src: match[2]! })); continue; }
    if ((match = /^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/.exec(line))) { flush(); blocks.push(textBlock("check", match[2]!, { checked: match[1] !== " " })); continue; }
    if ((match = /^\s*[-*+]\s+(.*)$/.exec(line))) { flush(); blocks.push(textBlock("bullet", match[1]!)); continue; }
    if ((match = /^\s*\d+[.)]\s+(.*)$/.exec(line))) { flush(); blocks.push(textBlock("number", match[1]!)); continue; }
    if ((match = /^\s*>\s?(.*)$/.exec(line))) {
      flush();
      const quoted = [match[1]!];
      while (i + 1 < lines.length && (match = /^\s*>\s?(.*)$/.exec(lines[i + 1]!))) { quoted.push(match[1]!); i++; }
      blocks.push(textBlock("quote", quoted.join("\n")));
      continue;
    }
    paragraph.push(line.trim());
  }
  flush();
  return { version: 1, blocks: blocks.length ? blocks : [createBlock()] };
}
