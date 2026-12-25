import {
  $applyNodeReplacement,
  DecoratorNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
} from "lexical";
import { lazy, Suspense, type ReactNode } from "react";
import type {
  EditorNativeBlock,
  SerializedEditorBlockNode,
} from "./serialized";

/* Most documents hold none of these, so what draws them comes with the first one that does. */
const EditorBlockView = lazy(() => import("./EditorBlockView"));
const DRAWN = ["carousel", "file", "math", "steps", "tabs", "toc"];

const BLOCK_NAMES: Record<string, string> = {
  carousel: "Carousel",
  embed: "Embed",
  file: "File",
  math: "Formula",
  steps: "Steps",
  tabs: "Tabs",
  toc: "Table of contents",
  unknown: "Block",
};

const asText = (value: unknown) => (typeof value === "string" ? value : "");

/** The words of `{ text }`, or of a list of them. */
function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map(textOf).filter(Boolean).join("\n");
  }
  if (!value || typeof value !== "object") return "";

  const item = value as Record<string, unknown>;

  return [textOf(item.title), textOf(item.text), textOf(item.body)]
    .filter(Boolean)
    .join("\n");
}

/** What the card is called: the block's type, in words. */
export function getEditorBlockName(block: EditorNativeBlock): string {
  const kind = block.type === "embed" ? asText(block.kind) : "";
  const name =
    BLOCK_NAMES[block.type] ??
    block.type.replace(/^vds-/, "").replace(/[-_]+/g, " ");

  if (block.type === "unknown") {
    const source = (block.source as { data?: { type?: unknown } } | undefined)
      ?.data?.type;

    return typeof source === "string"
      ? source.replace(/^vds-(editor-)?/, "").replace(/[-_]+/g, " ")
      : name;
  }
  return kind ? `${name}: ${kind}` : name;
}

/** Every word the block carries, so it can be read, searched and copied. */
export function getEditorBlockText(block: EditorNativeBlock): string {
  return [asText(block.text), textOf(block.items)].filter(Boolean).join("\n");
}

export function normalizeEditorBlock(value: unknown): EditorNativeBlock {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const block = value as Record<string, unknown>;

    if (typeof block.type === "string") return block as EditorNativeBlock;
    return { ...block, type: "unknown" };
  }
  return { type: "unknown" };
}

function parseJson(value: string | null): unknown {
  if (!value) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function convertBlockElement(element: HTMLElement): DOMConversionOutput | null {
  const kind = element.getAttribute("data-embed");

  if (kind !== null) {
    const data = parseJson(element.getAttribute("data-data"));

    return {
      after: () => [],
      node: $createEditorBlockNode({
        type: "embed",
        kind,
        ...(data && typeof data === "object" && !Array.isArray(data)
          ? { data }
          : null),
      }),
    };
  }

  const block = parseJson(element.getAttribute("data-block"));

  if (!block || typeof block !== "object" || Array.isArray(block)) return null;
  // A `span` sits in a line of text: a formula between words stays between them.
  if (element.nodeName !== "SPAN") {
    return { after: () => [], node: $createEditorBlockNode(block) };
  }

  const inner = block as Record<string, unknown>;
  const shown = element.textContent ?? "";
  const label =
    shown && shown !== inner.text && inner.label === undefined
      ? { label: shown }
      : null;

  return {
    after: () => [],
    node: $createEditorBlockNode({ ...inner, ...label }, true),
  };
}

/**
 * A block that is one piece: a file, a formula, a table of contents, tabs,
 * steps or slides, which are filled in through a form, or one this editor
 * only keeps (a block of a later release, a Lexical node whose class is not
 * registered). Those are a quiet card and are written back exactly as they came.
 */
export class EditorBlockNode extends DecoratorNode<ReactNode> {
  __block: EditorNativeBlock;
  __inline: boolean;

  static getType() {
    return "vds-block";
  }

  static clone(node: EditorBlockNode) {
    return new EditorBlockNode(node.__block, node.__inline, node.__key);
  }

  static importDOM(): DOMConversionMap | null {
    const block = (element: HTMLElement) =>
      element.hasAttribute("data-block") || element.hasAttribute("data-embed")
        ? { conversion: convertBlockElement, priority: 4 as const }
        : null;

    return { div: block, span: block };
  }

  static importJSON(serializedNode: SerializedLexicalNode): EditorBlockNode {
    const node = serializedNode as SerializedEditorBlockNode;

    return $createEditorBlockNode(node.block, node.inline === true);
  }

  constructor(block: EditorNativeBlock, inline = false, key?: NodeKey) {
    super(key);
    this.__block = block;
    this.__inline = inline;
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement(this.__inline ? "span" : "div");

    element.className = "vds-editor-block-card-host";
    element.dataset.block = this.__block.type;
    if (this.__inline) element.dataset.inline = "true";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement(this.__inline ? "span" : "div");
    const { block } = this;

    if (block.type === "embed" && !block.source) {
      element.setAttribute("data-embed", asText(block.kind) || "embed");
      if (block.data !== undefined) {
        element.setAttribute("data-data", JSON.stringify(block.data));
      }
    } else if (this.__inline) {
      // The words that stand for it in a reader that does not know the block; `label` is only that.
      const { label, ...rest } = block;

      element.setAttribute("data-block", JSON.stringify(rest));
      element.textContent = asText(label) || asText(block.text);
    } else {
      element.setAttribute("data-block", JSON.stringify(block));
    }
    return { element };
  }

  exportJSON(): SerializedEditorBlockNode {
    return {
      ...super.exportJSON(),
      block: this.__block,
      ...(this.__inline ? { inline: true } : null),
      type: "vds-block",
      version: 1,
    };
  }

  get block(): EditorNativeBlock {
    return this.getLatest().__block;
  }

  getBlock(): EditorNativeBlock {
    return this.block;
  }

  setBlock(block: EditorNativeBlock): this {
    const node = this.getWritable();

    node.__block = normalizeEditorBlock(block);
    return node;
  }

  getTextContent(): string {
    return getEditorBlockText(this.__block);
  }

  isInline(): boolean {
    return this.__inline;
  }

  isKeyboardSelectable(): boolean {
    return true;
  }

  decorate(): ReactNode {
    const name = getEditorBlockName(this.__block);
    const text = getEditorBlockText(this.__block);
    const Tag = this.__inline ? "span" : "div";
    const drawn = DRAWN.includes(this.__block.type);
    const label = drawn
      ? name
      : `${name}. Shown as it was saved; it cannot be edited here.`;
    const card = (
      <Tag
        className="vds-editor-block-card"
        role={drawn ? undefined : "group"}
        aria-label={drawn ? undefined : label}
      >
        <span className="vds-editor-block-card-name">{name}</span>
        {text ? (
          <span className="vds-editor-block-card-text">{text}</span>
        ) : null}
      </Tag>
    );

    if (!drawn) return card;
    return (
      <Tag className="vds-editor-block-view" role="group" aria-label={label}>
        <Suspense fallback={card}>
          <EditorBlockView
            block={this.__block}
            inline={this.__inline}
            fallback={card}
            nodeKey={this.__key}
          />
        </Suspense>
      </Tag>
    );
  }
}

export function $createEditorBlockNode(
  block: unknown,
  inline = false,
): EditorBlockNode {
  return $applyNodeReplacement(
    new EditorBlockNode(normalizeEditorBlock(block), inline),
  );
}

export function $isEditorBlockNode(
  node: LexicalNode | null | undefined,
): node is EditorBlockNode {
  return node instanceof EditorBlockNode;
}
