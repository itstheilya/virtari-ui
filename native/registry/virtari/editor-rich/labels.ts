import type { RichColorKey } from "./colors";

/** Every word the editor says or shows by itself. Pass `labels` to translate them. */
export interface RichEditorLabels {
  editor: string;
  placeholder: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  code: string;
  /** Name of the tool that opens the paragraph and heading choices. */
  heading: string;
  paragraph: string;
  /** `{level}` is replaced with 1 to 6. */
  headingLevel: string;
  quote: string;
  codeBlock: string;
  bulletList: string;
  orderedList: string;
  checkList: string;
  align: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  alignJustify: string;
  textColor: string;
  highlight: string;
  noColor: string;
  colors: Record<RichColorKey, string>;
  fontSize: string;
  fontSizes: Record<"sm" | "base" | "lg" | "xl" | "2xl", string>;
  link: string;
  image: string;
  /** `{indicator}` is replaced with the sign, such as @. */
  mention: string;
  clear: string;
  /** `{count}` is replaced. */
  words: string;
  /** `{count}` is replaced. */
  characters: string;
  /** `{count}` and `{max}` are replaced. */
  charactersOfMax: string;
  /** Spoken once when the text grows past `maxLength`. `{count}` is how many characters are too many. */
  overLimit: string;
  noResults: string;
}

export const RICH_EDITOR_LABELS: RichEditorLabels = {
  editor: "Rich text",
  placeholder: "Write something",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  code: "Inline code",
  heading: "Text style",
  paragraph: "Text",
  headingLevel: "Heading {level}",
  quote: "Quote",
  codeBlock: "Code block",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  checkList: "Checklist",
  align: "Alignment",
  alignLeft: "Align left",
  alignCenter: "Align center",
  alignRight: "Align right",
  alignJustify: "Justify",
  textColor: "Text color",
  highlight: "Highlight",
  noColor: "No color",
  colors: { primary: "Blue", success: "Green", warning: "Amber", danger: "Red", info: "Teal", accent: "Orange", muted: "Gray" },
  fontSize: "Text size",
  fontSizes: { sm: "Small", base: "Normal", lg: "Large", xl: "Extra large", "2xl": "Huge" },
  link: "Link",
  image: "Image",
  mention: "Mention with {indicator}",
  clear: "Clear formatting",
  words: "{count} words",
  characters: "{count} characters",
  charactersOfMax: "{count} of {max} characters",
  overLimit: "{count} characters over the limit",
  noResults: "No matches",
};

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
