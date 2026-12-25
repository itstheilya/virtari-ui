/* The document. Plain JSON: every field added after the first release is optional, so `version` stays 1 and old documents load unchanged. */

/** Marks that are simply on or off. */
export type EditorToggleMark = "bold" | "italic" | "underline" | "strike" | "code";
export type EditorMarkType = EditorToggleMark | "link" | "color" | "highlight" | "mention" | "comment";

/** A color that reads in every theme, or a hex value from an imported document. */
export type EditorColorKey = "gray" | "red" | "yellow" | "green" | "blue" | "accent" | "primary";

export interface EditorMark {
  type: EditorMarkType;
  /** Offsets into the text. `end` is exclusive. */
  start: number;
  end: number;
  /** Only on a link. */
  href?: string;
  /** `color` and `highlight`: an `EditorColorKey`, or a hex value such as `#3366ff`. */
  color?: string;
  /** `mention`: the id of the person or tag. `comment`: the id of the thread. */
  id?: string;
  /** `mention` only: the character that opened it, `@` or `#`. */
  trigger?: string;
}

export type EditorBlockType =
  | "paragraph" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "bullet" | "number" | "check" | "quote" | "callout" | "toggle"
  | "code" | "divider" | "image" | "table" | "embed";

/** `start` and `end` follow the reading direction. */
export type EditorAlignment = "start" | "center" | "end" | "justify" | "left" | "right";
export type EditorImageWidth = "small" | "wide" | "full";
export type EditorCalloutTone = "neutral" | "info" | "success" | "warning" | "danger";

/** Text with marks: a block, or one cell of a table. */
export interface EditorText {
  text: string;
  marks?: EditorMark[];
}

export interface EditorTableCell extends EditorText { id: string }
export interface EditorTable {
  /** Every row has the same number of cells. */
  rows: EditorTableCell[][];
  /** The first row holds column titles. */
  header?: boolean;
}

/** One change to a table, made from a cell. */
export type EditorTableAction =
  | "rowAbove" | "rowBelow" | "columnBefore" | "columnAfter" | "removeRow" | "removeColumn" | "rowUp" | "rowDown" | "columnBack" | "columnForward" | "header";

export interface EditorBlock extends EditorText {
  id: string;
  type: EditorBlockType;
  /** Plain text. On an image it is the description read by screen readers; on a toggle, its title. */
  text: string;
  /** `check` only. */
  checked?: boolean;
  /** `code` only. */
  language?: string;
  /** `image` only. */
  src?: string;
  /** `image` only: width divided by height, so the page does not jump when it loads. */
  aspectRatio?: number;
  /** `image` only: a line shown under it. */
  caption?: string;
  /** `image` only. Default `full`. */
  width?: EditorImageWidth;
  /** Nesting, 0 to 5. List items nest; any block under a toggle belongs to it while it is indented further. */
  indent?: number;
  align?: EditorAlignment;
  /** `callout` only. Default `info`. */
  tone?: EditorCalloutTone;
  /** `toggle` only: its children are hidden. */
  collapsed?: boolean;
  /** `table` only. */
  table?: EditorTable;
  /** `embed` only: which entry of `renderBlock` draws it. */
  kind?: string;
  /** `embed` only: whatever the renderer needs. Must be JSON. */
  data?: Record<string, unknown>;
}

export interface EditorValue {
  version: 1;
  blocks: EditorBlock[];
}

export interface EditorSelection { start: number; end: number }

/** A note on a range of text. The same shape as the web editor's. */
export interface EditorCommentThread {
  id: string;
  /** The words the note is about. */
  quote: string;
  body: string;
  /** ISO 8601. */
  createdAt: string;
  status: "open" | "resolved";
}

/** Marks armed for the characters typed next. A color of null turns the color off. */
export type EditorTyping = Partial<Record<EditorToggleMark, boolean>> & { color?: string | null; highlight?: string | null };

export interface EditorSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
  href?: string;
  color?: string;
  highlight?: string;
  /** Id of the mention this piece belongs to. */
  mention?: string;
  /** Id of the comment thread on this piece. */
  comment?: string;
  /** Set by a search: `active` is the match the search is on. */
  found?: "match" | "active";
}

/** A range to paint that is not part of the document, such as a search match. */
export interface EditorDecoration extends EditorSelection { found: "match" | "active" }

export const MAX_INDENT = 5;
export const TOGGLE_MARKS: readonly EditorToggleMark[] = ["bold", "italic", "underline", "strike", "code"];
