/*
 * A stored document may hold a node this editor has no class for: a table in
 * an editor without tables, or a node of a later release. Lexical refuses the
 * whole document then. Here such a node is swapped for a `vds-block` that
 * keeps it, and swapped back when the document is written, so it opens and
 * nothing is lost.
 */
import type {
  SerializedEditorState,
  SerializedLexicalNode,
} from "lexical";
import type { SerializedEditorBlockNode } from "./serialized";

type Node = SerializedLexicalNode & {
  children?: Node[];
  text?: unknown;
  [field: string]: unknown;
};

/* Parents whose children are blocks: a card stands on its own line there. */
const BLOCK_PARENTS = new Set(["root", "tablecell", "vds-toggle-content"]);
/* Parents that accept only their own kind of child. A stranger inside one cannot be shown alone, so the parent is kept whole. */
const STRICT_PARENTS = new Set(["list", "table", "tablerow", "vds-toggle"]);

function textOf(node: Node): string {
  if (typeof node.text === "string") return node.text;
  if (node.type === "linebreak") return "\n";
  if (!Array.isArray(node.children)) return "";

  const inline = node.children.every((child) => !Array.isArray(child.children));

  return node.children
    .map(textOf)
    .filter(Boolean)
    .join(inline ? "" : "\n");
}

function keep(node: Node, inline: boolean): SerializedEditorBlockNode {
  return {
    block: {
      type: "unknown",
      text: textOf(node),
      source: { format: "lexical", data: node },
    },
    ...(inline ? { inline: true } : null),
    type: "vds-block",
    version: 1,
  };
}

function keptNode(node: Node): Node | null {
  if (node.type !== "vds-block") return null;

  const source = (node as unknown as SerializedEditorBlockNode).block?.source as
    | { format?: unknown; data?: unknown }
    | undefined;
  const data = source?.format === "lexical" ? source.data : null;

  return data && typeof data === "object" && typeof (data as Node).type === "string"
    ? (data as Node)
    : null;
}

/** Null when the node, or something a strict parent holds, is unknown. */
function open(node: Node, isKnown: (type: string) => boolean): Node | null {
  if (!isKnown(node.type)) return null;
  if (!Array.isArray(node.children)) return node;

  const strict = STRICT_PARENTS.has(node.type);
  const inline = !BLOCK_PARENTS.has(node.type);
  let changed = false;
  const children: Node[] = [];

  for (const child of node.children) {
    // A node kept earlier is tried again: this editor may know it now.
    const stored = keptNode(child);
    const candidate = stored && isKnown(stored.type) ? stored : child;
    const next = open(candidate, isKnown);

    if (next === null && strict) return null;
    if (next !== child) changed = true;
    children.push(next ?? (keep(candidate, inline) as unknown as Node));
  }
  return changed ? { ...node, children } : node;
}

/**
 * The document with every node this editor cannot build kept inside a
 * `vds-block`. A document that needs no change is returned as it is.
 */
export function keepUnknownEditorNodes<State extends SerializedEditorState>(
  state: State,
  isKnown: (type: string) => boolean,
): State {
  const root = state?.root as Node | undefined;

  if (!root || !Array.isArray(root.children)) return state;

  const next = open(root, (type) => type === "root" || isKnown(type));

  return next === root || next === null
    ? state
    : { ...state, root: next as unknown as State["root"] };
}

function close(node: Node): Node {
  const stored = keptNode(node);

  if (stored) return stored;
  if (!Array.isArray(node.children)) return node;

  let changed = false;
  const children = node.children.map((child) => {
    const next = close(child);

    if (next !== child) changed = true;
    return next;
  });

  return changed ? { ...node, children } : node;
}

/** The document with every kept node put back as it was stored. */
export function restoreUnknownEditorNodes<State extends SerializedEditorState>(
  state: State,
): State {
  const root = state?.root as Node | undefined;

  if (!root) return state;

  const next = close(root);

  return next === root
    ? state
    : { ...state, root: next as unknown as State["root"] };
}
