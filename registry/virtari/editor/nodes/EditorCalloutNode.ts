import {
  $applyNodeReplacement,
  $createParagraphNode,
  ElementNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type LexicalEditor,
  type LexicalNode,
  type NodeKey,
  type RangeSelection,
  type SerializedLexicalNode,
} from "lexical";
import {
  EDITOR_CALLOUT_TONES,
  type EditorCalloutTone,
  type SerializedEditorCalloutNode,
} from "./serialized";

export function normalizeCalloutTone(
  tone: string | null | undefined,
): EditorCalloutTone {
  return (EDITOR_CALLOUT_TONES as readonly string[]).includes(tone ?? "")
    ? (tone as EditorCalloutTone)
    : "info";
}

const TONE_LABELS: Record<EditorCalloutTone, string> = {
  neutral: "Note",
  info: "Information",
  success: "Tip",
  warning: "Warning",
  danger: "Caution",
};

function convertCalloutElement(element: HTMLElement): DOMConversionOutput {
  return {
    node: $createEditorCalloutNode(
      normalizeCalloutTone(element.getAttribute("data-callout")),
    ),
  };
}

/** A tinted box of text. It holds inline content, as a quote does. */
export class EditorCalloutNode extends ElementNode {
  __tone: EditorCalloutTone;

  static getType() {
    return "vds-callout";
  }

  static clone(node: EditorCalloutNode) {
    return new EditorCalloutNode(node.__tone, node.__key);
  }

  static importDOM(): DOMConversionMap | null {
    const callout = (element: HTMLElement) =>
      element.hasAttribute("data-callout")
        ? { conversion: convertCalloutElement, priority: 3 as const }
        : null;

    return {
      aside: () => ({ conversion: convertCalloutElement, priority: 1 }),
      div: callout,
      p: callout,
      section: callout,
    };
  }

  static importJSON(serializedNode: SerializedLexicalNode): EditorCalloutNode {
    const callout = serializedNode as SerializedEditorCalloutNode;

    return $createEditorCalloutNode(callout.tone).updateFromJSON(callout);
  }

  constructor(tone: EditorCalloutTone = "info", key?: NodeKey) {
    super(key);
    this.__tone = tone;
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("aside");

    element.className = "vds-editor-callout";
    this.applyTone(element);
    return element;
  }

  updateDOM(previous: EditorCalloutNode, element: HTMLElement): boolean {
    if (previous.__tone !== this.__tone) this.applyTone(element);
    return false;
  }

  private applyTone(element: HTMLElement) {
    element.dataset.tone = this.__tone;
    // The tint alone would tell a screen reader nothing.
    element.setAttribute("role", "note");
    element.setAttribute("aria-label", TONE_LABELS[this.__tone]);
  }

  exportDOM(_editor: LexicalEditor): DOMExportOutput {
    const element = document.createElement("aside");
    const format = this.getFormatType();
    const indent = this.getIndent();

    element.setAttribute("data-callout", this.__tone);
    if (format) element.style.textAlign = format;
    if (indent > 0) element.setAttribute("data-indent", String(indent));
    return { element };
  }

  exportJSON(): SerializedEditorCalloutNode {
    return {
      ...super.exportJSON(),
      tone: this.__tone,
      type: "vds-callout",
      version: 1,
    };
  }

  getTone(): EditorCalloutTone {
    return this.getLatest().__tone;
  }

  setTone(tone: EditorCalloutTone): this {
    const writable = this.getWritable();

    writable.__tone = normalizeCalloutTone(tone);
    return writable;
  }

  /** Enter ends the callout: what follows is a paragraph. */
  insertNewAfter(_selection: RangeSelection, restoreSelection?: boolean) {
    const paragraph = $createParagraphNode();

    paragraph.setDirection(this.getDirection());
    this.insertAfter(paragraph, restoreSelection);
    return paragraph;
  }

  /** Backspace at the start turns it back into a paragraph. */
  collapseAtStart(): true {
    const paragraph = $createParagraphNode();

    paragraph.append(...this.getChildren());
    paragraph.setFormat(this.getFormatType());
    paragraph.setIndent(this.getIndent());
    this.replace(paragraph);
    return true;
  }

  canMergeWhenEmpty(): true {
    return true;
  }
}

export function $createEditorCalloutNode(
  tone: EditorCalloutTone | string | null = "info",
): EditorCalloutNode {
  return $applyNodeReplacement(
    new EditorCalloutNode(normalizeCalloutTone(tone)),
  );
}

export function $isEditorCalloutNode(
  node: LexicalNode | null | undefined,
): node is EditorCalloutNode {
  return node instanceof EditorCalloutNode;
}
