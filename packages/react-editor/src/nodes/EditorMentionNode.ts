import {
  $applyNodeReplacement,
  TextNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
} from "lexical";
import type { SerializedEditorMentionNode } from "./serialized";

function convertMentionElement(element: HTMLElement): DOMConversionOutput {
  const text = element.textContent ?? "";

  return {
    // The text is taken here, so the children are not read a second time.
    after: () => [],
    node: $createEditorMentionNode(
      element.getAttribute("data-mention") ?? "",
      text,
      element.getAttribute("data-trigger") || text.charAt(0) || "@",
    ),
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
    return {
      span: (element: HTMLElement) =>
        element.hasAttribute("data-mention")
          ? { conversion: convertMentionElement, priority: 4 }
          : null,
    };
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
