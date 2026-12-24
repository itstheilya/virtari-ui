# @virtari-packages/native-editor API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Editor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorHandle` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorImage` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorProps` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EDITOR_LABELS` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorLabels` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `fromMarkdown` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toMarkdown` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `addMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `changeText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createBlockId` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createEditorValue` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `diffText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `editorMetrics` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `hasMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `isTextBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `linkAt` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `mergeBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `moveBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `normalizeMarks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `ordinalOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `removeMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `segmentsOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `setBlockType` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `shortcutFor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `splitBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toPlainText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toggleMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlock` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlockType` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMark` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMarkType` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMetrics` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorSegment` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorSelection` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorValue` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `TextChange` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function blockText(theme: Theme, type: EditorBlockType, done = false): TextStyle;
```

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function blockSpace(theme: Theme, type: EditorBlockType, previous: EditorBlockType | undefined): number;
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export interface EditorImage { src: string; alt?: string; aspectRatio?: number }
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export interface EditorHandle {
  focus: () => void;
  blur: () => void;
  undo: () => void;
  redo: () => void;
  /** Applies to the selection in the focused block, or to what is typed next when nothing is selected. */
  toggleMark: (type: Exclude<EditorMarkType, "link">) => void;
  /** Turns the focused block into another kind. A divider or image is inserted after it. */
  setBlockType: (type: EditorBlockType) => void;
  getValue: () => EditorValue;
  toMarkdown: () => string;
}
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export interface EditorProps {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
  /** Shows the document as text. Links can be pressed. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Shown in an empty document. */
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** The formatting bar above the keyboard. Default true. */
  toolbar?: boolean;
  /** Typing `/` at the start of an empty block offers block types in the bar. Default true. */
  slashMenu?: boolean;
  /** `# `, `- `, `1. `, `[] `, `> `, three backticks and `---` at the start of a paragraph change its type. Default true. */
  markdownShortcuts?: boolean;
  /** A grip beside every block to reorder it with a finger. Default true. */
  draggableBlocks?: boolean;
  /** Block types the bar offers, in order. `image` is offered only with `onRequestImage`. */
  blockTypes?: EditorBlockType[];
  /** Called when an image is asked for. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  /** Level a read-only "Heading 1" is announced at, so the document fits under the screen's own title. Default 2. */
  headingLevel?: number;
  /** A link was pressed in a read-only document. Default opens it with `Linking`. */
  onLinkPress?: (href: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Built-in words, for translation. */
  labels?: Partial<EditorLabels>;
  accessibilityLabel?: string;
  invalid?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<EditorHandle>;
  testID?: string;
}
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export function Editor({
  value: given, defaultValue, onValueChange, readOnly: ownReadOnly, disabled: ownDisabled, placeholder, autoFocus = false, variant = "field",
  toolbar = true, slashMenu = true, markdownShortcuts = true, draggableBlocks = true, blockTypes = ALL_BLOCKS, onRequestImage, onLinkPress, headingLevel = 2,
  onFocus, onBlur, labels: ownLabels, accessibilityLabel, invalid: ownInvalid, style, ref, testID,
}: EditorProps);
```

Source: `native/packages/native-editor/src/EditorBlock.tsx`

```tsx
export function markedText(block: Pick<EditorBlock, "text" | "marks">, theme: Theme, neutral: boolean, onLinkPress?: (href: string) => void): ReactNode;
```

Source: `native/packages/native-editor/src/EditorBlock.tsx`

```tsx
export interface BlockHandlers {
  register: (id: string, input: TextInputRef | null) => void;
  change: (id: string, text: string) => void;
  select: (id: string, selection: EditorSelection) => void;
  /** True when the key was used up, so the platform must not act on it as well. */
  key: (id: string, key: string) => boolean | undefined;
  focus: (id: string) => void;
  blur: (id: string) => void;
  check: (id: string) => void;
  remove: (id: string) => void;
  layout: (id: string, y: number, height: number) => void;
  dragEnd: (from: number, to: number) => void;
  step: (id: string, by: number) => void;
  link: (href: string) => void;
}
```

Source: `native/packages/native-editor/src/EditorBlock.tsx`

```tsx
export interface DragState {
  from: SharedValue<number>;
  to: SharedValue<number>;
  y: SharedValue<number>;
  rows: SharedValue<Array<{ y: number; h: number }>>;
}
```

Source: `native/packages/native-editor/src/EditorBlock.tsx`

```tsx
export interface EditorBlockRowProps {
  block: EditorBlock;
  index: number;
  count: number;
  ordinal: number;
  previous: EditorBlockType | undefined;
  editable: boolean;
  draggable: boolean;
  placeholder?: string;
  forced?: EditorSelection;
  headingLevel: number;
  labels: EditorLabels;
  drag: DragState;
  on: BlockHandlers;
}
```

Source: `native/packages/native-editor/src/EditorToolbar.tsx`

```tsx
export interface EditorToolbarProps {
  open: boolean;
  labels: EditorLabels;
  /** Which marks the caret or selection carries. */
  active: Partial<Record<EditorMarkType, boolean>>;
  /** Marks do not apply in a code block or with nothing focused. */
  marksEnabled: boolean;
  linkEnabled: boolean;
  blockType: EditorBlockType | null;
  blockTypes: EditorBlockType[];
  /** Text after a slash. While it is set the bar offers blocks, filtered by it. */
  slash: string | null;
  /** The address being edited, or null when the link row is closed. */
  link: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onMark: (type: Exclude<EditorMarkType, "link">) => void;
  onBlock: (type: EditorBlockType) => void;
  onLinkOpen: () => void;
  onLinkApply: (href: string) => void;
  onLinkRemove: () => void;
  onLinkCancel: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHide: () => void;
}
```

Source: `native/packages/native-editor/src/EditorToolbar.tsx`

```tsx
export function EditorToolbar(props: EditorToolbarProps);
```

Source: `native/packages/native-editor/src/labels.ts`

```tsx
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
```

Source: `native/packages/native-editor/src/markdown.ts`

```tsx
export function toMarkdown(value: EditorValue): string;
```

Source: `native/packages/native-editor/src/markdown.ts`

```tsx
export function fromMarkdown(markdown: string): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export type EditorMarkType = "bold" | "italic" | "strike" | "code" | "link";
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorMark {
  type: EditorMarkType;
  /** Offsets into the block's text. `end` is exclusive. */
  start: number;
  end: number;
  /** Only on a link. */
  href?: string;
}
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export type EditorBlockType = "paragraph" | "h1" | "h2" | "h3" | "bullet" | "number" | "check" | "quote" | "code" | "divider" | "image";
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorBlock {
  id: string;
  type: EditorBlockType;
  /** Plain text. On an image it is the description read by screen readers. */
  text: string;
  marks?: EditorMark[];
  /** `check` only. */
  checked?: boolean;
  /** `code` only. */
  language?: string;
  /** `image` only. */
  src?: string;
  /** `image` only: width divided by height, so the page does not jump when it loads. */
  aspectRatio?: number;
}
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorValue {
  version: 1;
  blocks: EditorBlock[];
}
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorSelection { start: number; end: number }
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function createBlockId(): string;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function createBlock(type: EditorBlockType = "paragraph", fields: Partial<Omit<EditorBlock, "type">> = {}): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function createEditorValue(blocks?: Array<Partial<EditorBlock> & { type?: EditorBlockType }>): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function normalizeMarks(marks: EditorMark[], length = Infinity): EditorMark[];
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function hasMark(block: EditorBlock, type: EditorMarkType, { start, end }: EditorSelection): boolean;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function addMark(block: EditorBlock, mark: EditorMark): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function removeMark(block: EditorBlock, type: EditorMarkType, { start, end }: EditorSelection): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function toggleMark(block: EditorBlock, type: Exclude<EditorMarkType, "link">, range: EditorSelection): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function linkAt(block: EditorBlock, { start, end }: EditorSelection): EditorMark | undefined;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface TextChange { at: number; removed: number; inserted: string }
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function diffText(before: string, after: string): TextChange;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function changeText(block: EditorBlock, text: string, typing?: Partial<Record<EditorMarkType, boolean>>): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function splitBlock(block: EditorBlock, at: number): { blocks: EditorBlock[]; focus: string };
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function mergeBlocks(previous: EditorBlock, block: EditorBlock): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function setBlockType(block: EditorBlock, type: EditorBlockType): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function shortcutFor(text: string): EditorBlockType | null;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  code?: boolean;
  href?: string;
}
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function segmentsOf(block: Pick<EditorBlock, "text" | "marks">): EditorSegment[];
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function toPlainText(value: EditorValue): string;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function editorMetrics(value: EditorValue): EditorMetrics;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function ordinalOf(blocks: EditorBlock[], index: number): number;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function moveBlock(value: EditorValue, from: number, to: number): EditorValue;
```

## Source files

- `native/packages/native-editor/src/Editor.tokens.ts`
- `native/packages/native-editor/src/Editor.tsx`
- `native/packages/native-editor/src/EditorBlock.tsx`
- `native/packages/native-editor/src/EditorToolbar.tsx`
- `native/packages/native-editor/src/index.ts`
- `native/packages/native-editor/src/labels.ts`
- `native/packages/native-editor/src/markdown.ts`
- `native/packages/native-editor/src/model.ts`
- `native/packages/native-editor/package.json`
