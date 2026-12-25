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

- `COLOR_KEYS` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `highlightColor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `readColor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `textColor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `findMatches` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `replaceMatches` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorFindOptions` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMatch` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createHistory` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `recordHistory` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `travelHistory` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorHistory` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `fromHTML` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toHTML` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `fromMarkdown` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toMarkdown` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `MarkdownOptions` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `addMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `cellKey` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `changeText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `childrenEnd` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `clearMarks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `cloneBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createBlockId` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createEditorValue` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `createTable` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `deleteWholeMentions` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `diffText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `duplicateBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `editTable` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `editorMetrics` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `getUnit` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `hasMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `headingLevel` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `hiddenBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `indentBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `isListBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `isTextBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `isUnknownBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `joinText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `linkAt` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `markAt` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `mergeBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `moveBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `moveBlockNear` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `moveBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `nextCell` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `normalizeMarks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `ordinalLabel` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `ordinalOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `ordinalsOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `removeBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `removeMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `segmentsOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `setBlockType` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `shortcutFor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `sliceText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `splitBlock` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toPlainText` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `toggleMark` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `MAX_INDENT` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorAlignment` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlock` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlockType` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorCalloutTone` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorColorKey` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorCommentThread` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorDecoration` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorImageWidth` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMark` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMarkType` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMetrics` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorSegment` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorSelection` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorTable` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorTableAction` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorTableCell` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorText` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorToggleMark` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorTyping` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorUnit` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorValue` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `TextChange` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `limitBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `pasteBlocks` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `pasteInto` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `isSafeLinkUrl` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `safeImageSource` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `autoLink` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `inlineShortcut` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `insertMention` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `mentionQuery` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `MentionQuery` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `Editor` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorHandle` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorProps` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EDITOR_LABELS` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorLabels` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlockRenderProps` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorBlockRenderer` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `shortcutOf` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorShortcut` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EDITOR_TOOLS` (export) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorTool` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorCopy` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorImage` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMentionItem` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.
- `EditorMentionSource` (type) from `@virtari-packages/native-editor`; source: `native/packages/native-editor/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor/src/BlockInput.tsx`

```tsx
export interface InputHandlers {
  register: (key: string, input: TextInputRef | null) => void;
  /** `caret` is where the caret is after the change, when the platform tells. */
  change: (key: string, text: string, caret?: number) => void;
  select: (key: string, selection: EditorSelection) => void;
  /** True when the key was used up, so the platform must not act on it as well. */
  key: (key: string, pressed: string, shift?: boolean, guard?: boolean) => boolean | undefined;
  /** The Next key of a table cell. */
  submit: (key: string) => void;
  focus: (key: string) => void;
  blur: (key: string) => void;
}
```

Source: `native/packages/native-editor/src/BlockInput.tsx`

```tsx
export interface BlockInputProps {
  unitKey: string;
  unit: EditorText;
  style: TextStyle;
  editable: boolean;
  placeholder?: string;
  accessibilityLabel?: string;
  /** A selection to put into the input once. */
  forced?: EditorSelection;
  /** Changes when the input must take the document's text again, after the editor refused or rewrote what was typed. */
  resync?: number;
  /** Opens the text with an invisible character whose deletion stands for Backspace at the start. */
  guard: boolean;
  /** A table cell: one paragraph, and Return goes to the next cell. */
  cell?: boolean;
  comments?: ReadonlySet<string>;
  decorations?: EditorDecoration[];
  on: InputHandlers;
}
```

Source: `native/packages/native-editor/src/BlockInput.tsx`

```tsx
export function BlockInput({ unitKey, unit, style, editable, placeholder, accessibilityLabel, forced, resync = 0, guard: wanted, cell, comments, decorations, on }: BlockInputProps);
```

Source: `native/packages/native-editor/src/BlockText.tsx`

```tsx
export interface MarkedTextOptions {
  /** Keeps every glyph as wide as plain text, for the web, where the styled text lies over a plain textarea. */
  neutral?: boolean;
  onLinkPress?: (href: string) => void;
  onCommentPress?: (id: string) => void;
  /** Ids of the comment threads to paint. Undefined paints none. */
  comments?: ReadonlySet<string>;
  decorations?: EditorDecoration[];
}
```

Source: `native/packages/native-editor/src/BlockText.tsx`

```tsx
export function markedText(unit: EditorText, theme: Theme, { neutral = false, onLinkPress, onCommentPress, comments, decorations }: MarkedTextOptions = {}): ReactNode;
```

Source: `native/packages/native-editor/src/CodeBody.tsx`

```tsx
export default function CodeBody({ block, shared }: { block: EditorBlock; shared: RowShared });
```

Source: `native/packages/native-editor/src/colors.ts`

```tsx
export function readColor(value: string | undefined | null): string | undefined;
```

Source: `native/packages/native-editor/src/colors.ts`

```tsx
export function textColor(theme: Theme, value: string | undefined): string | undefined;
```

Source: `native/packages/native-editor/src/colors.ts`

```tsx
export function highlightColor(theme: Theme, value: string | undefined): string | undefined;
```

Source: `native/packages/native-editor/src/CommentEntry.tsx`

```tsx
export function CommentEntry({ labels, onDone }: { labels: EditorLabels["comment"]; onDone: (body: string | null) => void });
```

Source: `native/packages/native-editor/src/core.ts`

```tsx
export interface Caret extends EditorSelection { key: string | null }
```

Source: `native/packages/native-editor/src/core.ts`

```tsx
export interface CoreOptions {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
}
```

Source: `native/packages/native-editor/src/core.ts`

```tsx
export function useEditorCore({ value: given, defaultValue, onValueChange }: CoreOptions);
```

Source: `native/packages/native-editor/src/core.ts`

```tsx
export type EditorCore = ReturnType<typeof useEditorCore>;
```

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function blockText(theme: Theme, type: EditorBlockType, done = false): TextStyle;
```

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function textAlignOf(align: EditorAlignment | undefined, rtl: boolean): TextStyle["textAlign"];
```

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function blockSpace(theme: Theme, block: Pick<EditorBlock, "type">, previous: EditorBlockType | undefined): number;
```

Source: `native/packages/native-editor/src/Editor.tokens.ts`

```tsx
export function calloutColors(theme: Theme, tone: EditorCalloutTone = "info"): { fill: string; edge: string; ink: string };
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export interface EditorHandle {
  focus: () => void;
  blur: () => void;
  undo: () => void;
  redo: () => void;
  /** Applies to the selection in the focused block, or to what is typed next when nothing is selected. */
  toggleMark: (type: EditorToggleMark) => void;
  /** Colors the selection or what is typed next. Null removes the color. */
  setColor: (type: "color" | "highlight", color: string | null) => void;
  /** Turns the focused block into another kind. A divider, image or table is inserted after it. */
  setBlockType: (type: EditorBlockType) => void;
  setAlignment: (align: EditorAlignment) => void;
  indent: () => void;
  outdent: () => void;
  /** Adds blocks after the focused one, or at the end. */
  insertBlocks: (blocks: EditorBlock[]) => void;
  /** Changes the table the caret is in. */
  editTable: (action: EditorTableAction | "remove") => void;
  /** Starts block selection with these blocks chosen, or ends it with null. */
  selectBlocks: (ids: string[] | null) => void;
  openFind: (query?: string) => void;
  closeFind: () => void;
  getValue: () => EditorValue;
  toMarkdown: () => string;
  toHTML: () => string;
}
```

Source: `native/packages/native-editor/src/Editor.tsx`

```tsx
export interface EditorProps {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
  /** Shows the document as text. Links can be pressed, toggles open and close. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Shown in an empty document. */
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** The formatting bar. Default true. */
  toolbar?: boolean;
  /** Where the bar is: on the keyboard, or above the document. `auto` picks the keyboard in a compact window and the top in a wider one. Default `auto`. */
  toolbarPlacement?: "auto" | "keyboard" | "top";
  /** The features the bar offers, which also limits shortcuts and what a paste keeps. Default all. */
  tools?: EditorTool[];
  /** Typing `/` at the start of an empty block offers block types in the bar. Default true. */
  slashMenu?: boolean;
  /** `# `, `- `, `1. `, `[] `, `> `, three backticks and `---` at the start of a paragraph change its type, and `**bold**`, `_italic_`, `` `code` `` and `~~strike~~` become marks. Default true. */
  markdownShortcuts?: boolean;
  /** A web or mail address followed by a space becomes a link. Default true. */
  autoLinks?: boolean;
  /** A grip beside every block to reorder it with a finger, and to choose blocks. Default true. */
  draggableBlocks?: boolean;
  /** Block types the bar offers, in order. `image` is offered only with `onRequestImage`. */
  blockTypes?: EditorBlockType[];
  /** Called when an image is asked for. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  /** Blocks of your own, by `kind`. Each draws an `embed` block; one with a `label` is offered in the block list. */
  renderBlock?: Record<string, EditorBlockRenderer>;
  /** People, tags and the like: what to offer after `@`, `#` or another character. */
  mentions?: EditorMentionSource[];
  /** Notes on ranges of text. Open ones are painted; give `onCommentsChange` to let people add them. */
  comments?: EditorCommentThread[];
  onCommentsChange?: (comments: EditorCommentThread[]) => void;
  /** A commented range was pressed in a read-only document. */
  onCommentPress?: (id: string) => void;
  /** The most characters the document may hold. More is not accepted. */
  maxLength?: number;
  /** Words and characters under the document. Default false. */
  statusBar?: boolean;
  /** The editor scrolls its own content. Give it a height or `flex: 1` through `style`. */
  scroll?: boolean;
  /** The scroll view the editor sits in, so it can keep the caret in view and scroll while a block is dragged. */
  scrollRef?: RefObject<ScrollViewRef | null>;
  /** Block selection copies. Default: the clipboard on web, the share sheet on iOS and Android. */
  onCopyBlocks?: (copy: EditorCopy) => void;
  /** Android only: opens each block with an invisible character, for a keyboard that reports no key for Backspace at the start. It stops such a block from starting with a capital by itself. Default false. */
  backspaceGuard?: boolean;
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
  toolbar = true, toolbarPlacement = "auto", tools = ALL_TOOLS, slashMenu = true, markdownShortcuts = true, autoLinks = true, draggableBlocks = true,
  blockTypes = ALL_BLOCKS, onRequestImage, renderBlock, mentions, comments, onCommentsChange, onCommentPress, maxLength, statusBar = false, scroll = false,
  scrollRef: outerScroll, onCopyBlocks, backspaceGuard = false, onLinkPress, headingLevel = 2, onFocus, onBlur, labels: ownLabels, accessibilityLabel,
  invalid: ownInvalid, style, ref, testID,
}: EditorProps);
```

Source: `native/packages/native-editor/src/find.ts`

```tsx
export interface EditorMatch extends EditorSelection {
  /** The block, or `block/cell` for a table cell. */
  key: string;
  block: string;
}
```

Source: `native/packages/native-editor/src/find.ts`

```tsx
export interface EditorFindOptions { caseSensitive?: boolean; wholeWord?: boolean }
```

Source: `native/packages/native-editor/src/find.ts`

```tsx
export function findMatches(value: EditorValue, query: string, options: EditorFindOptions = {}): EditorMatch[];
```

Source: `native/packages/native-editor/src/find.ts`

```tsx
export function replaceMatches(value: EditorValue, matches: EditorMatch[], replacement: string): EditorValue;
```

Source: `native/packages/native-editor/src/FindBar.tsx`

```tsx
export function FindBar({ find, labels, editable }: { find: EditorFind; labels: EditorLabels; editable: boolean });
```

Source: `native/packages/native-editor/src/Grip.tsx`

```tsx
export function dropIndex(rows: Array<{ y: number; h: number }>, index: number, moved: number): number;
```

Source: `native/packages/native-editor/src/Grip.tsx`

```tsx
export function Grip({ id, index, last, height, shared }: { id: string; index: number; last: boolean; height: number; shared: RowShared });
```

Source: `native/packages/native-editor/src/Grip.tsx`

```tsx
export function PickMark({ selected, height }: { selected: boolean; height: number });
```

Source: `native/packages/native-editor/src/history.ts`

```tsx
export interface EditorHistory<T> { past: T[]; future: T[]; key: string; time: number }
```

Source: `native/packages/native-editor/src/history.ts`

```tsx
export function recordHistory<T>(history: EditorHistory<T>, current: T, key = "", now = Date.now()): void;
```

Source: `native/packages/native-editor/src/history.ts`

```tsx
export function travelHistory<T>(history: EditorHistory<T>, current: T, direction: "undo" | "redo"): T | undefined;
```

Source: `native/packages/native-editor/src/html-tokens.ts`

```tsx
export type HtmlToken =
  | { type: "open"; tag: string; attrs: Record<string, string>; selfClosing: boolean }
  | { type: "close"; tag: string }
  | { type: "text"; text: string };
```

Source: `native/packages/native-editor/src/html-tokens.ts`

```tsx
export function decodeEntities(text: string): string;
```

Source: `native/packages/native-editor/src/html-tokens.ts`

```tsx
export function tokenizeHtml(html: string): HtmlToken[];
```

Source: `native/packages/native-editor/src/html-tokens.ts`

```tsx
export function readStyle(style: string | undefined): Record<string, string>;
```

Source: `native/packages/native-editor/src/html-write.ts`

```tsx
export function inlineHtml(unit: EditorText): string;
```

Source: `native/packages/native-editor/src/html-write.ts`

```tsx
export function toHTML(value: EditorValue): string;
```

Source: `native/packages/native-editor/src/html.ts`

```tsx
export function tagMarks(tag: string, attrs: Record<string, string>): Style[];
```

Source: `native/packages/native-editor/src/html.ts`

```tsx
export function readUnknownBlock(json: string): EditorBlock | null;
```

Source: `native/packages/native-editor/src/html.ts`

```tsx
export function fromHTML(html: string): EditorValue;
```

Source: `native/packages/native-editor/src/ImageBlock.tsx`

```tsx
export function ImageBlock({ block, shared }: { block: EditorBlock; shared: RowShared });
```

Source: `native/packages/native-editor/src/labels.ts`

```tsx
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
}
```

Source: `native/packages/native-editor/src/labels.ts`

```tsx
export function mergeLabels(own: Partial<EditorLabels> | undefined): EditorLabels;
```

Source: `native/packages/native-editor/src/markdown-read.ts`

```tsx
export function parseInline(source: string): EditorText;
```

Source: `native/packages/native-editor/src/markdown-read.ts`

```tsx
export interface MarkdownOptions {
  /** Every line is its own paragraph, as in pasted plain text. Default false: lines of a paragraph are joined. */
  breaks?: boolean;
}
```

Source: `native/packages/native-editor/src/markdown-read.ts`

```tsx
export function fromMarkdown(markdown: string, { breaks = false }: MarkdownOptions = {}): EditorValue;
```

Source: `native/packages/native-editor/src/markdown.ts`

```tsx
export function inlineMarkdown(unit: EditorText): string;
```

Source: `native/packages/native-editor/src/markdown.ts`

```tsx
export function toMarkdown(value: EditorValue): string;
```

Source: `native/packages/native-editor/src/Marker.tsx`

```tsx
export function Marker({ block, ordinal, lineHeight, shared }: { block: EditorBlock; ordinal: number; lineHeight: number; shared: RowShared });
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function normalizeMarks(marks: EditorMark[], length = Infinity): EditorMark[];
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function withMarks<T extends EditorText>(unit: T, marks: EditorMark[]): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function hasMark(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): boolean;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function removeMark<T extends EditorText>(unit: T, type: EditorMarkType, { start, end }: EditorSelection, id?: string): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function addMark<T extends EditorText>(unit: T, mark: EditorMark): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function toggleMark<T extends EditorText>(unit: T, type: EditorToggleMark, range: EditorSelection): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function markAt(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): EditorMark | undefined;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function clearMarks<T extends EditorText>(unit: T, range: EditorSelection = { start: 0, end: unit.text.length }): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export interface TextChange { at: number; removed: number; inserted: string }
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function diffText(before: string, after: string, caret?: number): TextChange;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function changeText<T extends EditorText>(unit: T, text: string, typing?: EditorTyping, caret?: number): T;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function deleteWholeMentions(unit: EditorText, text: string, caret?: number): { text: string; caret: number } | null;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function sliceText(unit: EditorText, from: number, to: number): EditorText;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function joinText(a: EditorText, b: EditorText): EditorText;
```

Source: `native/packages/native-editor/src/marks.ts`

```tsx
export function segmentsOf(unit: EditorText, decorations?: EditorDecoration[]): EditorSegment[];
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
export function childrenEnd(blocks: EditorBlock[], index: number): number;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function hiddenBlocks(blocks: EditorBlock[]): Set<string>;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function indentBlock(value: EditorValue, id: string, by: 1 | -1): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function ordinalsOf(blocks: EditorBlock[]): number[];
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function ordinalLabel(ordinal: number, indent = 0): string;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function moveBlock(value: EditorValue, from: number, to: number): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function moveBlockNear(value: EditorValue, id: string, target: string, place: "before" | "after"): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function moveBlocks(value: EditorValue, ids: Iterable<string>, by: 1 | -1): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function duplicateBlocks(value: EditorValue, ids: Iterable<string>): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function removeBlocks(value: EditorValue, ids: Iterable<string>): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export interface EditorUnit {
  key: string;
  block: EditorBlock;
  index: number;
  /** Set when the unit is a table cell. */
  cell?: { row: number; column: number };
  text: EditorText;
}
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function getUnit(value: EditorValue, key: string | null | undefined): EditorUnit | null;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function withUnitText(unit: EditorUnit, next: EditorText): EditorBlock;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function replaceBlock(value: EditorValue, id: string, blocks: EditorBlock[]): EditorValue;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function createTable(rows = 3, columns = 3, header = true): EditorTable;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function editTable(table: EditorTable, action: EditorTableAction, row: number, column: number): EditorTable;
```

Source: `native/packages/native-editor/src/model.ts`

```tsx
export function nextCell(table: EditorTable, row: number, column: number, by: 1 | -1 = 1): EditorTableCell | null;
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

Source: `native/packages/native-editor/src/paste.ts`

```tsx
export function pasteBlocks(text: string): EditorBlock[];
```

Source: `native/packages/native-editor/src/paste.ts`

```tsx
export function limitBlocks(blocks: EditorBlock[], types: readonly EditorBlockType[], marks?: readonly EditorMarkType[]): EditorBlock[];
```

Source: `native/packages/native-editor/src/paste.ts`

```tsx
export function pasteInto(block: EditorBlock, from: number, to: number, pasted: EditorBlock[]): { blocks: EditorBlock[]; focus: { id: string; at: number } };
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface EditorBlockRenderProps {
  block: EditorBlock;
  editable: boolean;
  /** Changes the block's `data`, or any other field of it. */
  update: (fields: Partial<Omit<EditorBlock, "id" | "type">>) => void;
  remove: () => void;
}
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface EditorBlockRenderer {
  render: (props: EditorBlockRenderProps) => ReactNode;
  label?: string;
  icon?: IconComponent;
  /** Resolve with nothing to cancel. */
  create?: () => Partial<EditorBlock> | null | undefined | Promise<Partial<EditorBlock> | null | undefined>;
}
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface BlockHandlers extends InputHandlers {
  check: (id: string) => void;
  /** Opens or closes a toggle. */
  fold: (id: string) => void;
  remove: (id: string) => void;
  patch: (id: string, fields: Partial<EditorBlock>) => void;
  table: (id: string, action: EditorTableAction, row: number, column: number) => void;
  layout: (id: string, y: number, height: number) => void;
  dragStart: () => void;
  /** -1 scrolls up, 1 down, 0 stops. */
  dragScroll: (direction: number) => void;
  dragEnd: (from: number, to: number) => void;
  step: (id: string, by: number) => void;
  /** Chooses a block, starting block selection when it is off. */
  pick: (id: string) => void;
  link: (href: string) => void;
  comment: (id: string) => void;
}
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface DragState {
  from: SharedValue<number>;
  to: SharedValue<number>;
  y: SharedValue<number>;
  /** How far the page has scrolled under the finger since the drag began. */
  scrolled: SharedValue<number>;
  /** Top and bottom of the scroll view in the window, or -1 when there is none. */
  top: SharedValue<number>;
  bottom: SharedValue<number>;
  rows: SharedValue<Array<{ y: number; h: number }>>;
}
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface RowShared {
  editable: boolean;
  draggable: boolean;
  guard: boolean;
  rtl: boolean;
  headingLevel: number;
  labels: EditorLabels;
  drag: DragState;
  on: BlockHandlers;
  renderBlock?: Record<string, EditorBlockRenderer>;
  /** Ids of the open comment threads. */
  comments?: ReadonlySet<string>;
}
```

Source: `native/packages/native-editor/src/row-types.ts`

```tsx
export interface EditorBlockRowProps {
  block: EditorBlock;
  /** Place among the rows that are shown. */
  index: number;
  /** The last row that is shown. */
  last: boolean;
  ordinal: number;
  previous: EditorBlock["type"] | undefined;
  placeholder?: string;
  forced?: { key: string } & EditorSelection;
  resync?: { key: string; n: number };
  /** Search matches in this block, by unit key. */
  found?: ReadonlyMap<string, EditorDecoration[]>;
  /** Block selection is on. */
  selecting: boolean;
  selected: boolean;
  shared: RowShared;
}
```

Source: `native/packages/native-editor/src/safe-url.ts`

```tsx
export function isSafeLinkUrl(value: string): boolean;
```

Source: `native/packages/native-editor/src/safe-url.ts`

```tsx
export function safeImageSource(value: string | null | undefined): string;
```

Source: `native/packages/native-editor/src/shortcuts.ts`

```tsx
export interface KeyInfo { key: string; code?: string; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean }
```

Source: `native/packages/native-editor/src/shortcuts.ts`

```tsx
export type EditorShortcut =
  | { do: "mark"; mark: EditorToggleMark }
  | { do: "block"; block: EditorBlockType }
  | { do: "link" | "undo" | "redo" | "find" | "indent" | "outdent" };
```

Source: `native/packages/native-editor/src/shortcuts.ts`

```tsx
export function shortcutOf({ key, code, metaKey, ctrlKey, shiftKey, altKey }: KeyInfo): EditorShortcut | null;
```

Source: `native/packages/native-editor/src/StatusBar.tsx`

```tsx
export function StatusBar({ value, maxLength, labels }: { value: EditorValue; maxLength?: number; labels: EditorLabels["status"] });
```

Source: `native/packages/native-editor/src/TableBlock.tsx`

```tsx
export function columnWidth(available: number, columns: number): number;
```

Source: `native/packages/native-editor/src/TableBlock.tsx`

```tsx
export default function TableBlock({ block, shared, forced, resync, found }: Pick<EditorBlockRowProps, "block" | "shared" | "forced" | "resync" | "found">);
```

Source: `native/packages/native-editor/src/tools.tsx`

```tsx
export type EditorTool =
  | "blocks" | "bold" | "italic" | "underline" | "strike" | "code" | "link" | "color" | "highlight" | "align" | "indent" | "comment" | "history" | "find" | "select";
```

Source: `native/packages/native-editor/src/tools.tsx`

```tsx
export interface ToolsState {
  theme: Theme;
  rtl: boolean;
  labels: EditorLabels;
  tools: readonly EditorTool[];
  /** Block types offered, in order. */
  blockTypes: readonly EditorBlockType[];
  renderBlock?: Record<string, EditorBlockRenderer>;
  current: EditorUnit | null;
  selection: EditorSelection;
  active: Partial<Record<EditorToggleMark | "link", boolean>> & { color?: string; highlight?: string };
  typing: EditorTyping;
  steps: { undo: boolean; redo: boolean };
  comments: boolean;
  actions: EditorActions;
  onUndo: () => void;
  onRedo: () => void;
  onFind: () => void;
}
```

Source: `native/packages/native-editor/src/tools.tsx`

```tsx
export function blockChoices({ blockTypes, renderBlock, labels }: Pick<ToolsState, "blockTypes" | "renderBlock" | "labels">, current?: EditorBlockType): ToolbarChoice[];
```

Source: `native/packages/native-editor/src/tools.tsx`

```tsx
export function chooseBlock(actions: EditorActions, key: string, picked = false): void;
```

Source: `native/packages/native-editor/src/tools.tsx`

```tsx
export function editorTools(state: ToolsState): ToolbarGroup[];
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorToggleMark = "bold" | "italic" | "underline" | "strike" | "code";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorMarkType = EditorToggleMark | "link" | "color" | "highlight" | "mention" | "comment";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorColorKey = "gray" | "red" | "yellow" | "green" | "blue" | "accent" | "primary";
```

Source: `native/packages/native-editor/src/types.ts`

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
}
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorBlockType =
  | "paragraph" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "bullet" | "number" | "check" | "quote" | "callout" | "toggle"
  | "code" | "divider" | "image" | "table" | "embed";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorAlignment = "start" | "center" | "end" | "justify" | "left" | "right";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorImageWidth = "small" | "wide" | "full";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorCalloutTone = "neutral" | "info" | "success" | "warning" | "danger";
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorText {
  text: string;
  marks?: EditorMark[];
}
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorTableCell extends EditorText { id: string }
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorTable {
  /** Every row has the same number of cells. */
  rows: EditorTableCell[][];
  /** The first row holds column titles. */
  header?: boolean;
}
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorTableAction =
  | "rowAbove" | "rowBelow" | "columnBefore" | "columnAfter" | "removeRow" | "removeColumn" | "rowUp" | "rowDown" | "columnBack" | "columnForward" | "header";
```

Source: `native/packages/native-editor/src/types.ts`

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
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorValue {
  version: 1;
  blocks: EditorBlock[];
}
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorSelection { start: number; end: number }
```

Source: `native/packages/native-editor/src/types.ts`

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

Source: `native/packages/native-editor/src/types.ts`

```tsx
export type EditorTyping = Partial<Record<EditorToggleMark, boolean>> & { color?: string | null; highlight?: string | null };
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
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
```

Source: `native/packages/native-editor/src/types.ts`

```tsx
export interface EditorDecoration extends EditorSelection { found: "match" | "active" }
```

Source: `native/packages/native-editor/src/typing.ts`

```tsx
export function inlineShortcut<T extends EditorText>(unit: T, caret: number, allowed?: readonly string[]): { unit: T; caret: number } | null;
```

Source: `native/packages/native-editor/src/typing.ts`

```tsx
export function autoLink<T extends EditorText>(unit: T, end: number): T;
```

Source: `native/packages/native-editor/src/typing.ts`

```tsx
export interface MentionQuery extends EditorSelection { trigger: string; query: string }
```

Source: `native/packages/native-editor/src/typing.ts`

```tsx
export function mentionQuery(unit: EditorText, caret: number, triggers: readonly string[]): MentionQuery | null;
```

Source: `native/packages/native-editor/src/typing.ts`

```tsx
export function insertMention<T extends EditorText>(unit: T, range: EditorSelection, item: { id: string; label: string }, trigger: string): { unit: T; caret: number };
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export interface EditorImage { src: string; alt?: string; caption?: string; aspectRatio?: number }
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export interface EditorCopy { text: string; markdown: string; html: string; blocks: EditorBlock[] }
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export interface ActionOptions {
  slash: string | null;
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  renderBlock?: Record<string, EditorBlockRenderer>;
  comments?: EditorCommentThread[];
  onCommentsChange?: (comments: EditorCommentThread[]) => void;
  onCopyBlocks?: (copy: EditorCopy) => void;
}
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export type EditorEntry =
  | { kind: "link"; key: string; href: string; range: EditorSelection; existing: boolean }
  | { kind: "comment"; key: string; range: EditorSelection; quote: string };
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export function useActions(core: EditorCore, options: ActionOptions);
```

Source: `native/packages/native-editor/src/useActions.ts`

```tsx
export type EditorActions = ReturnType<typeof useActions>;
```

Source: `native/packages/native-editor/src/useEditing.ts`

```tsx
export interface EditingOptions {
  markdownShortcuts: boolean;
  autoLinks: boolean;
  blockTypes: readonly EditorBlockType[];
  /** Marks typing and pasting may make. */
  marks: readonly EditorMarkType[];
  maxLength?: number;
  onFocus?: () => void;
  onBlur?: () => void;
}
```

Source: `native/packages/native-editor/src/useEditing.ts`

```tsx
export function useEditing(core: EditorCore, options: EditingOptions): InputHandlers;
```

Source: `native/packages/native-editor/src/useFind.ts`

```tsx
export function useFind(core: EditorCore);
```

Source: `native/packages/native-editor/src/useFind.ts`

```tsx
export type EditorFind = ReturnType<typeof useFind>;
```

Source: `native/packages/native-editor/src/useMentions.ts`

```tsx
export interface EditorMentionItem {
  id: string;
  /** The name written into the text after the trigger. */
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
}
```

Source: `native/packages/native-editor/src/useMentions.ts`

```tsx
export interface EditorMentionSource {
  /** One character: `@` for people, `#` for tags. */
  trigger: string;
  /** Called with what was typed after the trigger, as it changes. May answer later; an older answer never replaces a newer one. */
  onSearch: (query: string) => EditorMentionItem[] | Promise<EditorMentionItem[]>;
}
```

Source: `native/packages/native-editor/src/useMentions.ts`

```tsx
export interface MentionState { query: MentionQuery; items: EditorMentionItem[]; loading: boolean }
```

Source: `native/packages/native-editor/src/useMentions.ts`

```tsx
export function useMentions(sources: readonly EditorMentionSource[] | undefined, text: EditorText | null, selection: EditorSelection): MentionState | null;
```

Source: `native/packages/native-editor/src/useScrolling.ts`

```tsx
export interface ScrollBox {
  /** Top and bottom of the caret's line, from the top of the window. */
  top: number;
  bottom: number;
  /** The part of the scroll view that can be seen: its top, and its bottom or the top of the keyboard and bar, whichever is higher. */
  viewTop: number;
  viewBottom: number;
  /** How far the scroll view is scrolled now. */
  offset: number;
}
```

Source: `native/packages/native-editor/src/useScrolling.ts`

```tsx
export function scrollTarget({ top, bottom, viewTop, viewBottom, offset }: ScrollBox, margin: number = EDITOR.caretMargin): number | null;
```

Source: `native/packages/native-editor/src/useScrolling.ts`

```tsx
export function caretLine(height: number, lineHeight: number, offset: number, length: number): { top: number; bottom: number };
```

Source: `native/packages/native-editor/src/useScrolling.ts`

```tsx
export function useScrolling(scrollRef: RefObject<ScrollViewRef | null> | undefined, inset: number, windowHeight: number);
```

## Source files

- `native/packages/native-editor/src/BlockInput.tsx`
- `native/packages/native-editor/src/BlockText.tsx`
- `native/packages/native-editor/src/CodeBody.tsx`
- `native/packages/native-editor/src/colors.ts`
- `native/packages/native-editor/src/CommentEntry.tsx`
- `native/packages/native-editor/src/core.ts`
- `native/packages/native-editor/src/Editor.tokens.ts`
- `native/packages/native-editor/src/Editor.tsx`
- `native/packages/native-editor/src/EditorBlock.tsx`
- `native/packages/native-editor/src/find.ts`
- `native/packages/native-editor/src/FindBar.tsx`
- `native/packages/native-editor/src/Grip.tsx`
- `native/packages/native-editor/src/history.ts`
- `native/packages/native-editor/src/html-tokens.ts`
- `native/packages/native-editor/src/html-write.ts`
- `native/packages/native-editor/src/html.ts`
- `native/packages/native-editor/src/icons.ts`
- `native/packages/native-editor/src/ImageBlock.tsx`
- `native/packages/native-editor/src/index.ts`
- `native/packages/native-editor/src/labels.ts`
- `native/packages/native-editor/src/markdown-read.ts`
- `native/packages/native-editor/src/markdown.ts`
- `native/packages/native-editor/src/Marker.tsx`
- `native/packages/native-editor/src/marks.ts`
- `native/packages/native-editor/src/model.ts`
- `native/packages/native-editor/src/paste.ts`
- `native/packages/native-editor/src/row-types.ts`
- `native/packages/native-editor/src/safe-url.ts`
- `native/packages/native-editor/src/shortcuts.ts`
- `native/packages/native-editor/src/StatusBar.tsx`
- `native/packages/native-editor/src/TableBlock.tsx`
- `native/packages/native-editor/src/tools.tsx`
- `native/packages/native-editor/src/types.ts`
- `native/packages/native-editor/src/typing.ts`
- `native/packages/native-editor/src/useActions.ts`
- `native/packages/native-editor/src/useEditing.ts`
- `native/packages/native-editor/src/useFind.ts`
- `native/packages/native-editor/src/useMentions.ts`
- `native/packages/native-editor/src/useScrolling.ts`
- `native/packages/native-editor/package.json`
