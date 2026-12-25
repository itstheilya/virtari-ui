/*
 * The JSON of the nodes this package adds to Lexical. The native editor
 * writes the same shapes (`toLexical`), so a change here is a change there.
 * Every field marked optional may be absent in a stored document.
 */
import type {
  SerializedElementNode,
  SerializedLexicalNode,
  SerializedTextNode,
} from "lexical";

export type EditorCalloutTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

export const EDITOR_CALLOUT_TONES: readonly EditorCalloutTone[] = [
  "neutral",
  "info",
  "success",
  "warning",
  "danger",
];

/** A tinted box. Children are inline (text, link, mention, line break), as in a quote. */
export interface SerializedEditorCalloutNode extends SerializedElementNode {
  type: "vds-callout";
  version: 1;
  /** Default `info`. */
  tone?: EditorCalloutTone;
}

/** Children are exactly one `vds-toggle-title`, then one `vds-toggle-content`. */
export interface SerializedEditorToggleNode extends SerializedElementNode {
  type: "vds-toggle";
  version: 1;
  /** Default true. */
  open?: boolean;
  /** Toggles that follow each other with the same group are one accordion. */
  group?: string;
}

/** Inline children: the line that stays visible. */
export interface SerializedEditorToggleTitleNode extends SerializedElementNode {
  type: "vds-toggle-title";
  version: 1;
}

/** Block children (paragraphs, lists, another toggle…). May be empty. */
export interface SerializedEditorToggleContentNode
  extends SerializedElementNode {
  type: "vds-toggle-content";
  version: 1;
}

/**
 * A text node that is one unit. `text` is what is shown and includes the
 * trigger ("@Ada"). `format`, `style`, `detail` and `mode` are those of a
 * Lexical text node; the editor always writes them, and reads a node that
 * leaves them out as 0, "", 0 and "token".
 */
export interface SerializedEditorMentionNode extends SerializedTextNode {
  type: "vds-mention";
  version: 1;
  id: string;
  /** Default: the first character of `text`, or "@". */
  trigger?: string;
}

/**
 * A block this editor shows but cannot edit. `block` is the native editor's
 * block (`type`, `text` and whatever else it carries: `src`, `items`, `kind`,
 * `data`…) and is written back untouched.
 *
 * It also keeps a Lexical node this editor has no class for: then `block` is
 * `{ type: "unknown", text, source: { format: "lexical", data: <the node> } }`
 * and saving writes `data` back in its place. `inline` is set when the node
 * sat inside a line of text.
 */
export interface SerializedEditorBlockNode extends SerializedLexicalNode {
  type: "vds-block";
  version: 1;
  block: EditorNativeBlock;
  inline?: boolean;
}

export interface EditorNativeBlock {
  type: string;
  text?: string;
  [field: string]: unknown;
}

/*
 * `vds-editor-media` (`../EditorMediaNode`) may also carry `caption`,
 * `width` ("small" | "wide" | "full") and `aspectRatio` (width / height).
 * Each is written only when set.
 *
 * Text colors and highlights are keys held as tokens in a text node's
 * `style`: see `./colors`. A comment is Lexical's own `mark` node with the
 * thread ids in `ids`.
 */
