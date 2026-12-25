/*
 * What the HTML of a document carries beyond Lexical's own import and export,
 * so that it means the same to the native editor: checklist state, indent,
 * colors as keys, comments, case, fonts, and code as one `pre` of plain text.
 * Everything here adds to what the nodes already do; none of it replaces it.
 */
import { $createCodeNode, CodeNode } from "@lexical/code";
import { ListItemNode, ListNode } from "@lexical/list";
import { $createMarkNode, MarkNode } from "@lexical/mark";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import {
  $isElementNode,
  $isTextNode,
  isHTMLElement,
  ParagraphNode,
  TextNode,
  type DOMConversion,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type HTMLConfig,
  type Klass,
  type LexicalEditor,
  type LexicalNode,
  type TextFormatType,
} from "lexical";
import { EditorMentionNode } from "./EditorMentionNode";
import {
  exportHighlightColor,
  exportTextColor,
  highlightColorKey,
  highlightColorValue,
  textColorKey,
  textColorValue,
  toHexColor,
} from "./colors";

/* ── Inline styles ───────────────────────────────────────────────────── */

const COLOR =
  /^(#[0-9a-f]{3,8}|(rgb|hsl|oklch|oklab|lab|lch)a?\([\d\s.,%/a-z-]+\)|[a-z]+|var\(--[\w-]+(,\s*#[0-9a-f]{3,8})?\))$/i;
const FONT_SIZE =
  /^(\d*\.?\d+(px|pt|em|rem|%)|var\(--[\w-]+\)|(xx?-)?(small|large)|medium|smaller|larger)$/i;
const FONT_FAMILY = /^(var\(--[\w-]+\)|[\w\s,'"-]+)$/;
// A color that is the page's own ink or paper would vanish in the other theme.
const NO_COLOR =
  /^(inherit|initial|unset|revert|transparent|currentcolor|black|white|windowtext|#000(000)?|#fff(fff)?|rgba?\(0,0,0(,1)?\)|rgba?\(255,255,255(,1)?\)|rgba\(\d+,\d+,\d+,0\))$/i;

/** A value that is one of the allowed kinds and cannot load or run anything. */
function safeValue(value: string | undefined, allowed: RegExp): string | null {
  const next = (value ?? "").trim();

  if (!next || next.length > 160 || !allowed.test(next)) return null;
  if (/url\s*\(|expression|image|\\|javascript:/i.test(next)) return null;
  return next;
}

function safeColor(value: string | undefined): string | null {
  const next = safeValue(value, COLOR);

  return next && !NO_COLOR.test(next.replace(/\s+/g, "")) ? next : null;
}

export interface EditorInlineStyle {
  color?: string;
  "background-color"?: string;
  "font-family"?: string;
  "font-size"?: string;
}

/**
 * The inline styles an element may bring into a document: text color,
 * highlight, font family and font size, each checked. Nothing else is read.
 */
export function readInlineStyle(element: HTMLElement): EditorInlineStyle {
  const { style } = element;
  const out: EditorInlineStyle = {};
  const isMark = element.nodeName === "MARK";
  const key = element.getAttribute("data-color");
  const color = isMark
    ? null
    : (textColorValue(key) ??
      safeColor(style.color) ??
      (element.nodeName === "FONT"
        ? safeColor(element.getAttribute("color") ?? undefined)
        : null));
  const fill =
    (isMark ? highlightColorValue(key) : null) ??
    highlightColorValue(element.getAttribute("data-highlight")) ??
    safeColor(style.backgroundColor);
  const family = safeValue(style.fontFamily, FONT_FAMILY);
  const size = safeValue(style.fontSize, FONT_SIZE);

  if (color) {
    const known = textColorKey(color);

    out.color = known ? (textColorValue(known) ?? color) : toHexColor(color);
  }
  if (fill) {
    const known = highlightColorKey(fill);

    out["background-color"] = known
      ? (highlightColorValue(known) ?? fill)
      : toHexColor(fill);
  }
  if (family) out["font-family"] = family;
  if (size) out["font-size"] = size;
  return out;
}

function readTextTransform(element: HTMLElement): TextFormatType | null {
  const value = element.style.textTransform;

  return value === "uppercase" || value === "lowercase" || value === "capitalize"
    ? value
    : null;
}

const STYLE_ORDER = ["color", "background-color", "font-family", "font-size"];

function parseStyle(style: string): Map<string, string> {
  const out = new Map<string, string>();

  for (const part of style.split(";")) {
    const at = part.indexOf(":");

    if (at > 0) out.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
  return out;
}

function mergeStyle(current: string, added: EditorInlineStyle): string {
  const style = parseStyle(current);

  for (const [name, value] of Object.entries(added)) {
    // The nearest element decides, so a style already set stays.
    if (!style.has(name)) style.set(name, value);
  }
  // One order, so the same styles are the same string however they were nested.
  const order = (name: string) => {
    const at = STYLE_ORDER.indexOf(name);

    return at < 0 ? STYLE_ORDER.length : at;
  };

  return [...style]
    .sort(([a], [b]) => order(a) - order(b))
    .map(([name, value]) => `${name}: ${value};`)
    .join(" ");
}

/* ── Import ──────────────────────────────────────────────────────────── */

type Matcher = (element: HTMLElement) => DOMConversion | null;

/** The conversion a node class already has for an element, so it can be extended and not rewritten. */
function baseConversion(
  klass: { importDOM?: () => DOMConversionMap | null },
  element: HTMLElement,
): DOMConversionOutput | null {
  const matcher = klass.importDOM?.()?.[element.nodeName.toLowerCase()];
  const found = matcher?.(element);

  return found ? found.conversion(element) : null;
}

function styledTextConversion(element: HTMLElement): DOMConversionOutput {
  const base = baseConversion(TextNode, element);
  const style = readInlineStyle(element);
  const transform = readTextTransform(element);
  const hasStyle = Object.keys(style).length > 0;

  return {
    ...base,
    forChild: (child, parent) => {
      const next = base?.forChild ? base.forChild(child, parent) : child;

      if ($isTextNode(next)) {
        if (hasStyle) next.setStyle(mergeStyle(next.getStyle(), style));
        if (transform && !next.hasFormat(transform)) {
          next.toggleFormat(transform);
        }
      }
      return next;
    },
    node: base?.node ?? null,
  };
}

const styledText: Matcher = (element) => {
  const carries =
    element.hasAttribute("data-color") ||
    element.hasAttribute("data-highlight") ||
    element.hasAttribute("color") ||
    Object.keys(readInlineStyle(element)).length > 0 ||
    readTextTransform(element) !== null;

  return carries ? { conversion: styledTextConversion, priority: 1 } : null;
};

/** `mark` with a color is a highlight of that color; a bare `mark` stays Lexical's own highlight. */
const coloredMark: Matcher = (element) =>
  Object.keys(readInlineStyle(element)).length > 0
    ? {
        conversion: (mark) => {
          const style = readInlineStyle(mark);

          return {
            forChild: (child) => {
              if ($isTextNode(child)) {
                child.setStyle(mergeStyle(child.getStyle(), style));
              }
              return child;
            },
            node: null,
          };
        },
        priority: 1,
      }
    : null;

const commentSpan: Matcher = (element) => {
  const ids = (element.getAttribute("data-comment") ?? "")
    .split(/\s+/)
    .filter(Boolean);

  return ids.length
    ? { conversion: () => ({ node: $createMarkNode(ids) }), priority: 3 }
    : null;
};

function readIndent(element: HTMLElement): number {
  const indent = Number(element.getAttribute("data-indent"));

  return indent > 0 ? Math.min(Math.floor(indent), 12) : 0;
}

/** A block that says how deep it sits with `data-indent`, as the native editor writes it. */
function indented(klass: Klass<LexicalNode>): Matcher {
  return (element) => {
    const indent = readIndent(element);

    if (!indent || element.style.paddingInlineStart) return null;
    return {
      conversion: (block) => {
        const output = baseConversion(klass, block);
        const node = Array.isArray(output?.node) ? null : output?.node;

        if ($isElementNode(node) && node.canIndent()) node.setIndent(indent);
        return output;
      },
      priority: 2,
    };
  };
}

const checklist: Matcher = (element) =>
  element.getAttribute("data-type") === "checklist" ||
  element.querySelector(":scope > li[data-checked]")
    ? {
        conversion: (list) => {
          const output = baseConversion(ListNode, list);
          const node = Array.isArray(output?.node) ? null : output?.node;

          if (node instanceof ListNode) node.setListType("check");
          return output;
        },
        priority: 2,
      }
    : null;

const checklistItem: Matcher = (element) =>
  element.hasAttribute("data-checked") && !element.hasAttribute("aria-checked")
    ? {
        conversion: (item) => {
          const output = baseConversion(ListItemNode, item);
          const node = Array.isArray(output?.node) ? null : output?.node;

          if (node instanceof ListItemNode) {
            node.setChecked(item.getAttribute("data-checked") === "true");
          }
          return output;
        },
        priority: 2,
      }
    : null;

function codeLanguage(pre: HTMLElement): string | undefined {
  const code = pre.querySelector(":scope > code");
  const named = /(?:^|\s)lang(?:uage)?-([\w+#.-]+)/.exec(
    `${pre.className} ${code?.className ?? ""}`,
  )?.[1];

  return (
    pre.getAttribute("data-language") ??
    code?.getAttribute("data-language") ??
    named ??
    undefined
  );
}

/** `pre` is the code block, whatever language marker it carries. */
const codeBlock: Matcher = () => ({
  conversion: (pre) => ({ node: $createCodeNode(codeLanguage(pre)) }),
  priority: 2,
});

/** `code` inside `pre` is the same block, not a second one inside it. */
const codeInsidePre: Matcher = (element) =>
  element.parentElement?.nodeName === "PRE"
    ? { conversion: () => ({ node: null }), priority: 2 }
    : null;

/* ── Export ──────────────────────────────────────────────────────────── */

type Exporter = (editor: LexicalEditor, node: LexicalNode) => DOMExportOutput;

function wrap(element: HTMLElement, tag: string): HTMLElement {
  const wrapper = element.ownerDocument.createElement(tag);

  wrapper.append(element);
  return wrapper;
}

const exportText: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);
  let { element } = output;

  if (!$isTextNode(node) || !isHTMLElement(element)) return output;

  const style = parseStyle(node.getStyle());
  const color = style.get("color");
  const fill = style.get("background-color");

  if (color) {
    const key = textColorKey(color);
    const custom = key ? null : safeColor(color);

    // A token means nothing outside the design system, so the wrapper carries a plain color.
    if (key || (custom && !custom.startsWith("var("))) {
      element = wrap(element, "span");
      if (key) element.setAttribute("data-color", key);
      element.style.color = key ? exportTextColor(key) : (custom as string);
    }
  }
  if (fill) {
    const key = highlightColorKey(fill);
    const custom = key ? null : safeColor(fill);

    if (key || (custom && !custom.startsWith("var("))) {
      element = wrap(element, "mark");
      if (key) element.setAttribute("data-color", key);
      element.style.backgroundColor = key
        ? exportHighlightColor(key)
        : (custom as string);
    }
  }
  return { ...output, element: commented(node, element) };
};

/**
 * Lexical leaves comment marks out of HTML, so each piece of text says which
 * threads it belongs to: `span[data-comment]`, one inside the other when
 * threads overlap. `mark` would read as a highlight.
 */
function commented(node: LexicalNode, element: HTMLElement): HTMLElement {
  let out = element;

  for (const parent of node.getParents()) {
    if (!(parent instanceof MarkNode)) continue;
    for (const id of parent.getIDs()) {
      out = wrap(out, "span");
      out.setAttribute("data-comment", id);
    }
  }
  return out;
}

const exportMention: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);

  return isHTMLElement(output.element)
    ? { ...output, element: commented(node, output.element) }
    : output;
};

const exportIndented: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);
  const indent = $isElementNode(node) ? node.getIndent() : 0;

  if (indent > 0 && isHTMLElement(output.element)) {
    output.element.setAttribute("data-indent", String(indent));
  }
  return output;
};

const exportList: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);

  if (
    node instanceof ListNode &&
    node.getListType() === "check" &&
    isHTMLElement(output.element)
  ) {
    output.element.setAttribute("data-type", "checklist");
  }
  return output;
};

const exportListItem: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);

  if (!(node instanceof ListItemNode) || !isHTMLElement(output.element)) {
    return output;
  }

  const list = node.getParent();
  const holdsList = node.getChildren().some((child) => child instanceof ListNode);

  if (list instanceof ListNode && list.getListType() === "check" && !holdsList) {
    output.element.setAttribute("data-checked", String(Boolean(node.getChecked())));
  }
  return output;
};

/** Code goes out as the text of one `pre`: line breaks as line breaks, no highlighting spans. */
const exportCode: Exporter = (editor, node) => {
  const output = node.exportDOM(editor);

  return {
    ...output,
    after: (generated) => {
      const element = output.after?.call(node, generated) ?? generated;

      if (isHTMLElement(element)) {
        for (const line of Array.from(element.querySelectorAll("br"))) {
          line.replaceWith("\n");
        }
        element.textContent = element.textContent;
      }
      return element;
    },
  };
};

export interface EditorHtmlOptions {
  /** Code blocks are registered. Default true. */
  codeBlocks?: boolean;
  /** Lists are registered. Default true. */
  lists?: boolean;
}

/**
 * The `html` option of a Lexical editor that uses this package's nodes. With
 * it, import and export (and so paste and copy) speak the HTML the native
 * editor reads and writes.
 */
export function buildEditorHtmlConfig({
  codeBlocks = true,
  lists = true,
}: EditorHtmlOptions = {}): HTMLConfig {
  const first =
    (...matchers: Matcher[]): Matcher =>
    (element) => {
      for (const matcher of matchers) {
        const found = matcher(element);

        if (found) return found;
      }
      return null;
    };
  const importMap: Record<string, Matcher> = {
    blockquote: indented(QuoteNode),
    code: styledText,
    mark: coloredMark,
    p: indented(ParagraphNode),
    span: first(commentSpan, styledText),
  };

  for (const tag of ["b", "em", "font", "i", "s", "strong", "sub", "sup", "u"]) {
    importMap[tag] = styledText;
  }
  const exportMap = new Map<Klass<LexicalNode>, Exporter>([
    [TextNode, exportText],
    [ParagraphNode, exportIndented],
    [HeadingNode, exportIndented],
    [QuoteNode, exportIndented],
    [EditorMentionNode, exportMention],
  ]);

  for (const tag of ["h1", "h2", "h3", "h4", "h5", "h6"]) {
    importMap[tag] = indented(HeadingNode);
  }
  if (lists) {
    importMap.ul = checklist;
    importMap.li = checklistItem;
    exportMap.set(ListNode, exportList);
    exportMap.set(ListItemNode, exportListItem);
  }
  if (codeBlocks) {
    importMap.pre = codeBlock;
    importMap.code = first(codeInsidePre, styledText);
    exportMap.set(CodeNode, exportCode);
  }

  return {
    export: exportMap,
    import: importMap as DOMConversionMap,
  };
}

