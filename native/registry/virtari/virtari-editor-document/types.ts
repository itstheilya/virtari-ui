/* The document. Plain JSON: every field added after the first release is optional, so `version` stays 1 and old documents load unchanged. */

/** Marks that are simply on or off. */
export type EditorToggleMark = "bold" | "italic" | "underline" | "strike" | "code" | "sub" | "sup";
export type EditorMarkType = EditorToggleMark | "link" | "color" | "highlight" | "mention" | "comment" | "font" | "size" | "case" | "math";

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
  /** `font`: a family name. `size`: CSS pixels, such as `24px`. `case`: `uppercase`, `lowercase` or `capitalize`. `math`: the LaTeX, while the text is what stands for it. */
  value?: string;
  /** What the document this came from said that has no field here. Written back when it is saved in that format. */
  source?: EditorSource;
}

/** The part of a web document this editor does not hold in its own fields, kept so that saving loses nothing. */
export interface EditorSource {
  format: "lexical" | "yoopta" | "html";
  /** JSON, read only by the writer of the same format. */
  data: unknown;
}

export type EditorBlockType =
  | "paragraph" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "bullet" | "number" | "check" | "quote" | "callout" | "toggle"
  | "code" | "divider" | "image" | "table" | "embed" | "video" | "file" | "math" | "toc" | "tabs" | "steps" | "carousel";

/** `start` and `end` follow the reading direction. */
export type EditorAlignment = "start" | "center" | "end" | "justify" | "left" | "right";
export type EditorImageWidth = "small" | "wide" | "full";
export type EditorCalloutTone = "neutral" | "info" | "success" | "warning" | "danger";

/** Text with marks: a block, or one cell of a table. */
export interface EditorText {
  text: string;
  marks?: EditorMark[];
}

export interface EditorTableCell extends EditorText {
  id: string;
  /** Cells this one covers, itself included. The cells it covers stay in `rows`, empty, so every row keeps its length. Default 1. */
  colSpan?: number;
  rowSpan?: number;
  /** An `EditorColorKey`, or a hex value. */
  background?: string;
  align?: EditorAlignment;
  /** A title cell outside the first row. */
  header?: boolean;
  source?: EditorSource;
}

/** One panel of `tabs`, one step of `steps`, or one slide of a `carousel`. */
export interface EditorItem {
  id: string;
  title?: EditorText;
  body?: EditorText;
  /** A picture in a slide. */
  image?: { src: string; alt?: string; aspectRatio?: number };
  source?: EditorSource;
}

export interface EditorTable {
  /** Every row has the same number of cells. */
  rows: EditorTableCell[][];
  /** The first row holds column titles. */
  header?: boolean;
  /** Column widths in points, when the document sets them. */
  widths?: number[];
}

/** One change to a table, made from a cell. */
export type EditorTableAction =
  | "rowAbove" | "rowBelow" | "columnBefore" | "columnAfter" | "removeRow" | "removeColumn" | "rowUp" | "rowDown" | "columnBack" | "columnForward" | "header"
  /** Joins the cell with the one after it or under it; `split` undoes a merge. */
  | "mergeRight" | "mergeDown" | "split";

export interface EditorBlock extends EditorText {
  id: string;
  type: EditorBlockType;
  /** Plain text. On an image it is the description read by screen readers; on a toggle, its title. */
  text: string;
  /** `check` only. */
  checked?: boolean;
  /** `code` only. */
  language?: string;
  /** `image`, `video`, `file`, and an `embed` that is a web page. */
  src?: string;
  /** `image` only: width divided by height, so the page does not jump when it loads. */
  aspectRatio?: number;
  /** `image` only: a line shown under it. */
  caption?: string;
  /** `image` only. Default `full`. */
  width?: EditorImageWidth;
  /** Nesting, 0 to 7, as in the web editor. List items nest; any block under a toggle belongs to it while it is indented further. */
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
  /** `video` only: the picture shown before it plays. */
  poster?: string;
  /** `file` only. `text` is its name. */
  bytes?: number;
  /** `tabs`, `steps` and `carousel`. */
  items?: EditorItem[];
  /** `toggle` only: toggles that follow each other with the same group are one accordion. */
  group?: string;
  /** `number` only, on the first item of a list: the number it starts at. */
  startAt?: number;
  source?: EditorSource;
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
  sub?: boolean;
  sup?: boolean;
  href?: string;
  color?: string;
  highlight?: string;
  /** The `value` of a `font`, `size`, `case` or `math` mark. */
  font?: string;
  size?: string;
  case?: string;
  math?: string;
  /** Id of the mention this piece belongs to. */
  mention?: string;
  /** Id of the comment thread on this piece. */
  comment?: string;
  /** Set by a search: `active` is the match the search is on. */
  found?: "match" | "active";
}

/** A range to paint that is not part of the document, such as a search match. */
export interface EditorDecoration extends EditorSelection { found: "match" | "active" }

export const MAX_INDENT = 7;
export const TOGGLE_MARKS: readonly EditorToggleMark[] = ["bold", "italic", "underline", "strike", "code", "sub", "sup"];
