import {
  $applyNodeReplacement,
  $createParagraphNode,
  $getNodeByKey,
  $isDecoratorNode,
  $isElementNode,
  ElementNode,
  setDOMUnmanaged,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type ElementDOMSlot,
  type LexicalEditor,
  type LexicalNode,
  type NodeKey,
  type RangeSelection,
  type SerializedLexicalNode,
} from "lexical";
import type {
  SerializedEditorToggleContentNode,
  SerializedEditorToggleNode,
  SerializedEditorToggleTitleNode,
} from "./serialized";

const CONTENT_ATTRIBUTE = "data-vds-toggle-content";

/**
 * `details` holds its blocks next to `summary`. The editor keeps them in one
 * node, so they are gathered into one element before the children are read.
 */
function convertDetailsElement(element: HTMLElement): DOMConversionOutput {
  const document = element.ownerDocument;
  const content = document.createElement("div");
  let summary: Element | null = null;

  content.setAttribute(CONTENT_ATTRIBUTE, "");
  for (const child of Array.from(element.childNodes)) {
    if (!summary && child.nodeName === "SUMMARY") summary = child as Element;
    else content.append(child);
  }
  element.replaceChildren(summary ?? document.createElement("summary"), content);

  // Toggles that share a group are one accordion in the native editor and in Yoopta.
  const toggle = $createEditorToggleNode(
    element.hasAttribute("open"),
    element.getAttribute("data-group") || undefined,
  );
  const indent = Number(element.getAttribute("data-indent"));

  if (indent > 0) toggle.setIndent(Math.floor(indent));
  return { node: toggle };
}

/** A section that folds: a title that stays, and blocks that hide. */
export class EditorToggleNode extends ElementNode {
  __open: boolean;
  __group: string | undefined;

  static getType() {
    return "vds-toggle";
  }

  static clone(node: EditorToggleNode) {
    return new EditorToggleNode(node.__open, node.__group, node.__key);
  }

  static importDOM(): DOMConversionMap | null {
    return {
      details: () => ({ conversion: convertDetailsElement, priority: 1 }),
    };
  }

  static importJSON(serializedNode: SerializedLexicalNode): EditorToggleNode {
    const toggle = serializedNode as SerializedEditorToggleNode;

    return $createEditorToggleNode(
      toggle.open !== false,
      typeof toggle.group === "string" ? toggle.group : undefined,
    ).updateFromJSON(toggle);
  }

  constructor(open = true, group?: string, key?: NodeKey) {
    super(key);
    this.__open = open;
    this.__group = group;
  }

  createDOM(_config: EditorConfig, editor: LexicalEditor): HTMLElement {
    const element = document.createElement("div");
    const control = document.createElement("button");
    const body = document.createElement("div");
    const key = this.getKey();

    element.className = "vds-editor-toggle";
    control.type = "button";
    control.className = "vds-editor-toggle-control";
    control.contentEditable = "false";
    body.className = "vds-editor-toggle-body";
    // The caret must stay where it is when the control is pressed.
    control.addEventListener("mousedown", (event) => event.preventDefault());
    control.addEventListener("click", () => {
      if (!editor.isEditable()) {
        // A reader may fold a section; that is not a change of the document.
        applyOpen(element, element.dataset.open !== "true");
        return;
      }
      editor.update(() => {
        const node = $getNodeByKey(key);

        if ($isEditorToggleNode(node)) node.setOpen(!node.getOpen());
      });
    });
    setDOMUnmanaged(control);
    element.append(control, body);
    applyOpen(element, this.__open);
    if (this.__group) element.dataset.group = this.__group;
    return element;
  }

  updateDOM(previous: EditorToggleNode, element: HTMLElement): boolean {
    if (previous.__open !== this.__open) applyOpen(element, this.__open);
    return false;
  }

  getDOMSlot(element: HTMLElement): ElementDOMSlot<HTMLElement> {
    const body = element.querySelector<HTMLElement>(
      ":scope > .vds-editor-toggle-body",
    );

    return super.getDOMSlot(element).withElement(body ?? element);
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("details");
    const indent = this.getIndent();

    if (this.__open) element.setAttribute("open", "");
    if (this.__group) element.setAttribute("data-group", this.__group);
    if (indent > 0) element.setAttribute("data-indent", String(indent));
    return { element };
  }

  exportJSON(): SerializedEditorToggleNode {
    return {
      ...super.exportJSON(),
      open: this.__open,
      ...(this.__group === undefined ? null : { group: this.__group }),
      type: "vds-toggle",
      version: 1,
    };
  }

  getOpen(): boolean {
    return this.getLatest().__open;
  }

  setOpen(open: boolean): this {
    const writable = this.getWritable();

    writable.__open = open;
    return writable;
  }

  getGroup(): string | undefined {
    return this.getLatest().__group;
  }

  getTitleNode(): EditorToggleTitleNode | null {
    const first = this.getFirstChild();

    return $isEditorToggleTitleNode(first) ? first : null;
  }

  getContentNode(): EditorToggleContentNode | null {
    const last = this.getLastChild();

    return $isEditorToggleContentNode(last) ? last : null;
  }

  canBeEmpty(): false {
    return false;
  }

  canIndent(): false {
    return false;
  }
}

function applyOpen(element: HTMLElement, open: boolean) {
  const control = element.querySelector<HTMLElement>(
    ":scope > .vds-editor-toggle-control",
  );

  element.dataset.open = String(open);
  control?.setAttribute("aria-expanded", String(open));
  control?.setAttribute("aria-label", open ? "Collapse section" : "Expand section");
}

export class EditorToggleTitleNode extends ElementNode {
  static getType() {
    return "vds-toggle-title";
  }

  static clone(node: EditorToggleTitleNode) {
    return new EditorToggleTitleNode(node.__key);
  }

  static importDOM(): DOMConversionMap | null {
    return {
      summary: () => ({
        conversion: () => ({ node: $createEditorToggleTitleNode() }),
        priority: 1,
      }),
    };
  }

  static importJSON(
    serializedNode: SerializedLexicalNode,
  ): EditorToggleTitleNode {
    return $createEditorToggleTitleNode().updateFromJSON(
      serializedNode as SerializedEditorToggleTitleNode,
    );
  }

  createDOM(): HTMLElement {
    const element = document.createElement("div");

    element.className = "vds-editor-toggle-title";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  exportDOM(): DOMExportOutput {
    return { element: document.createElement("summary") };
  }

  exportJSON(): SerializedEditorToggleTitleNode {
    return { ...super.exportJSON(), type: "vds-toggle-title", version: 1 };
  }

  /**
   * Enter in the title: what follows the caret becomes the first block inside
   * an open toggle, or the block after a closed one.
   */
  insertNewAfter(_selection: RangeSelection, restoreSelection = true) {
    const toggle = this.getParent();
    const paragraph = $createParagraphNode();

    if (!$isEditorToggleNode(toggle)) {
      this.insertAfter(paragraph, restoreSelection);
      return paragraph;
    }

    const content = toggle.getContentNode();
    const first = content?.getFirstChild();

    if (!toggle.getOpen() || !content) {
      toggle.insertAfter(paragraph, restoreSelection);
    } else if (first) {
      first.insertBefore(paragraph, restoreSelection);
    } else {
      content.append(paragraph);
    }
    return paragraph;
  }

  /** Backspace at the start of the title makes the toggle plain blocks again. */
  collapseAtStart(): true {
    const toggle = this.getParent();

    if ($isEditorToggleNode(toggle)) $unwrapEditorToggleNode(toggle);
    return true;
  }

  canIndent(): false {
    return false;
  }
}

export class EditorToggleContentNode extends ElementNode {
  static getType() {
    return "vds-toggle-content";
  }

  static clone(node: EditorToggleContentNode) {
    return new EditorToggleContentNode(node.__key);
  }

  static importDOM(): DOMConversionMap | null {
    return {
      div: (element: HTMLElement) =>
        element.hasAttribute(CONTENT_ATTRIBUTE)
          ? {
              conversion: () => ({ node: $createEditorToggleContentNode() }),
              priority: 4,
            }
          : null,
    };
  }

  static importJSON(
    serializedNode: SerializedLexicalNode,
  ): EditorToggleContentNode {
    return $createEditorToggleContentNode().updateFromJSON(
      serializedNode as SerializedEditorToggleContentNode,
    );
  }

  createDOM(): HTMLElement {
    const element = document.createElement("div");

    element.className = "vds-editor-toggle-content";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  /** The blocks sit next to `summary`, with no element of their own. */
  exportDOM(): DOMExportOutput {
    return { element: document.createDocumentFragment() };
  }

  exportJSON(): SerializedEditorToggleContentNode {
    return { ...super.exportJSON(), type: "vds-toggle-content", version: 1 };
  }

  // Blocks inside behave as they do at the top of the document.
  isShadowRoot(): true {
    return true;
  }

  canIndent(): false {
    return false;
  }
}

/**
 * Turns a toggle into a paragraph holding its title, followed by the blocks
 * it held. Returns the paragraph.
 */
export function $unwrapEditorToggleNode(toggle: EditorToggleNode) {
  const paragraph = $createParagraphNode();
  const title = toggle.getTitleNode();
  const content = toggle.getContentNode();
  const blocks = content?.getChildren() ?? [];
  let previous: LexicalNode = paragraph;

  if (title) paragraph.append(...title.getChildren());
  paragraph.setIndent(toggle.getIndent());
  toggle.insertBefore(paragraph);
  for (const block of blocks) {
    previous.insertAfter(block);
    previous = block;
  }
  toggle.remove();
  paragraph.selectStart();
  return paragraph;
}

/**
 * Keeps a toggle whole: one title, then one content node. Anything else found
 * in it (after a paste, or in a document written by hand) moves to where it
 * belongs, so nothing is dropped.
 */
export function $normalizeEditorToggleNode(toggle: EditorToggleNode) {
  const children = toggle.getChildren();
  const title = children.find($isEditorToggleTitleNode);
  const content = children.find($isEditorToggleContentNode);

  if (
    children.length === 2 &&
    title === children[0] &&
    content === children[1]
  ) {
    return;
  }

  const nextTitle = title ?? $createEditorToggleTitleNode();
  const nextContent = content ?? $createEditorToggleContentNode();

  for (const child of children) {
    if (child === nextTitle || child === nextContent) continue;
    if ($isEditorToggleTitleNode(child)) {
      nextTitle.append(...child.getChildren());
      child.remove();
    } else if ($isEditorToggleContentNode(child)) {
      nextContent.append(...child.getChildren());
      child.remove();
    } else if (
      ($isElementNode(child) || $isDecoratorNode(child)) &&
      !child.isInline()
    ) {
      nextContent.append(child);
    } else {
      nextTitle.append(child);
    }
  }
  toggle.clear();
  toggle.append(nextTitle, nextContent);
}

export function $createEditorToggleNode(open = true, group?: string) {
  return $applyNodeReplacement(new EditorToggleNode(open, group));
}

export function $createEditorToggleTitleNode() {
  return $applyNodeReplacement(new EditorToggleTitleNode());
}

export function $createEditorToggleContentNode() {
  return $applyNodeReplacement(new EditorToggleContentNode());
}

export function $isEditorToggleNode(
  node: LexicalNode | null | undefined,
): node is EditorToggleNode {
  return node instanceof EditorToggleNode;
}

export function $isEditorToggleTitleNode(
  node: LexicalNode | null | undefined,
): node is EditorToggleTitleNode {
  return node instanceof EditorToggleTitleNode;
}

export function $isEditorToggleContentNode(
  node: LexicalNode | null | undefined,
): node is EditorToggleContentNode {
  return node instanceof EditorToggleContentNode;
}
