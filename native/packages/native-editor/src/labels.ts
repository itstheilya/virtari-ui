import type { EditorAlignment, EditorBlockType, EditorCalloutTone, EditorColorKey, EditorImageWidth, EditorMarkType, EditorTableAction } from "@virtari-packages/native-editor-document";

/** Every word the editor says or shows by itself. Pass `labels` to translate them. */
export interface EditorLabels {
  editor: string;
  placeholder: string;
  /** The placeholder of an editor without the block list. */
  placeholderPlain: string;
  blocks: Record<EditorBlockType, string>;
  marks: Record<Exclude<EditorMarkType, "mention">, string>;
  colors: Record<EditorColorKey, string>;
  noColor: string;
  align: Record<Exclude<EditorAlignment, "left" | "right">, string>;
  alignment: string;
  indent: string;
  outdent: string;
  toolbar: string;
  turnInto: string;
  undo: string;
  redo: string;
  hideKeyboard: string;
  reorder: string;
  moveUp: string;
  moveDown: string;
  removeBlock: string;
  /** Spoken name of a checklist box. */
  done: string;
  codeLanguage: string;
  /** Block selection. `{count}` is the number of chosen blocks. */
  selectBlocks: string;
  selected: string;
  selectBlock: string;
  duplicate: string;
  copy: string;
  delete: string;
  finish: string;
  table: Record<EditorTableAction, string> & { tools: string; remove: string; cell: string };
  image: { caption: string; alt: string; width: string; options: string } & Record<EditorImageWidth, string>;
  tones: Record<EditorCalloutTone, string>;
  tone: string;
  expand: string;
  collapse: string;
  find: { open: string; query: string; replace: string; replaceOne: string; replaceAll: string; next: string; previous: string; matchCase: string; close: string; count: string; none: string };
  comment: { add: string; body: string; save: string; cancel: string; open: string };
  /** `{words}`, `{characters}` and `{max}` are replaced. */
  status: { words: string; characters: string; limit: string };
  mentions: string;
  noResults: string;
  /** A block whose renderer is missing. */
  unknownBlock: string;
  /** Subscript and superscript share one button. */
  script: string;
  video: { play: string; address: string };
  file: { open: string };
  /** Shown in a table of contents of a document without headings. */
  tocEmpty: string;
  /** `{index}` and `{count}` are replaced. */
  items: { title: string; body: string; add: string; remove: string; slide: string };
  /** A web page shown as a card. */
  page: { open: string };
}

export const EDITOR_LABELS: EditorLabels = {
  editor: "Editor",
  placeholder: "Write, or type / for blocks",
  placeholderPlain: "Write something",
  blocks: {
    paragraph: "Text", h1: "Heading 1", h2: "Heading 2", h3: "Heading 3", h4: "Heading 4", h5: "Heading 5", h6: "Heading 6",
    bullet: "Bulleted list", number: "Numbered list", check: "To-do", quote: "Quote", callout: "Callout", toggle: "Toggle",
    code: "Code", divider: "Divider", image: "Image", table: "Table", embed: "Embed",
    video: "Video", file: "File", math: "Formula", toc: "Table of contents", tabs: "Tabs", steps: "Steps", carousel: "Carousel",
  },
  marks: { bold: "Bold", italic: "Italic", underline: "Underline", strike: "Strikethrough", code: "Inline code", link: "Link", color: "Text color", highlight: "Highlight", comment: "Comment",
    sub: "Subscript", sup: "Superscript", font: "Font", size: "Text size", case: "Letter case", math: "Formula" },
  colors: { gray: "Gray", red: "Red", yellow: "Yellow", green: "Green", blue: "Blue", accent: "Accent", primary: "Primary" },
  noColor: "No color",
  align: { start: "Align to start", center: "Center", end: "Align to end", justify: "Justify" },
  alignment: "Alignment",
  indent: "Indent",
  outdent: "Outdent",
  toolbar: "Formatting",
  turnInto: "Blocks",
  undo: "Undo",
  redo: "Redo",
  hideKeyboard: "Hide keyboard",
  reorder: "Reorder block",
  moveUp: "Move up",
  moveDown: "Move down",
  removeBlock: "Remove block",
  done: "Done",
  codeLanguage: "Code",
  selectBlocks: "Select blocks",
  selected: "{count} selected",
  selectBlock: "Select block",
  duplicate: "Duplicate",
  copy: "Copy",
  delete: "Delete",
  finish: "Done",
  table: {
    tools: "Table", rowAbove: "Add row above", rowBelow: "Add row below", columnBefore: "Add column before", columnAfter: "Add column after",
    removeRow: "Delete row", removeColumn: "Delete column", rowUp: "Move row up", rowDown: "Move row down", columnBack: "Move column back",
    columnForward: "Move column forward", header: "Title row", mergeRight: "Merge with next cell", mergeDown: "Merge with cell below", split: "Split cell", remove: "Delete table", cell: "Row {row}, column {column}",
  },
  image: { caption: "Caption", alt: "Description for screen readers", width: "Width", options: "Image options", small: "Small", wide: "Wide", full: "Full" },
  tones: { neutral: "Neutral", info: "Note", success: "Tip", warning: "Warning", danger: "Caution" },
  tone: "Callout kind",
  expand: "Expand",
  collapse: "Collapse",
  find: {
    open: "Find and replace", query: "Find", replace: "Replace with", replaceOne: "Replace", replaceAll: "Replace all", next: "Next match",
    previous: "Previous match", matchCase: "Match case", close: "Close find", count: "{index} of {count}", none: "No matches",
  },
  comment: { add: "Add comment", body: "Comment", save: "Save comment", cancel: "Cancel", open: "Comment" },
  status: { words: "{words} words", characters: "{characters} characters", limit: "{characters} of {max} characters" },
  mentions: "People and tags",
  noResults: "No results",
  unknownBlock: "This block cannot be shown here",
  script: "Subscript and superscript",
  video: { play: "Play video", address: "Video address" },
  file: { open: "Open file" },
  tocEmpty: "Headings of the document appear here",
  items: { title: "Title", body: "Text", add: "Add", remove: "Remove", slide: "Slide {index} of {count}" },
  page: { open: "Open page" },
};

/** The built-in words with a translation laid over them, group by group. */
export function mergeLabels(own: Partial<EditorLabels> | undefined): EditorLabels {
  if (!own) return EDITOR_LABELS;
  const merged = { ...EDITOR_LABELS, ...own } as unknown as Record<string, unknown>;
  for (const [name, base] of Object.entries(EDITOR_LABELS)) {
    const given = (own as Record<string, unknown>)[name];
    if (typeof base === "object" && given) merged[name] = { ...base, ...(given as object) };
  }
  return merged as unknown as EditorLabels;
}
