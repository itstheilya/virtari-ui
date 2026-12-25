# @virtari-packages/native-editor-document API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `COLOR_KEYS` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `EXPORT_COLORS` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `EXPORT_HIGHLIGHTS` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `readColor` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `fromHTML` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `looksLikeHtml` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `toHTML` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `fromMarkdown` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `toMarkdown` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `MarkdownOptions` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `EditorToggleMark` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorMarkType` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorColorKey` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorMark` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorSource` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorBlockType` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorAlignment` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorImageWidth` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorCalloutTone` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorText` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorTableCell` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorItem` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorTable` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorTableAction` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorBlock` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorValue` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorSelection` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorCommentThread` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorTyping` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorSegment` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `EditorDecoration` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `MAX_INDENT` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `TOGGLE_MARKS` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/types.ts`.
- `normalizeMarks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `withMarks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `hasMark` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `removeMark` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `addMark` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `toggleMark` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `markAt` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `linkAt` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `clearMarks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `TextChange` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `diffText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `changeText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `deleteWholeMentions` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `sliceText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `joinText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `segmentsOf` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/marks.ts`.
- `isItemBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `TEXT_BLOCKS` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `isTextBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `isUnknownBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `isListBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `headingLevel` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `createBlockId` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `createBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `createEditorValue` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `splitBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `mergeBlocks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `setBlockType` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `shortcutFor` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `childrenEnd` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `hiddenBlocks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `indentBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `ordinalsOf` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `ordinalOf` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `ordinalLabel` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `moveBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `moveBlockNear` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `moveBlocks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `cloneBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `duplicateBlocks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `removeBlocks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `cellKey` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `itemKey` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `createItem` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `EditorUnit` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `getUnit` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `withUnitText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `replaceBlock` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `createTable` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `EditorCellPlace` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `tableLayout` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `tableActionBlocked` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `editTable` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `nextCell` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `toPlainText` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `EditorMetrics` (type) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `editorMetrics` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `stripMarks` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/model.ts`.
- `isSafeLinkUrl` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.
- `safeImageSource` (export) from `@virtari-packages/native-editor-document`; source: `native/packages/native-editor-document/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor-document/src/colors.ts`

```tsx
export function readColor(value: string | undefined | null): string | undefined;
```

Source: `native/packages/native-editor-document/src/html-tokens.ts`

```tsx
export type HtmlToken =
  | { type: "open"; tag: string; attrs: Record<string, string>; selfClosing: boolean }
  | { type: "close"; tag: string }
  | { type: "text"; text: string };
```

Source: `native/packages/native-editor-document/src/html-tokens.ts`

```tsx
export function decodeEntities(text: string): string;
```

Source: `native/packages/native-editor-document/src/html-tokens.ts`

```tsx
export function tokenizeHtml(html: string): HtmlToken[];
```

Source: `native/packages/native-editor-document/src/html-tokens.ts`

```tsx
export function readStyle(style: string | undefined): Record<string, string>;
```

Source: `native/packages/native-editor-document/src/html-write.ts`

```tsx
export function inlineHtml(unit: EditorText): string;
```

Source: `native/packages/native-editor-document/src/html-write.ts`

```tsx
export function tableHtml(table: EditorTable | undefined, indent = 0): string;
```

Source: `native/packages/native-editor-document/src/html-write.ts`

```tsx
export function toHTML(value: EditorValue): string;
```

Source: `native/packages/native-editor-document/src/html.ts`

```tsx
export function tagMarks(tag: string, attrs: Record<string, string>): Style[];
```

Source: `native/packages/native-editor-document/src/html.ts`

```tsx
export function readUnknownBlock(json: string): EditorBlock | null;
```

Source: `native/packages/native-editor-document/src/html.ts`

```tsx
export function fromHTML(html: string): EditorValue;
```

Source: `native/packages/native-editor-document/src/markdown-read.ts`

```tsx
export function parseInline(source: string): EditorText;
```

Source: `native/packages/native-editor-document/src/markdown-read.ts`

```tsx
export interface MarkdownOptions {
  /** Every line is its own paragraph, as in pasted plain text. Default false: lines of a paragraph are joined. */
  breaks?: boolean;
}
```

Source: `native/packages/native-editor-document/src/markdown-read.ts`

```tsx
export function fromMarkdown(markdown: string, { breaks = false }: MarkdownOptions = {}): EditorValue;
```

Source: `native/packages/native-editor-document/src/markdown.ts`

```tsx
export function inlineMarkdown(unit: EditorText): string;
```

Source: `native/packages/native-editor-document/src/markdown.ts`

```tsx
export function toMarkdown(value: EditorValue): string;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function normalizeMarks(marks: EditorMark[], length = Infinity): EditorMark[];
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function withMarks<T extends EditorText>(unit: T, marks: EditorMark[]): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function hasMark(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): boolean;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function removeMark<T extends EditorText>(unit: T, type: EditorMarkType, { start, end }: EditorSelection, id?: string): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function addMark<T extends EditorText>(unit: T, mark: EditorMark): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function toggleMark<T extends EditorText>(unit: T, type: EditorToggleMark, range: EditorSelection): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function markAt(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): EditorMark | undefined;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function clearMarks<T extends EditorText>(unit: T, range: EditorSelection = { start: 0, end: unit.text.length }): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export interface TextChange { at: number; removed: number; inserted: string }
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function diffText(before: string, after: string, caret?: number): TextChange;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function changeText<T extends EditorText>(unit: T, text: string, typing?: EditorTyping, caret?: number): T;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function deleteWholeMentions(unit: EditorText, text: string, caret?: number): { text: string; caret: number } | null;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function sliceText(unit: EditorText, from: number, to: number): EditorText;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function joinText(a: EditorText, b: EditorText): EditorText;
```

Source: `native/packages/native-editor-document/src/marks.ts`

```tsx
export function segmentsOf(unit: EditorText, decorations?: EditorDecoration[]): EditorSegment[];
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function createBlockId(): string;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function createBlock(type: EditorBlockType = "paragraph", fields: Partial<Omit<EditorBlock, "type">> = {}): EditorBlock;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function createEditorValue(blocks?: Array<Partial<EditorBlock> & { type?: EditorBlockType }>): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function splitBlock(block: EditorBlock, at: number): { blocks: EditorBlock[]; focus: string };
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function mergeBlocks(previous: EditorBlock, block: EditorBlock): EditorBlock;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function setBlockType(block: EditorBlock, type: EditorBlockType): EditorBlock;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function shortcutFor(text: string): EditorBlockType | null;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function childrenEnd(blocks: EditorBlock[], index: number): number;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function hiddenBlocks(blocks: EditorBlock[]): Set<string>;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function indentBlock(value: EditorValue, id: string, by: 1 | -1): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function ordinalsOf(blocks: EditorBlock[]): number[];
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function ordinalLabel(ordinal: number, indent = 0): string;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function moveBlock(value: EditorValue, from: number, to: number): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function moveBlockNear(value: EditorValue, id: string, target: string, place: "before" | "after"): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function moveBlocks(value: EditorValue, ids: Iterable<string>, by: 1 | -1): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function duplicateBlocks(value: EditorValue, ids: Iterable<string>): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function removeBlocks(value: EditorValue, ids: Iterable<string>): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export interface EditorUnit {
  key: string;
  block: EditorBlock;
  index: number;
  /** Set when the unit is a table cell. */
  cell?: { row: number; column: number };
  /** Set when the unit is the title or the body of an item. */
  item?: { index: number; part: "title" | "body" };
  text: EditorText;
}
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function getUnit(value: EditorValue, key: string | null | undefined): EditorUnit | null;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function withUnitText(unit: EditorUnit, next: EditorText): EditorBlock;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function replaceBlock(value: EditorValue, id: string, blocks: EditorBlock[]): EditorValue;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function createTable(rows = 3, columns = 3, header = true): EditorTable;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export interface EditorCellPlace { row: number; column: number; rowSpan: number; colSpan: number }
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function tableLayout(table: EditorTable): EditorCellPlace[][];
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function tableActionBlocked(table: EditorTable, action: EditorTableAction, row: number, column: number): boolean;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function editTable(table: EditorTable, action: EditorTableAction, row: number, column: number): EditorTable;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function nextCell(table: EditorTable, row: number, column: number, by: 1 | -1 = 1): EditorTableCell | null;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function toPlainText(value: EditorValue): string;
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export interface EditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }
```

Source: `native/packages/native-editor-document/src/model.ts`

```tsx
export function editorMetrics(value: EditorValue): EditorMetrics;
```

Source: `native/packages/native-editor-document/src/safe-url.ts`

```tsx
export function isSafeLinkUrl(value: string): boolean;
```

Source: `native/packages/native-editor-document/src/safe-url.ts`

```tsx
export function safeImageSource(value: string | null | undefined): string;
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorToggleMark = "bold" | "italic" | "underline" | "strike" | "code" | "sub" | "sup";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorMarkType = EditorToggleMark | "link" | "color" | "highlight" | "mention" | "comment" | "font" | "size" | "case" | "math";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorColorKey = "gray" | "red" | "yellow" | "green" | "blue" | "accent" | "primary";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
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
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorSource {
  format: "lexical" | "yoopta" | "html";
  /** JSON, read only by the writer of the same format. */
  data: unknown;
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorBlockType =
  | "paragraph" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "bullet" | "number" | "check" | "quote" | "callout" | "toggle"
  | "code" | "divider" | "image" | "table" | "embed" | "video" | "file" | "math" | "toc" | "tabs" | "steps" | "carousel";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorAlignment = "start" | "center" | "end" | "justify" | "left" | "right";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorImageWidth = "small" | "wide" | "full";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorCalloutTone = "neutral" | "info" | "success" | "warning" | "danger";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorText {
  text: string;
  marks?: EditorMark[];
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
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
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorItem {
  id: string;
  title?: EditorText;
  body?: EditorText;
  /** A picture in a slide. */
  image?: { src: string; alt?: string; aspectRatio?: number };
  source?: EditorSource;
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorTable {
  /** Every row has the same number of cells. */
  rows: EditorTableCell[][];
  /** The first row holds column titles. */
  header?: boolean;
  /** Column widths in points, when the document sets them. */
  widths?: number[];
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorTableAction =
  | "rowAbove" | "rowBelow" | "columnBefore" | "columnAfter" | "removeRow" | "removeColumn" | "rowUp" | "rowDown" | "columnBack" | "columnForward" | "header"
  /** Joins the cell with the one after it or under it; `split` undoes a merge. */
  | "mergeRight" | "mergeDown" | "split";
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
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
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorValue {
  version: 1;
  blocks: EditorBlock[];
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorSelection { start: number; end: number }
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorCommentThread {
  id: string;
  /** The words the note is about. */
  quote: string;
  body: string;
  /** ISO 8601. */
  createdAt: string;
  status: "open" | "resolved";
}
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export type EditorTyping = Partial<Record<EditorToggleMark, boolean>> & { color?: string | null; highlight?: string | null };
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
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
```

Source: `native/packages/native-editor-document/src/types.ts`

```tsx
export interface EditorDecoration extends EditorSelection { found: "match" | "active" }
```

## Source files

- `native/packages/native-editor-document/src/colors.ts`
- `native/packages/native-editor-document/src/html-tokens.ts`
- `native/packages/native-editor-document/src/html-write.ts`
- `native/packages/native-editor-document/src/html.ts`
- `native/packages/native-editor-document/src/index.ts`
- `native/packages/native-editor-document/src/markdown-read.ts`
- `native/packages/native-editor-document/src/markdown.ts`
- `native/packages/native-editor-document/src/marks.ts`
- `native/packages/native-editor-document/src/model.ts`
- `native/packages/native-editor-document/src/safe-url.ts`
- `native/packages/native-editor-document/src/types.ts`
- `native/packages/native-editor-document/package.json`
