/*
 * Markdown for the blocks Markdown has no words for, written the way the
 * native editor writes them: a callout is a GitHub alert, a toggle is
 * `details`, a kept block is a comment that holds it.
 */
import { $generateNodesFromDOM } from "@lexical/html";
import { $isLinkNode } from "@lexical/link";
import { $isMarkNode } from "@lexical/mark";
import {
  $convertFromMarkdownString,
  $convertToMarkdownString,
  type ElementTransformer,
  type MultilineElementTransformer,
  type Transformer,
} from "@lexical/markdown";
import {
  $createLineBreakNode,
  $createParagraphNode,
  $getEditor,
  $isElementNode,
  $isLineBreakNode,
  $isTextNode,
  type LexicalEditor,
  type LexicalNode,
} from "lexical";
import { isSafeLinkUrl } from "../safe-url";
import {
  exportHighlightColor,
  exportTextColor,
  highlightColorKey,
  textColorKey,
} from "./colors";
import {
  $createEditorBlockNode,
  $isEditorBlockNode,
  EditorBlockNode,
} from "./EditorBlockNode";
import {
  $createEditorCalloutNode,
  $isEditorCalloutNode,
  EditorCalloutNode,
} from "./EditorCalloutNode";
import { $isEditorMentionNode } from "./EditorMentionNode";
import {
  $createEditorToggleContentNode,
  $createEditorToggleNode,
  $createEditorToggleTitleNode,
  $isEditorToggleNode,
  EditorToggleContentNode,
  EditorToggleNode,
  EditorToggleTitleNode,
} from "./EditorToggleNodes";
import type { EditorCalloutTone } from "./serialized";

const ALERTS: Record<EditorCalloutTone, string> = {
  info: "NOTE",
  success: "TIP",
  warning: "WARNING",
  danger: "CAUTION",
  neutral: "IMPORTANT",
};
const ALERT_TONES: Record<string, EditorCalloutTone> = {
  NOTE: "info",
  TIP: "success",
  WARNING: "warning",
  CAUTION: "danger",
  IMPORTANT: "neutral",
};

/* The transformers an editor was given, so a toggle reads and writes its blocks with the same ones. */
const scopes = new WeakMap<LexicalEditor, Transformer[]>();

export function setEditorMarkdownScope(
  editor: LexicalEditor,
  transformers: Transformer[],
) {
  scopes.set(editor, transformers);
}

let fallbackScope: Transformer[] | null = null;

/** The transformers used for an editor that was given none. */
export function setDefaultEditorMarkdownScope(transformers: Transformer[]) {
  fallbackScope = transformers;
}

function scopeOf(editor: LexicalEditor | null): Transformer[] {
  // A bare `editorState.read()` has no editor to ask.
  if (!editor) return fallbackScope ?? EDITOR_BLOCK_MARKDOWN_TRANSFORMERS;
  return (
    scopes.get(editor) ??
    // An editor made without the composer: every transformer whose nodes it has.
    (fallbackScope ?? EDITOR_BLOCK_MARKDOWN_TRANSFORMERS).filter(
      (transformer) =>
        !("dependencies" in transformer) ||
        transformer.dependencies.every((node) =>
          editor._nodes.has(node.getType()),
        ),
    )
  );
}

function $activeEditor(): LexicalEditor | null {
  try {
    return $getEditor();
  } catch {
    return null;
  }
}

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function styleValue(style: string, name: string): string | undefined {
  return new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(style)?.[1]?.trim();
}

/** Inline content as the small HTML the native editor reads inside `summary`. */
function inlineHtml(nodes: LexicalNode[]): string {
  let out = "";

  for (const node of nodes) {
    if ($isLineBreakNode(node)) {
      out += "<br>";
    } else if ($isEditorMentionNode(node)) {
      out += `<span data-mention="${escapeHtml(node.getId())}" data-trigger="${escapeHtml(node.getTrigger())}">${escapeHtml(node.getTextContent())}</span>`;
    } else if ($isTextNode(node)) {
      let piece = escapeHtml(node.getTextContent());
      const style = node.getStyle();
      const ink = textColorKey(styleValue(style, "color") ?? "");
      const fill = highlightColorKey(styleValue(style, "background-color") ?? "");

      if (node.hasFormat("code")) piece = `<code>${piece}</code>`;
      if (node.hasFormat("subscript")) piece = `<sub>${piece}</sub>`;
      if (node.hasFormat("superscript")) piece = `<sup>${piece}</sup>`;
      if (node.hasFormat("strikethrough")) piece = `<s>${piece}</s>`;
      if (node.hasFormat("underline")) piece = `<u>${piece}</u>`;
      if (node.hasFormat("italic")) piece = `<em>${piece}</em>`;
      if (node.hasFormat("bold")) piece = `<strong>${piece}</strong>`;
      if (ink) piece = `<span data-color="${ink}" style="color:${exportTextColor(ink)}">${piece}</span>`;
      if (fill) piece = `<mark data-color="${fill}" style="background-color:${exportHighlightColor(fill)}">${piece}</mark>`;
      else if (node.hasFormat("highlight")) piece = `<mark>${piece}</mark>`;
      out += piece;
    } else if ($isLinkNode(node)) {
      const inner = inlineHtml(node.getChildren());

      out += isSafeLinkUrl(node.getURL())
        ? `<a href="${escapeHtml(node.getURL())}">${inner}</a>`
        : inner;
    } else if ($isMarkNode(node)) {
      const id = node.getIDs()[0];
      const inner = inlineHtml(node.getChildren());

      out += id ? `<span data-comment="${escapeHtml(id)}">${inner}</span>` : inner;
    } else if ($isElementNode(node)) {
      out += inlineHtml(node.getChildren());
    } else {
      out += escapeHtml(node.getTextContent());
    }
  }
  return out;
}

/** The inline nodes of a `summary`, read as HTML so its marks come back. */
function $readInline(html: string): LexicalNode[] {
  const dom = new DOMParser().parseFromString(`<p>${html}</p>`, "text/html");
  const out: LexicalNode[] = [];

  for (const node of $generateNodesFromDOM($getEditor(), dom)) {
    if ($isElementNode(node) && !node.isInline()) {
      if (out.length) out.push($createLineBreakNode());
      out.push(...node.getChildren());
    } else {
      out.push(node);
    }
  }
  return out;
}

export const CALLOUT: ElementTransformer = {
  dependencies: [EditorCalloutNode],
  export: (node, traverseChildren) => {
    if (!$isEditorCalloutNode(node)) return null;

    return [`[!${ALERTS[node.getTone()]}]`, ...traverseChildren(node).split("\n")]
      .map((line) => `> ${line}`)
      .join("\n");
  },
  regExp: /^>\s*\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\]\s*$/i,
  replace: (parentNode, children, match) => {
    const callout = $createEditorCalloutNode(
      ALERT_TONES[(match[1] ?? "").toUpperCase()],
    );

    // The line was only the marker: what is left of it is an empty text node.
    callout.append(
      ...children.filter((child) => child.getTextContent() !== ""),
    );
    parentNode.replace(callout);
    callout.select(0, 0);
  },
  type: "element",
};

/** The `> ` lines under an alert marker are the callout's text. Must come before the quote. */
export const CALLOUT_LINE: ElementTransformer = {
  dependencies: [EditorCalloutNode],
  export: () => null,
  regExp: /^>\s?/,
  replace: (parentNode, children, _match, isImport) => {
    const previous = parentNode.getPreviousSibling();

    if (!isImport || !$isEditorCalloutNode(previous)) return false;
    if (previous.getChildrenSize() > 0) previous.append($createLineBreakNode());
    previous.append(...children);
    parentNode.remove();
  },
  type: "element",
};

/** `>> ` at the start of a line makes a toggle, as in the native editor. Typing only. */
export const TOGGLE_SHORTCUT: ElementTransformer = {
  dependencies: [EditorToggleNode, EditorToggleTitleNode, EditorToggleContentNode],
  export: () => null,
  regExp: /^>>\s/,
  replace: (parentNode, children, _match, isImport) => {
    if (isImport) return false;

    const toggle = $createEditorToggleNode(true);
    const title = $createEditorToggleTitleNode();

    title.append(...children);
    toggle.append(title, $createEditorToggleContentNode());
    parentNode.replace(toggle);
    title.select(0, 0);
  },
  type: "element",
};

const DETAILS_START =
  /^\s*<details(\s+open)?\s*>\s*(?:<summary>(.*)<\/summary>)?\s*$/i;

export const TOGGLE: MultilineElementTransformer = {
  dependencies: [EditorToggleNode, EditorToggleTitleNode, EditorToggleContentNode],
  export: (node) => {
    if (!$isEditorToggleNode(node)) return null;

    const title = node.getTitleNode();
    const content = node.getContentNode();
    const inner =
      content && content.getChildrenSize() > 0
        ? $convertToMarkdownString(scopeOf($activeEditor()), content)
        : "";

    return `<details${node.getOpen() ? " open" : ""}>\n<summary>${inlineHtml(title?.getChildren() ?? [])}</summary>\n${inner ? `\n${inner}\n` : ""}\n</details>`;
  },
  handleImportAfterStartMatch: ({ lines, rootNode, startLineIndex, startMatch }) => {
    let summary = startMatch[2];
    let from = startLineIndex + 1;

    if (summary === undefined) {
      const next = /^\s*<summary>(.*)<\/summary>\s*$/i.exec(lines[from] ?? "");

      if (next) {
        summary = next[1];
        from += 1;
      }
    }

    // The closing tag of this toggle, past any toggle inside it.
    let depth = 1;
    let end = from;

    for (; end < lines.length; end += 1) {
      const line = lines[end] ?? "";

      if (/^\s*<details[\s>]/i.test(line)) depth += 1;
      else if (/^\s*<\/details>\s*$/i.test(line) && --depth === 0) break;
    }

    const toggle = $createEditorToggleNode(Boolean(startMatch[1]));
    const title = $createEditorToggleTitleNode();
    const content = $createEditorToggleContentNode();
    const inner = lines.slice(from, end).join("\n").trim();

    title.append(...$readInline(summary ?? ""));
    toggle.append(title, content);
    rootNode.append(toggle);
    if (inner) {
      $convertFromMarkdownString(inner, scopeOf($getEditor()), content);
    } else {
      content.append($createParagraphNode());
    }
    return [true, Math.min(end, lines.length - 1)];
  },
  regExpStart: DETAILS_START,
  replace: () => false,
  type: "multiline-element",
};

const BLOCK_COMMENT = /^\s*<!--\s*block:(\{.*\})\s*-->\s*$/;
const EMBED_COMMENT = /^\s*<!--\s*embed:([\w-]+)\s+(.*?)\s*-->\s*$/;
// `>` would end the comment early, so it is written as its escape.
const json = (value: unknown) => JSON.stringify(value).replace(/>/g, "\\u003e");

function parse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/** A block the editor only shows is written whole inside a comment, and read back from it. */
export const KEPT_BLOCK: ElementTransformer = {
  dependencies: [EditorBlockNode],
  export: (node) => {
    if (!$isEditorBlockNode(node)) return null;

    const block = node.getBlock();

    return block.type === "embed" && !block.source
      ? `<!-- embed:${String(block.kind ?? "embed").replace(/[^\w-]/g, "") || "embed"} ${json(block.data ?? {})} -->`
      : `<!-- block:${json(block)} -->`;
  },
  regExp: /^\s*<!--\s*(?:block:\{.*\}|embed:[\w-]+\s+.*?)\s*-->\s*$/,
  replace: (parentNode, _children, match, isImport) => {
    const line = match[0] ?? "";
    const block = BLOCK_COMMENT.exec(line);
    const embed = EMBED_COMMENT.exec(line);
    const value = block
      ? parse(block[1] ?? "")
      : embed
        ? { type: "embed", kind: embed[1], data: parse(embed[2] ?? "") ?? {} }
        : null;

    if (!isImport || !value || typeof value !== "object") return false;
    parentNode.replace($createEditorBlockNode(value));
  },
  type: "element",
};

/** In this order, and before Lexical's own quote transformer. */
export const EDITOR_BLOCK_MARKDOWN_TRANSFORMERS: Transformer[] = [
  KEPT_BLOCK,
  TOGGLE,
  TOGGLE_SHORTCUT,
  CALLOUT,
  CALLOUT_LINE,
];
