import type { PluginElementRenderProps } from "@yoopta/editor";

type SharedProps = {
  /** What a document written by another Virtari editor says that this element has no prop for. */
  vds?: { type?: unknown; block?: { type?: unknown; kind?: unknown } };
};

const sharedOf = (element: PluginElementRenderProps["element"]) =>
  ((element.props ?? {}) as SharedProps).vds;

const LEVELS = { h4: "h4", h5: "h5", h6: "h6" } as const;

/**
 * Yoopta has headings to level three. A heading of level four to six is
 * stored as a level three heading that names its real level, and is shown at
 * that level.
 */
export function HeadingThreeElement({ attributes, children, element }: PluginElementRenderProps) {
  const level = sharedOf(element)?.type;
  const Tag =
    typeof level === "string" && level in LEVELS
      ? LEVELS[level as keyof typeof LEVELS]
      : "h3";

  return (
    <Tag id={element.id} draggable={false} {...attributes}>
      {children}
    </Tag>
  );
}

const BLOCK_NAMES: Record<string, string> = {
  embed: "Embed",
  math: "Formula",
  toc: "Table of contents",
};

/**
 * A block Yoopta has no plugin for is stored as a paragraph that carries it.
 * It is shown as a quiet card with its name, and written back as it came.
 */
export function ParagraphElement({ attributes, children, element }: PluginElementRenderProps) {
  const block = sharedOf(element)?.block;

  if (!block || typeof block.type !== "string") {
    return <p {...attributes}>{children}</p>;
  }

  const kind = typeof block.kind === "string" && block.kind ? `: ${block.kind}` : "";
  const name = `${BLOCK_NAMES[block.type] ?? block.type.replace(/[-_]+/g, " ")}${kind}`;

  return (
    <p
      {...attributes}
      className="vds-yoopta-editor__kept-block"
      data-block={block.type}
      data-block-name={name}
    >
      {children}
    </p>
  );
}
