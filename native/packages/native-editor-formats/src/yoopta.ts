/*
 * Yoopta JSON, as react-yoopta-editor stores it, to the native document and
 * back. The shapes are those of the @yoopta 6.0.3 plugins.
 *
 * A Yoopta block is kept in `source` unless the native block alone writes it
 * again, and is written back as it is while the block still says what it says.
 * What Yoopta has no element for rides in `props.vds` of the block's element,
 * or as a plain prop of a text leaf, which Yoopta keeps and ignores.
 */
import type { EditorAlignment, EditorBlock, EditorBlockType, EditorItem, EditorMark, EditorTableCell, EditorText, EditorValue } from "@virtari-packages/native-editor-document";
import { fillCss, fillKey, inkCss, inkKey } from "./colors";
import { isSafeLinkUrl, MAX_INDENT, normalizeMarks, safeImageSource } from "./native";
import {
  asArray, asCount, asString, carried, carryWhole, deepEqual, emptyValue, flatten, idMaker, isRecord, layout, piecesOf, readStored, sameBlock, scrub, sumOf, wholeAt, withSource,
  MAX_DEPTH, OBJECT, SOURCE_MARK, otherMarks, restoreMarks, tidyBlock, tidyText, type Json,
} from "./shared";

const FORMAT = "yoopta" as const;

const TEXT_TYPES: Record<string, [block: string, element: string]> = {
  paragraph: ["Paragraph", "paragraph"], h1: ["HeadingOne", "heading-one"], h2: ["HeadingTwo", "heading-two"], h3: ["HeadingThree", "heading-three"],
  quote: ["Blockquote", "blockquote"], callout: ["Callout", "callout"], bullet: ["BulletedList", "bulleted-list"], number: ["NumberedList", "numbered-list"], check: ["TodoList", "todo-list"],
};
const FROM_TEXT_TYPE: Record<string, string> = Object.fromEntries(Object.entries(TEXT_TYPES).map(([native, [block]]) => [block, native]));
const THEMES: Record<string, string> = { neutral: "default", info: "info", success: "success", warning: "warning", danger: "error" };
const TONES: Record<string, string> = Object.fromEntries(Object.entries(THEMES).map(([tone, theme]) => [theme, tone]));
const LEAF_MARKS: ReadonlyArray<[EditorMark["type"], string]> = [["bold", "bold"], ["italic", "italic"], ["underline", "underline"], ["strike", "strike"], ["code", "code"], ["sub", "sub"], ["sup", "sup"]];
const LEAF_KEYS = new Set(["text", "bold", "italic", "underline", "strike", "code", "sub", "sup", "highlight", "fontFamily", "fontSize", "textTransform", "comments"]);
const CASES = ["uppercase", "lowercase", "capitalize"];
const ALIGN = ["left", "center", "right"];
const TOC = { depth: 3, title: "Table of Contents", headingTypes: ["HeadingOne", "HeadingTwo", "HeadingThree"], showNumbers: false, collapsible: false, nodeType: "void" };
const SETTINGS = { controls: true, loop: false, muted: false, autoPlay: false };

const el = (id: string, type: string, children: unknown[], props?: Json): Json => ({ id, type, children, ...(props ? { props } : null) });
const leaf = (text = ""): Json => ({ text });
const shellOf = (node: Json): Json => { const { children: _children, ...shell } = node; return shell; };
const indentOf = (block: EditorBlock | undefined) => (typeof block?.indent === "number" && block.indent > 0 ? Math.min(MAX_INDENT, Math.floor(block.indent)) : 0);
const propsOf = (node: Json | undefined): Json => (isRecord(node?.props) ? node.props : {});
const kidsOf = (node: Json | undefined): Json[] => asArray(node?.children).filter(isRecord);
const isLeaf = (node: Json) => typeof node.text === "string" && !Array.isArray(node.children);

/* ── Inline ──────────────────────────────────────────────────────────── */

const linkEl = (id: string, url: string, children: unknown[]): Json => el(id, "link", children, { url, target: "_self", rel: "noopener noreferrer", title: "", nodeType: "inline" });
/** A mention holds one empty leaf. The marks on the name ride on that leaf. */
const mentionEl = (id: string, mark: EditorMark, text: string, inside: Json = leaf()): Json => {
  const trigger = asString(mark.trigger, "@") || "@";
  return el(id, "mention", [inside], { id: asString(mark.id), name: text.startsWith(trigger) ? text.slice(trigger.length) : text, type: trigger === "#" ? "page" : "user", nodeType: "inlineVoid" });
};
const mathEl = (id: string, latex: string): Json => el(id, "math-inline", [leaf()], { latex, nodeType: "inlineVoid" });

interface Run { text: string; marks: EditorMark[]; units: number; owner: string }
const from = (node: Json, made: Json): { source: EditorMark["source"] } | null => (deepEqual(node, made) ? null : { source: { format: FORMAT, data: { node } } });

function readLeaf(node: Json, run: Run, start = run.text.length): void {
  if (start === run.text.length) run.text += asString(node.text);
  const end = run.text.length;
  if (end === start) return;
  const push = (mark: Omit<EditorMark, "start" | "end">) => { run.marks.push({ ...mark, start, end }); };
  for (const [type, key] of LEAF_MARKS) if (node[key] === true) push({ type });
  const extra: Json = {};
  if (isRecord(node.highlight)) {
    const { color, backgroundColor, ...rest } = node.highlight;
    const ink = typeof color === "string" ? inkKey(color) : undefined, fill = typeof backgroundColor === "string" ? fillKey(backgroundColor) : undefined;
    if (ink) push({ type: "color", color: ink });
    if (fill) push({ type: "highlight", color: fill });
    const left = { ...rest, ...(ink || color === undefined ? null : { color }), ...(fill || backgroundColor === undefined ? null : { backgroundColor }) };
    if (Object.keys(left).length) extra.highlight = left;
  } else if (node.highlight !== undefined) extra.highlight = node.highlight;
  if (typeof node.fontFamily === "string" && node.fontFamily) push({ type: "font", value: node.fontFamily });
  if (typeof node.fontSize === "string" && node.fontSize) push({ type: "size", value: node.fontSize });
  if (typeof node.textTransform === "string" && CASES.includes(node.textTransform)) push({ type: "case", value: node.textTransform });
  for (const id of asArray(node.comments)) if (typeof id === "string" && id) push({ type: "comment", id });
  for (const key in node) {
    const known = LEAF_KEYS.has(key) && (key === "text" || key === "highlight" || (key === "comments" ? Array.isArray(node[key]) && (node[key] as unknown[]).every((id) => typeof id === "string" && id) : key === "fontFamily" || key === "fontSize" ? typeof node[key] === "string" && node[key] !== "" : key === "textTransform" ? CASES.includes(node[key] as string) : node[key] === true));
    if (!known) extra[key] = node[key];
  }
  if (Object.keys(extra).length) push({ type: SOURCE_MARK, source: { format: FORMAT, data: { props: extra } } });
}

function readInline(children: unknown[], run: Run, depth: number): void {
  for (const child of children) {
    if (!isRecord(child)) continue;
    if (isLeaf(child)) { readLeaf(child, run); continue; }
    const start = run.text.length, props = propsOf(child), n = run.units++;
    if (child.type === "link" && depth < MAX_DEPTH) {
      readInline(asArray(child.children), run, depth + 1);
      const url = asString(props.url);
      if (run.text.length > start && url && isSafeLinkUrl(url)) {
        const shell = shellOf(child);
        run.marks.push({ type: "link", href: url, start, end: run.text.length, ...from(shell, shellOf(linkEl(`${run.owner}-i${n}`, url, []))) });
        continue;
      }
      run.text = run.text.slice(0, start);
      run.marks = run.marks.filter((mark) => mark.end <= start);
    }
    if (child.type === "mention" && (typeof props.name === "string" || typeof props.id === "string")) {
      const trigger = asString(props.trigger) || (props.type === "page" || props.type === "channel" ? "#" : "@");
      const text = `${trigger}${asString(props.name) || asString(props.id)}`;
      run.text += text;
      const mark: EditorMark = { type: "mention", id: asString(props.id), trigger, start, end: run.text.length };
      const inside = kidsOf(child)[0];
      if (inside && isLeaf(inside) && inside.text === "") readLeaf(inside, run, start);
      run.marks.push({ ...mark, ...from(child, mentionEl(`${run.owner}-i${n}`, mark, text, inside && isLeaf(inside) ? inside : undefined)) });
    } else if (child.type === "math-inline" && typeof props.latex === "string") {
      run.text += props.latex || OBJECT;
      run.marks.push({ type: "math", value: props.latex, start, end: run.text.length, ...from(child, mathEl(`${run.owner}-i${n}`, props.latex)) });
    } else {
      run.text += flatten(child).replace(/\s+/g, " ") || OBJECT;
      run.marks.push({ type: SOURCE_MARK, start, end: run.text.length, source: { format: FORMAT, data: { node: child, n } } });
    }
  }
}

function inlineOf(children: unknown, owner: string, depth = 0): EditorText {
  const run: Run = { text: "", marks: [], units: 0, owner };
  readInline(asArray(children), run, depth);
  const marks = normalizeMarks(run.marks, run.text.length);
  return marks.length ? { text: run.text, marks } : { text: run.text };
}

const unitNode = (mark: EditorMark): Json | undefined => {
  const data = mark.type === SOURCE_MARK ? carried(mark, FORMAT) : undefined;
  return data && isRecord(data.node) ? data.node : undefined;
};
const isUnit = (mark: EditorMark) => mark.type === "mention" || mark.type === "math" || unitNode(mark) !== undefined;

function leafOf(text: string, marks: EditorMark[]): Json {
  const out: Json = { text };
  let highlight: Json | undefined;
  const comments: string[] = [];
  for (const mark of marks) {
    const key = LEAF_MARKS.find(([type]) => type === mark.type)?.[1];
    const data = carried(mark, FORMAT);
    if (key) out[key] = true;
    else if (mark.type === "color") { const css = inkCss(mark.color); if (css) highlight = { ...highlight, color: css }; }
    else if (mark.type === "highlight") { const css = fillCss(mark.color); if (css) highlight = { ...highlight, backgroundColor: css }; }
    else if (mark.type === "font" && mark.value) out.fontFamily = mark.value;
    else if (mark.type === "size" && mark.value) out.fontSize = mark.value;
    else if (mark.type === "case" && mark.value && CASES.includes(mark.value)) out.textTransform = mark.value;
    else if (mark.type === "comment" && mark.id && !comments.includes(mark.id)) comments.push(mark.id);
    else if (mark.type === SOURCE_MARK && data && isRecord(data.props)) {
      const { highlight: more, ...rest } = data.props;
      Object.assign(out, rest, { text });
      if (isRecord(more)) highlight = { ...more, ...highlight }; else if (more !== undefined && !highlight) out.highlight = more;
    }
  }
  if (highlight) out.highlight = highlight;
  if (comments.length) out.comments = comments;
  return out;
}

/** Slate keeps a text leaf on each side of an inline element, so the same is written. */
function writeInline(unit: EditorText, owner: string): Json[] {
  const out: Json[] = [];
  let link = null as { mark: EditorMark; children: Json[] } | null;
  let units = 0;
  const add = (list: Json[], node: Json) => {
    if (!isLeaf(node) && (!list.length || !isLeaf(list[list.length - 1]!))) list.push(leaf());
    list.push(node);
  };
  const close = (list: Json[]) => { if (!list.length || !isLeaf(list[list.length - 1]!)) list.push(leaf()); };
  for (const piece of piecesOf(asString(unit.text), unit.marks, isUnit)) {
    const linked = piece.marks.find((mark) => mark.type === "link" && typeof mark.href === "string" && mark.href && isSafeLinkUrl(mark.href));
    if (linked !== link?.mark) {
      if (link) close(link.children);
      if (linked) {
        const shell = carried(linked, FORMAT)?.node, children: Json[] = [];
        const made = linkEl(`${owner}-i${units++}`, linked.href!, children);
        add(out, isRecord(shell) ? { ...shell, children, props: { ...propsOf(shell), url: linked.href } } : made);
        link = { mark: linked, children };
      } else link = null;
    }
    const target = link ? link.children : out;
    const whole = piece.marks.map(unitNode).find(Boolean);
    const mention = piece.marks.find((mark) => mark.type === "mention"), math = piece.marks.find((mark) => mark.type === "math");
    const kept = carried(mention ?? math, FORMAT)?.node;
    if (whole) { units++; add(target, whole); }
    else if (mention) add(target, isRecord(kept) && kept.type === "mention" && deepEqual(readBack(kept, owner), [piece.text, mention.id, mention.trigger]) ? (units++, kept) : mentionEl(`${owner}-i${units++}`, mention, piece.text, leafOf("", piece.marks)));
    else if (math) add(target, isRecord(kept) && kept.type === "math-inline" && propsOf(kept).latex === math.value ? (units++, kept) : mathEl(`${owner}-i${units++}`, asString(math.value) || (piece.text === OBJECT ? "" : piece.text)));
    else target.push(leafOf(piece.text, piece.marks));
  }
  if (link) close(link.children);
  close(out);
  return out;
}
/** What a kept mention element reads as, to tell whether its range still stands for it. */
function readBack(node: Json, owner: string): unknown[] {
  const part = inlineOf([node], owner), mark = part.marks?.find((item) => item.type === "mention");
  return [part.text, mark?.id, mark?.trigger];
}

/* ── Blocks: in ──────────────────────────────────────────────────────── */

const draft = (type: string, fields: Partial<EditorBlock> = {}): EditorBlock => ({ id: "", type: type as EditorBlockType, text: "", ...fields });
const ratioOf = (sizes: unknown): number | undefined => {
  const width = isRecord(sizes) ? Number(sizes.width) : 0, height = isRecord(sizes) ? Number(sizes.height) : 0;
  return width > 0 && height > 0 && Number.isFinite(width / height) ? width / height : undefined;
};
const spanOf = (cell: Json) => ({ cols: asCount(propsOf(cell).colSpan, 1, 1, 200), rows: asCount(propsOf(cell).rowSpan, 1, 1, 1000) });

/** A cell Yoopta made has no side at all, so every side a cell names is one that was chosen. */
const CELL_ALIGN = ["left", "start", "center", "right", "end", "justify"];

function cellOf(node: Json, row: number, titled: boolean): EditorTableCell {
  const props = propsOf(node), id = asString(node.id);
  const cell: EditorTableCell = { id, ...inlineOf(node.children, id) };
  const { cols, rows } = spanOf(node);
  if (cols > 1) cell.colSpan = cols;
  if (rows > 1) cell.rowSpan = rows;
  const fill = typeof props.backgroundColor === "string" ? fillKey(props.backgroundColor) : undefined;
  if (fill) cell.background = fill;
  if (typeof props.align === "string" && CELL_ALIGN.includes(props.align)) cell.align = props.align as EditorAlignment;
  if (props.asHeader === true && !(row === 0 && titled)) cell.header = true;
  return cell;
}

function tableOf(root: Json): EditorBlock["table"] {
  const rows = kidsOf(root).map(kidsOf), props = propsOf(root);
  const titled = rows.length > 0 && rows[0]!.length > 0 && (props.headerRow === true || rows[0]!.every((cell) => propsOf(cell).asHeader === true));
  const { at, width } = layout(rows, spanOf);
  const grid = at.map((row, r) => Array.from({ length: width }, (_, c): EditorTableCell => {
    const spot = row[c];
    return spot?.own ? cellOf(spot.cell, r, titled) : { id: "", text: "" };
  }));
  const widths = asArray(props.columnWidths).filter((value): value is number => typeof value === "number" && value > 0);
  return { rows: grid, ...(titled ? { header: true } : null), ...(widths.length === width && width && !widths.every((value) => value === 200) ? { widths } : null) };
}

interface Pair { id: string; title?: Json; body?: Json; item?: Json }
/** The titles and bodies of tabs, a code group, steps or a carousel, whatever elements hold them. */
function pairsOf(root: Json): Pair[] {
  const kids = kidsOf(root);
  if (root.type === "tabs-container" || root.type === "code-group-container") {
    const bodies = kids.filter((child) => /-content$/.test(asString(child.type)));
    return kidsOf(kids.find((child) => /-list$/.test(asString(child.type)))).map((title) => ({ id: asString(title.id), title, body: bodies.find((body) => propsOf(body).referenceId === title.id) }));
  }
  if (root.type === "step-container") {
    return kidsOf(kids.find((child) => child.type === "step-list")).map((item) => ({ id: asString(item.id), item, title: kidsOf(item).find((child) => child.type === "step-list-item-heading"), body: kidsOf(item).find((child) => child.type === "step-list-item-content") }));
  }
  return kids.map((item) => ({ id: asString(item.id), item, body: item }));
}
function itemOf(pair: Pair): EditorItem {
  const item: EditorItem = { id: pair.id };
  if (pair.title) item.title = inlineOf(pair.title.children, asString(pair.title.id));
  const picture = pair.item?.type === "carousel-list-item" ? kidsOf(pair.body).find((child) => child.type === "image") : undefined;
  if (picture) {
    const props = propsOf(picture), src = safeImageSource(asString(props.src)), ratio = ratioOf(props.sizes);
    const extras = isRecord(propsOf(pair.item).vds) ? (propsOf(pair.item).vds as Json) : {};
    if (src) item.image = { src, ...(typeof props.alt === "string" && props.alt ? { alt: props.alt } : null), ...(ratio && extras.sized !== false ? { aspectRatio: ratio } : null) };
    // A slide in Yoopta is a picture or words. The words of a slide that has both ride beside the picture.
    if (isRecord(extras.title)) item.title = tidyText(extras.title) as unknown as EditorText;
    if (isRecord(extras.body)) item.body = tidyText(extras.body) as unknown as EditorText;
  } else if (pair.body) item.body = inlineOf(pair.body.children, asString(pair.body.id));
  return item;
}

const EXTRA_KEYS = ["align", "caption", "width", "startAt", "text"] as const;

/** The native block a Yoopta block is. Null for an accordion, which is several, and for a type with no plugin here. */
function ownBlock(node: Json): EditorBlock | null {
  const root = asArray(node.value).find(isRecord), meta = isRecord(node.meta) ? node.meta : {};
  if (!root) return null;
  const props = propsOf(root), extras = isRecord(props.vds) ? props.vds : {}, id = asString(root.id);
  let block: EditorBlock | null = null;
  const text = (): EditorText => inlineOf(root.children, id);
  const kind = asString(node.type);
  if (isRecord(extras.block) && typeof extras.block.type === "string" && extras.block.type) {
    // A block Yoopta has no plugin for, carried in a paragraph.
    const tidy = tidyBlock(extras.block);
    block = tidy ? { ...tidy, id: "" } : null;
  } else if (FROM_TEXT_TYPE[kind]) {
    const type = kind === "HeadingThree" && typeof extras.type === "string" && /^h[4-6]$/.test(extras.type) ? extras.type : FROM_TEXT_TYPE[kind]!;
    block = draft(type, text());
    if (type === "callout") block.tone = (TONES[asString(props.theme)] ?? "neutral") as EditorBlock["tone"];
    if (type === "check") block.checked = props.checked === true;
  } else if (kind === "Code") {
    block = draft("code", { text: flatten(root.children, 0, { left: 1e7 }) });
    if (typeof props.language === "string" && props.language) block.language = props.language;
  } else if (kind === "Divider") block = draft("divider");
  else if (kind === "Image" || kind === "Video") {
    const provider = isRecord(props.provider) ? props.provider : {};
    const src = safeImageSource(asString(props.src) || asString(provider.url));
    if (!src) return null;
    block = draft(kind === "Image" ? "image" : "video", { src, text: asString(props.alt) });
    const ratio = typeof extras.ratio === "number" && extras.ratio > 0 ? extras.ratio : extras.sized === false ? undefined : ratioOf(props.sizes);
    if (ratio) block.aspectRatio = ratio;
    if (kind === "Video" && typeof props.poster === "string" && safeImageSource(props.poster)) block.poster = props.poster;
  } else if (kind === "File") {
    const src = asString(props.src);
    if (!src || !isSafeLinkUrl(src)) return null;
    block = draft("file", { src, text: asString(props.name) });
    if (typeof props.size === "number" && props.size >= 0) block.bytes = props.size;
  } else if (kind === "Embed") {
    const provider = isRecord(props.provider) ? props.provider : {}, src = asString(provider.url) || asString(provider.embedUrl);
    if (!/^https?:\/\//i.test(src.trim()) || !isSafeLinkUrl(src)) return null;
    block = draft("embed", { src: src.trim() });
  } else if (kind === "Table" && root.type === "table") block = draft("table", { table: tableOf(root) });
  else if (kind === "MathBlock") block = draft("math", { text: asString(props.latex) });
  else if (kind === "TableOfContents") block = draft("toc", typeof props.title === "string" && props.title !== TOC.title ? { text: props.title } : {});
  else if (kind === "Tabs" || kind === "CodeGroup" || kind === "Steps" || kind === "Carousel") block = draft(kind === "Steps" ? "steps" : kind === "Carousel" ? "carousel" : "tabs", { items: pairsOf(root).map(itemOf) });
  if (!block) return null;
  if (EXTRA_KEYS.some((key) => extras[key] !== undefined)) {
    for (const key of EXTRA_KEYS) if (extras[key] !== undefined) (block as unknown as Json)[key] = extras[key];
    // What rode in `props.vds` came from outside like the rest.
    block = tidyBlock(block);
    if (!block) return null;
  }
  if (isRecord(extras.source) && typeof extras.source.format === "string" && extras.source.format !== FORMAT) block.source = extras.source as unknown as EditorBlock["source"];
  restoreMarks(block, extras.marks, FORMAT);
  const depth = asCount(meta.depth, 0, 0, MAX_INDENT);
  if (depth) block.indent = depth; else delete block.indent;
  if (block.align === undefined && (meta.align === "center" || meta.align === "right")) block.align = meta.align;
  return block;
}

const unknownBlock = (node: Json): EditorBlock => withSource(draft("unknown", { text: flatten(node.value).trim() }), FORMAT, { node });

interface Reading { keep: boolean }

function toggleOf(item: Json, node: Json, many: boolean): EditorBlock {
  const heading = kidsOf(item).find((child) => child.type === "accordion-list-item-heading");
  const root = asArray(node.value).find(isRecord), group = asString(propsOf(root).group) || (many ? asString(node.id) : "");
  const block = draft("toggle", { id: asString(item.id), ...inlineOf(heading?.children, asString(heading?.id)) });
  if (propsOf(item).isExpanded === false) block.collapsed = true;
  if (group) block.group = group;
  const depth = asCount(isRecord(node.meta) ? node.meta.depth : 0, 0, 0, MAX_INDENT);
  if (depth) block.indent = depth;
  return block;
}
const contentOf = (item: Json): Json | undefined => kidsOf(item).find((child) => child.type === "accordion-list-item-content");
function contentBlock(content: Json, under: EditorBlock): EditorBlock | null {
  const body = inlineOf(content.children, asString(content.id));
  return body.text ? { ...draft("paragraph", { id: asString(content.id), ...body }), indent: Math.min(MAX_INDENT, indentOf(under) + 1) } : null;
}

function readBlock(node: Json, out: EditorBlock[], reading: Reading): void {
  const root = asArray(node.value).find(isRecord);
  if (node.type === "Accordion" && root?.type === "accordion-list" && indentOf({ indent: asCount(isRecord(node.meta) ? node.meta.depth : 0, 0) } as EditorBlock) < MAX_INDENT) {
    const items = kidsOf(root), from = out.length;
    for (const item of items) {
      const toggle = toggleOf(item, node, items.length > 1), content = contentOf(item);
      out.push(reading.keep ? withSource(toggle, FORMAT, { node: item }) : toggle);
      const body = content ? contentBlock(content, toggle) : null;
      if (body) out.push(body);
    }
    const head = out[from];
    if (head && reading.keep) head.source = { format: FORMAT, data: { ...carried(head, FORMAT), list: { ...node, value: [{ ...root, children: [] }] } } };
    if (head) return;
  }
  const block = ownBlock(node);
  if (!block) { out.push(unknownBlock(node)); return; }
  block.id = asString(node.id);
  out.push(reading.keep && !block.source ? withSource(block, FORMAT, { node }) : block);
}

/* ── Blocks: out ─────────────────────────────────────────────────────── */

const metaOf = (block: EditorBlock, order: number): Json => ({ align: block.align === "center" || block.align === "right" ? block.align : "left", depth: indentOf(block), order });
const sizesOf = (ratio: number | undefined, width = 650): Json => ({ width, height: Math.round(width / (ratio && ratio > 0 ? ratio : 16 / 9)) });

function tableEl(block: EditorBlock, old?: Json): Json {
  const rows = (asArray(block.table?.rows).filter(Array.isArray) as EditorTableCell[][]).slice(0, 5000), titled = block.table?.header === true;
  const before = new Map<string, { cell: Json; row: number }>();
  const oldRows = kidsOf(old), wasTitled = old ? tableOf(old)?.header === true : false;
  oldRows.forEach((row, r) => { for (const cell of kidsOf(row)) before.set(asString(cell.id), { cell, row: r }); });
  const covered = rows.map(() => new Set<number>());
  let budget = 200000;
  const strip = ({ id: _id, source: _source, ...cell }: EditorTableCell) => cell;
  const children = rows.map((row, r) => {
    const cells: Json[] = [];
    row.forEach((cell, c) => {
      if (!isRecord(cell) || covered[r]!.has(c)) return;
      const cols = asCount(cell.colSpan, 1, 1, 200), tall = asCount(cell.rowSpan, 1, 1, 1000);
      if ((cols > 1 || tall > 1) && (budget -= cols * tall) > 0) for (let y = r; y < Math.min(rows.length, r + tall); y++) for (let x = c; x < c + cols; x++) if (y !== r || x !== c) covered[y]!.add(x);
      const id = asString(cell.id) || `${block.id}-r${r}c${c}`, was = before.get(id);
      if (was && was.row === r && wasTitled === titled && deepEqual(strip(cellOf(was.cell, r, wasTitled)), strip(cell))) { cells.push(was.cell); return; }
      const fill = fillCss(cell.background);
      cells.push(el(id, "table-data-cell", writeInline(cell, id), {
        ...(was ? propsOf(was.cell) : null), asHeader: (r === 0 && titled) || cell.header === true,
        colSpan: cols > 1 ? cols : undefined, rowSpan: tall > 1 ? tall : undefined, backgroundColor: fill, align: cell.align && CELL_ALIGN.includes(cell.align) ? cell.align : undefined,
      }));
    });
    return { ...el(`${block.id}-r${r}`, "table-row", cells), ...(oldRows[r] ? shellOf(oldRows[r]) : null) };
  });
  const widths = asArray(block.table?.widths).filter((value): value is number => typeof value === "number" && value > 0);
  const count = Math.max(0, ...rows.map((row) => row.length));
  return { ...el(asString(old?.id) || `${block.id}-0`, "table", children), props: { ...propsOf(old), headerRow: titled, headerColumn: propsOf(old).headerColumn === true, columnWidths: widths.length === count ? widths : Array.from({ length: count }, () => 200) } };
}

/** What a slide with a picture says that Yoopta's slide has no place for: its words, and that the picture states no shape. */
function slideExtras(item: EditorItem): Json | null {
  if (!safeImageSource(item.image?.src)) return null;
  const sized = typeof item.image?.aspectRatio === "number" && item.image.aspectRatio > 0;
  const vds: Json = { ...(item.title ? { title: item.title } : null), ...(item.body ? { body: item.body } : null), ...(sized ? null : { sized: false }) };
  // Set also when empty, so words that were taken off a slide do not come back from the element it was read from.
  return { vds: Object.keys(vds).length ? vds : undefined };
}

/** A new element in the place of an old one: its id, its props and whatever else the old one said that the new one does not are kept. */
function renew(old: Json | undefined, fresh: Json): Json {
  if (!old) return fresh;
  const props = { ...propsOf(old), ...propsOf(fresh) };
  return { ...shellOf(old), ...fresh, id: asString(old.id) || fresh.id, ...(Object.keys(props).length ? { props } : null) };
}

function itemsEl(block: EditorBlock, old?: Json): Json {
  const items = asArray(block.items).filter(isRecord) as unknown as EditorItem[];
  const before = new Map<string, Pair>();
  if (old) for (const pair of pairsOf(old)) before.set(pair.id, pair);
  const strip = ({ id: _id, source: _source, ...item }: EditorItem) => item;
  const same = (item: EditorItem) => { const was = before.get(item.id); return was && deepEqual(strip(itemOf(was)), strip(item)) ? was : undefined; };
  const id = asString(old?.id) || `${block.id}-0`, props: Json = { ...propsOf(old), nodeType: "block" };
  const part = (was: Json | undefined, type: string) => kidsOf(was).find((child) => child.type === type);
  const picture = (item: EditorItem, was: Json | undefined): Json[] => {
    const src = safeImageSource(item.image?.src);
    return src ? [renew(part(was, "image"), el(`${item.id}-p`, "image", [leaf()], { id: null, src, alt: item.image?.alt ?? null, srcSet: null, bgColor: null, fit: "cover", sizes: sizesOf(item.image?.aspectRatio), nodeType: "void" }))] : writeInline(item.body ?? { text: "" }, item.id);
  };
  // An item that was edited is written new over the element it came from, so what Yoopta or a plugin put on it stays.
  if (block.type === "carousel") {
    return renew(old, el(id, "carousel-container", items.map((item, order) => same(item)?.item ?? renew(before.get(item.id)?.item, el(item.id, "carousel-list-item", picture(item, before.get(item.id)?.item), { nodeType: "block", order, ...slideExtras(item) }))), props));
  }
  if (block.type === "steps") {
    const list = kidsOf(old).find((child) => child.type === "step-list");
    const steps = items.map((item, order) => {
      const was = before.get(item.id);
      return same(item)?.item ?? renew(was?.item, el(item.id, "step-list-item", [
        renew(was?.title, el(`${item.id}-h`, "step-list-item-heading", writeInline(item.title ?? { text: "" }, `${item.id}-h`), { nodeType: "block" })),
        renew(was?.body, el(`${item.id}-c`, "step-list-item-content", writeInline(item.body ?? { text: "" }, `${item.id}-c`), { nodeType: "block" })),
      ], { nodeType: "block", order }));
    });
    return renew(old, el(id, "step-container", [{ ...el(`${block.id}-l`, "step-list", steps, { nodeType: "block" }), ...(list ? shellOf(list) : null) }], props));
  }
  const code = old?.type === "code-group-container", prefix = code ? "code-group" : "tabs";
  const list = kidsOf(old).find((child) => child.type === `${prefix}-list`);
  const titles = items.map((item) => same(item)?.title ?? renew(before.get(item.id)?.title, el(item.id, `${prefix}-item-heading`, writeInline(item.title ?? { text: "" }, item.id), code ? { nodeType: "block" } : undefined)));
  const bodies = items.map((item) => same(item)?.body ?? renew(before.get(item.id)?.body, el(`${item.id}-c`, code ? "code-group-content" : "tabs-item-content", code ? [leaf(asString(item.body?.text))] : writeInline(item.body ?? { text: "" }, `${item.id}-c`), { referenceId: item.id, ...(code ? { nodeType: "block" } : null) })));
  const active = items.some((item) => item.id === props.activeTabId) ? props.activeTabId : items[0]?.id ?? null;
  return renew(old, el(id, `${prefix}-container`, [{ ...el(`${block.id}-l`, `${prefix}-list`, titles), ...(list ? shellOf(list) : null) }, ...bodies], { ...props, activeTabId: active }));
}

/** What the block says that its Yoopta element has no prop for. */
function extrasOf(block: EditorBlock): Json {
  const out: Json = {};
  for (const key of EXTRA_KEYS) {
    const value = block[key as keyof EditorBlock];
    if (value === undefined) continue;
    // Yoopta's own field says center and right. Left is what it says for a block that was never aligned, so a chosen left rides here.
    if (key === "align" && (value === "center" || value === "right")) continue;
    // Only a video and a page have a description Yoopta has no prop for.
    if (key === "text" && !((block.type === "video" || block.type === "embed") && value)) continue;
    out[key] = value;
  }
  if (block.source && block.source.format !== FORMAT) out.source = block.source;
  const marks = otherMarks(block, FORMAT);
  if (marks.length) out.marks = marks;
  return out;
}

/** The Yoopta block of one native block, new. `old` is the block it was read from: what it holds beyond the native fields is kept. */
function freshBlock(block: EditorBlock, order: number, old?: Json): Json {
  const oldRoot = asArray(old?.value).find(isRecord), id = asString(old?.id) || block.id;
  const rootId = asString(oldRoot?.id) || `${block.id}-0`;
  const make = (type: string, root: Json, whole = false): Json => {
    const extras = { ...(whole ? null : extrasOf(block)), ...(isRecord(root.props) && isRecord(root.props.vds) ? root.props.vds : null) };
    const kept = oldRoot && oldRoot.type === root.type ? propsOf(oldRoot) : {};
    const { vds: _vds, ...props } = { ...kept, ...propsOf(root) };
    return { id, type, value: [{ ...root, props: Object.keys(extras).length ? { ...props, vds: extras } : props }], meta: { ...(isRecord(old?.meta) ? old.meta : null), ...metaOf(block, order) } };
  };
  const inline = () => writeInline(block, rootId);
  const carry = () => make("Paragraph", el(rootId, "paragraph", [leaf(asString(block.text) || `[${asString(block.kind) || block.type}]`)], { nodeType: "block", vds: { block: { ...block, id: undefined, indent: undefined } } }), true);
  const heading = /^h[4-6]$/.test(block.type);
  const pair = TEXT_TYPES[heading ? "h3" : block.type];
  if (pair) {
    const props: Json = { nodeType: "block" };
    if (block.type === "callout") props.theme = THEMES[block.tone ?? "info"] ?? "info";
    if (block.type === "check") props.checked = block.checked === true;
    if (heading) props.vds = { type: block.type };
    return make(pair[0], el(rootId, pair[1], inline(), props));
  }
  switch (block.type) {
    case "code": return make("Code", el(rootId, "code", [leaf(asString(block.text))], { nodeType: "void", ...(block.language ? { language: block.language } : null), theme: "github-dark" }));
    case "divider": return make("Divider", el(rootId, "divider", [leaf()], { nodeType: "void", theme: "solid" }));
    case "image": case "video": {
      const src = safeImageSource(block.src);
      if (!src) return carry();
      const sized = typeof block.aspectRatio === "number" && block.aspectRatio > 0;
      const sizes = sizesOf(block.aspectRatio);
      // The sizes are whole pixels, so a ratio they cannot say exactly is kept beside them.
      const shared = { src, srcSet: null, bgColor: null, sizes, nodeType: "void", ...(!sized ? { vds: { sized: false } } : ratioOf(sizes) === block.aspectRatio ? null : { vds: { ratio: block.aspectRatio } }) };
      if (block.type === "image") return make("Image", el(rootId, "image", [leaf()], { id: null, alt: block.text || null, fit: "contain", ...shared }));
      return make("Video", el(rootId, "video", [leaf()], { fit: "contain", settings: SETTINGS, provider: null, poster: safeImageSource(block.poster) || null, ...shared }));
    }
    case "file": {
      const src = typeof block.src === "string" && isSafeLinkUrl(block.src) ? block.src : "";
      if (!src) return carry();
      return make("File", el(rootId, "file", [leaf()], { id: null, src, name: block.text || null, size: typeof block.bytes === "number" ? block.bytes : null, format: /\.([a-z0-9]{1,8})$/i.exec(block.text)?.[1]?.toLowerCase() ?? null, nodeType: "void" }));
    }
    case "embed": {
      const src = typeof block.src === "string" && /^https?:\/\//i.test(block.src.trim()) && isSafeLinkUrl(block.src) ? block.src.trim() : "";
      if (!src || block.kind || block.data) return carry();
      return make("Embed", el(rootId, "embed", [leaf()], { provider: { type: "unknown", id: "", url: src, embedUrl: src }, sizes: { width: 650, height: 400 }, nodeType: "void" }));
    }
    case "table": return make("Table", tableEl(block, oldRoot?.type === "table" ? oldRoot : undefined));
    case "math": return make("MathBlock", el(rootId, "math-block", [leaf()], { latex: asString(block.text), nodeType: "void" }));
    case "toc": return make("TableOfContents", el(rootId, "table-of-contents", [leaf()], { ...TOC, ...(block.text ? { title: block.text } : null) }));
    case "tabs": case "steps": case "carousel": {
      const kept = oldRoot && /-container$/.test(asString(oldRoot.type)) ? oldRoot : undefined;
      return make(block.type === "steps" ? "Steps" : block.type === "carousel" ? "Carousel" : kept?.type === "code-group-container" ? "CodeGroup" : "Tabs", itemsEl(block, kept));
    }
    default: return carry();
  }
}

function blockOut(block: EditorBlock, order: number): Json {
  const old = carried(block, FORMAT)?.node;
  if (isRecord(old)) {
    const again = block.type === ("unknown" as EditorBlockType) ? block : ownBlock(old);
    if (again && sameBlock(again, block)) return { ...old, meta: { ...(isRecord(old.meta) ? old.meta : null), order } };
  }
  return freshBlock(block, order, isRecord(old) ? old : undefined);
}

/** One accordion from the toggles at `index` on: those of one group that follow each other. A toggle that holds more than a paragraph ends it, and what it holds follows as blocks. */
function accordion(blocks: EditorBlock[], index: number, end: number, order: number): [Json, number] {
  const first = blocks[index]!, level = indentOf(first), data = carried(first, FORMAT);
  const list = isRecord(data?.list) ? data.list : undefined, listRoot = asArray(list?.value).find(isRecord);
  const items: Json[] = [];
  let at = index;
  while (at < end) {
    const toggle = blocks[at]!;
    if (toggle.type !== "toggle" || indentOf(toggle) !== level || (at > index && (!first.group || toggle.group !== first.group || isRecord(carried(toggle, FORMAT)?.list)))) break;
    let stop = at + 1;
    while (stop < end && indentOf(blocks[stop]) > level) stop++;
    const child = blocks[at + 1];
    const simple = stop === at + 2 && child!.type === "paragraph" && indentOf(child) === level + 1 && !child!.align && !!child!.text;
    const old = carried(toggle, FORMAT)?.node, was = isRecord(old) ? contentOf(old) : undefined;
    const body = simple ? child! : undefined;
    const unchanged = isRecord(old) && sameBlock(toggleOf(old, { id: first.group, meta: { depth: level }, value: [{ props: { group: toggle.group } }] }, false), toggle)
      && (body ? !!was && deepEqual(inlineOf(was.children, asString(was.id)), { text: body.text, ...(body.marks ? { marks: body.marks } : null) }) : !was || !inlineOf(was.children, "").text);
    if (unchanged) items.push(old);
    else {
      const heading = isRecord(old) ? kidsOf(old).find((kid) => kid.type === "accordion-list-item-heading") : undefined;
      const headingId = asString(heading?.id) || `${toggle.id}-h`, contentId = body?.id || asString(was?.id) || `${toggle.id}-c`;
      items.push(el(toggle.id, "accordion-list-item", [
        el(headingId, "accordion-list-item-heading", writeInline(toggle, headingId), { ...propsOf(heading), nodeType: "block" }),
        el(contentId, "accordion-list-item-content", writeInline(body ?? { text: "" }, contentId), { ...propsOf(was), nodeType: "block" }),
      ], { ...(isRecord(old) ? propsOf(old) : null), nodeType: "block", isExpanded: !toggle.collapsed }));
    }
    at = simple ? stop : at + 1;
    if (!simple && stop > at) break;
  }
  const many = items.length > 1, id = asString(list?.id) || (many && first.group ? first.group : `${first.id}-a`);
  // The group is written only where the block's own id does not already say it.
  const group = first.group && !(many && first.group === id) ? first.group : undefined;
  const props = { ...propsOf(listRoot), nodeType: "block", group };
  const root = { ...(listRoot ? shellOf(listRoot) : null), ...el(asString(listRoot?.id) || `${id}-0`, "accordion-list", items, props) };
  return [{ ...(list ? { ...list, value: undefined } : null), id, type: "Accordion", value: [root], meta: isRecord(list?.meta) ? { ...list.meta, depth: level, order } : metaOf({ ...first, align: undefined }, order) }, at];
}

function writeAll(blocks: EditorBlock[]): Json[] {
  const out: Json[] = [];
  for (let i = 0; i < blocks.length;) {
    const kept = wholeAt(blocks, i, blocks.length, FORMAT);
    if (kept) { out.push({ ...kept.whole, meta: { ...(isRecord(kept.whole.meta) ? kept.whole.meta : null), order: out.length } }); i += kept.span; continue; }
    if (blocks[i]!.type === "toggle") {
      const [node, next] = accordion(blocks, i, blocks.length, out.length);
      out.push(node);
      i = next;
    } else out.push(blockOut(blocks[i++]!, out.length));
  }
  return out;
}

const cleanKeys = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/* ── The document ────────────────────────────────────────────────────── */

/**
 * Reads a document stored by react-yoopta-editor: its value as JSON or as
 * text. Never throws: what cannot be read gives an empty document. A block of
 * a plugin with no block here is kept and written back by `toYoopta`.
 */
export function fromYoopta(stored: unknown): EditorValue {
  try {
    const state = scrub(readStored(stored));
    if (!isRecord(state)) return emptyValue();
    const nodes = Object.values(state).filter((node): node is Json => isRecord(node) && typeof node.type === "string" && Array.isArray(node.value));
    const orderOf = (node: Json) => (isRecord(node.meta) && typeof node.meta.order === "number" && Number.isFinite(node.meta.order) ? node.meta.order : Infinity);
    nodes.sort((a, b) => { const one = orderOf(a), two = orderOf(b); return one === two ? 0 : one < two ? -1 : 1; });
    const id = idMaker(), blocks: EditorBlock[] = [];
    const finish = (slice: EditorBlock[], make: (wanted?: unknown) => string) => {
      for (const block of slice) {
        block.id = make(block.id);
        for (const row of block.table?.rows ?? []) for (const cell of row) if (!cell.id) cell.id = make();
      }
    };
    const rebuilt = (slice: EditorBlock[], order: number) => cleanKeys(writeAll(slice).map((node) => ({ ...node, meta: { ...(node.meta as Json), order } })));
    for (const node of nodes) {
      const order = orderOf(node);
      let slice: EditorBlock[] = [];
      readBlock(node, slice, { keep: false });
      finish(slice, (wanted) => asString(wanted));
      if (!slice.length || !deepEqual(rebuilt(slice, order), [node])) {
        slice = [];
        readBlock(node, slice, { keep: true });
        if (!slice.length) slice.push(unknownBlock(node));
        finish(slice, id);
        if (!deepEqual(rebuilt(slice, order), [node])) carryWhole(slice, FORMAT, node);
      } else finish(slice, id);
      for (const block of slice) blocks.push(block);
    }
    if (!blocks.length) {
      const only: EditorBlock = { id: id(), type: "paragraph", text: "", source: { format: FORMAT, data: { gone: true } } };
      (only.source!.data as Json).sum = sumOf([only], FORMAT);
      blocks.push(only);
    }
    const value: EditorValue = { version: 1, blocks };
    // The last check is the whole document: when the blocks together do not give it back, it rides on the first block until something is edited.
    const first = blocks[0]!;
    if (!deepEqual(toYoopta(value), state)) first.source = { format: FORMAT, data: { ...carried(first, FORMAT), all: state, allSum: sumOf(blocks, FORMAT) } };
    return value;
  } catch {
    return emptyValue();
  }
}

/**
 * Writes the document as a Yoopta value for react-yoopta-editor: a map from
 * block id to block, in order. A block read from Yoopta and not edited since
 * is written exactly as it was read. No unsafe address is written.
 */
export function toYoopta(value: EditorValue): Json {
  try {
    const blocks = (isRecord(value) ? asArray(value.blocks) : []).filter((block): block is EditorBlock => isRecord(block) && typeof block.type === "string" && typeof block.id === "string") as EditorBlock[];
    const first = carried(blocks[0], FORMAT);
    if (first && isRecord(first.all) && first.allSum === sumOf(blocks, FORMAT)) return first.all;
    if (blocks.length === 1 && first?.gone === true && first.sum === sumOf(blocks, FORMAT)) return {};
    const out: Json = {};
    for (const node of scrub(writeAll(blocks))) {
      let id = asString(node.id) || "block";
      while (id in out) id = `${id}-2`;
      out[id] = id === node.id ? node : { ...node, id };
    }
    return cleanKeys(out);
  } catch {
    return {};
  }
}
