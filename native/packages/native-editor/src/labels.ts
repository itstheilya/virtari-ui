import type { EditorBlockType, EditorMarkType } from "./model";

/** Every word the editor says or shows by itself. Pass `labels` to translate them. */
export interface EditorLabels {
  editor: string;
  placeholder: string;
  blocks: Record<EditorBlockType, string>;
  marks: Record<EditorMarkType, string>;
  toolbar: string;
  turnInto: string;
  undo: string;
  redo: string;
  hideKeyboard: string;
  linkAddress: string;
  applyLink: string;
  removeLink: string;
  cancel: string;
  reorder: string;
  moveUp: string;
  moveDown: string;
  removeBlock: string;
  /** Spoken name of a checklist box. */
  done: string;
  codeLanguage: string;
}

export const EDITOR_LABELS: EditorLabels = {
  editor: "Editor",
  placeholder: "Write, or type / for blocks",
  blocks: {
    paragraph: "Text", h1: "Heading 1", h2: "Heading 2", h3: "Heading 3", bullet: "Bulleted list", number: "Numbered list",
    check: "To-do", quote: "Quote", code: "Code", divider: "Divider", image: "Image",
  },
  marks: { bold: "Bold", italic: "Italic", strike: "Strikethrough", code: "Inline code", link: "Link" },
  toolbar: "Formatting",
  turnInto: "Blocks",
  undo: "Undo",
  redo: "Redo",
  hideKeyboard: "Hide keyboard",
  linkAddress: "Link address",
  applyLink: "Apply link",
  removeLink: "Remove link",
  cancel: "Cancel",
  reorder: "Reorder block",
  moveUp: "Move up",
  moveDown: "Move down",
  removeBlock: "Remove block",
  done: "Done",
  codeLanguage: "Code",
};
