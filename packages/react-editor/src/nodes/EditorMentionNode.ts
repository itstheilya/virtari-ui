import {
  $applyNodeReplacement,
  $isTextNode,
  TextNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type TextFormatType,
} from "lexical";
import {
  mergeStyle,
  parseStyle,
  readInlineStyle,
  readTextTransform,
} from "./inline-style";
import type { SerializedEditorMentionNode } from "./serialized";

const TAG_FORMATS: Record<string, TextFormatType> = {
  B: "bold",
  STRONG: "bold",
  I: "italic",
  EM: "italic",
  U: "underline",
  S: "strikethrough",
  DEL: "strikethrough",
  CODE: "code",
  SUB: "subscript",
  SUP: "superscript",
};
/** Lexical writes a formatted mention as the format's own tag, so each of them may be one. */
const MENTION_TAGS = ["span", ...Object.keys(TAG_FORMATS).map((tag) => tag.toLowerCase())];

/**
 * A mention with the formats and styles its element says. The element itself
 * may be the format's tag or carry the style, as Lexical writes it; tags inside
 * it are read by their own conversions, and the text they yield says the rest.
 */
function convertMentionElement(element: HTMLElement): DOMConversionOutput {
  const text = element.textContent ?? "";
  const node = $createEditorMentionNode(
    element.getAttribute("data-mention") ?? "",
    text,
    element.getAttribute("data-trigger") || text.charAt(0) || "@",
  );
  const own = TAG_FORMATS[element.nodeName];
  const transform = readTextTransform(element);
  const style = readInlineStyle(element);

  if (own) node.toggleFormat(own);
  if (transform) node.toggleFormat(transform);
  if (Object.keys(style).length) node.setStyle(mergeStyle("", style));
  return {
    // The text is taken above. What was read from inside is only asked for its formats.
    after: (children) => {
      const inner = children.find($isTextNode);

      if (inner) {
        const mention = node.getWritable();

        mention.setFormat(mention.getFormat() | inner.getFormat());
        mention.setStyle(
          mergeStyle(mention.getStyle(), Object.fromEntries(parseStyle(inner.getStyle()))),
        );
      }
      return [];
    },
    node,
  };
}

/** A person, page or tag named in the text. It is typed and deleted as one unit. */
export class EditorMentionNode extends TextNode {
  __id: string;
  __trigger: string;

  static getType() {
    return "vds-mention";
  }

  static clone(node: EditorMentionNode) {
    return new EditorMentionNode(
      node.__id,
      node.__text,
      node.__trigger,
      node.__key,
    );
  }

  static importDOM(): DOMConversionMap | null {
    const mention = (element: HTMLElement) =>
      element.hasAttribute("data-mention")
        ? { conversion: convertMentionElement, priority: 4 as const }
        : null;

    return Object.fromEntries(MENTION_TAGS.map((tag) => [tag, mention]));
  }

  static importJSON(serializedNode: SerializedLexicalNode): EditorMentionNode {
    const mention = serializedNode as Partial<SerializedEditorMentionNode>;
    const text = typeof mention.text === "string" ? mention.text : "";
    const node = $createEditorMentionNode(
      String(mention.id ?? ""),
      text,
      mention.trigger,
    );

    // A document written by hand may leave the text fields out.
    if (typeof mention.format === "number") node.setFormat(mention.format);
    if (typeof mention.detail === "number") node.setDetail(mention.detail);
    if (typeof mention.style === "string") node.setStyle(mention.style);
    return node;
  }

  constructor(id: string, text: string, trigger = "@", key?: NodeKey) {
    super(text, key);
    this.__id = id;
    this.__trigger = trigger;
  }

  createDOM(config: EditorConfig): HTMLElement {
    const element = super.createDOM(config);

    element.classList.add("vds-editor-mention");
    element.setAttribute("data-mention", this.__id);
    element.setAttribute("data-trigger", this.__trigger);
    element.spellcheck = false;
    return element;
  }

  exportJSON(): SerializedEditorMentionNode {
    return {
      ...super.exportJSON(),
      id: this.__id,
      trigger: this.__trigger,
      type: "vds-mention",
      version: 1,
    };
  }

  getId(): string {
    return this.getLatest().__id;
  }

  getTrigger(): string {
    return this.getLatest().__trigger;
  }

  canInsertTextBefore(): false {
    return false;
  }

  canInsertTextAfter(): false {
    return false;
  }

  isTextEntity(): true {
    return true;
  }
}

export function $createEditorMentionNode(
  id: string,
  text: string,
  trigger?: string | null,
): EditorMentionNode {
  const node = new EditorMentionNode(
    id,
    text,
    trigger || text.charAt(0) || "@",
  );

  node.setMode("token");
  return $applyNodeReplacement(node);
}

export function $isEditorMentionNode(
  node: LexicalNode | null | undefined,
): node is EditorMentionNode {
  return node instanceof EditorMentionNode;
}
