# @virtari-packages/native-editor-rich API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `RichEditor` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `richMetrics` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorHandle` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorImage` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorMenuItem` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorMetrics` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorProps` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichMentionItem` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichMentionSource` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichPastedImage` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichText` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichTextImage` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichTextMention` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichTextProps` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RICH_EDITOR_TOOLS` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorTool` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichHeadingLevel` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RICH_EDITOR_LABELS` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichEditorLabels` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `htmlToText` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `isSafeHref` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `isSafeImageSource` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `sanitizeHtml` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `colorsForStorage` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `colorsForTheme` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `highlightSwatches` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `textSwatches` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichColorKey` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichHighlightKey` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichSwatch` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `ENGINE_MISSING` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `readableHtml` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `richSupport` (export) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichLoss` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.
- `RichSupport` (type) from `@virtari-packages/native-editor-rich`; source: `native/packages/native-editor-rich/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor-rich/src/colors.ts`

```tsx
export type RichColorKey = "primary" | "success" | "warning" | "danger" | "info" | "accent" | "muted";
```

Source: `native/packages/native-editor-rich/src/colors.ts`

```tsx
export type RichHighlightKey = Exclude<RichColorKey, "muted">;
```

Source: `native/packages/native-editor-rich/src/colors.ts`

```tsx
export function normalizeColor(value: string): string | null;
```

Source: `native/packages/native-editor-rich/src/colors.ts`

```tsx
export interface RichSwatch<Key extends string = string> {
  key: Key;
  /** What the current theme draws. */
  value: string;
  /** What the document holds. */
  stored: string;
}
```

Source: `native/packages/native-editor-rich/src/colors.ts`

```tsx
export function swatchOf<Key extends string>(list: RichSwatch<Key>[], value: string | undefined): RichSwatch<Key> | undefined;
```

Source: `native/packages/native-editor-rich/src/engine.ts`

```tsx
export function assertEngine(view: "EnrichedTextInputView" | "EnrichedTextView"): void;
```

Source: `native/packages/native-editor-rich/src/labels.ts`

```tsx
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
```

Source: `native/packages/native-editor-rich/src/RichEditor.tokens.ts`

```tsx
export function richBody(theme: Theme): TextStyle;
```

Source: `native/packages/native-editor-rich/src/RichEditor.tokens.ts`

```tsx
export function richFontSizes(theme: Theme): Array<{ key: string; size: number | null }>;
```

Source: `native/packages/native-editor-rich/src/RichEditor.tokens.ts`

```tsx
export function richHtmlStyle(theme: Theme, indicators: string[] = []): HtmlStyle;
```

Source: `native/packages/native-editor-rich/src/RichEditor.tokens.ts`

```tsx
export function richTextHtmlStyle(theme: Theme): EnrichedTextHtmlStyle;
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichEditorImage { src: string; alt?: string; aspectRatio?: number }
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichPastedImage { uri: string; type: string; width: number; height: number }
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichMentionItem {
  key: string;
  /** Shown in the list. Also the text of the mention, after the sign, unless `text` is given. */
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
  /** The whole text put into the document, sign included. */
  text?: string;
  /** Kept on the mention in the HTML. Start each name with `data-`: the web build drops other names. */
  attributes?: Record<string, string>;
}
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichMentionSource {
  /** One character that starts the list while typing, such as `@` or `#`. */
  indicator: string;
  /** What to offer for the characters typed after the sign. May be async; a slower earlier answer is dropped. */
  search: (query: string) => RichMentionItem[] | Promise<RichMentionItem[]>;
}
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichEditorMenuItem {
  text: string;
  onPress: (context: { text: string; selection: { start: number; end: number } }) => void;
  visible?: boolean;
}
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichEditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichEditorHandle {
  focus: () => void;
  blur: () => void;
  /** The document as HTML, with theme colors stored in their standard form. Ask for it when saving or sending. */
  getHTML: () => Promise<string>;
  /** Replaces the document. The HTML is sanitized first. */
  setValue: (html: string) => void;
  clear: () => void;
  /** The plain text as of the last change. */
  getText: () => string;
  getMetrics: () => RichEditorMetrics;
  setSelection: (start: number, end: number) => void;
  /** Presses a tool by name, as the bar would. */
  toggle: (tool: Exclude<RichEditorTool, "heading" | "align" | "textColor" | "highlight" | "fontSize" | "link" | "image" | "mention">) => void;
  /** 0 returns the paragraph to plain text. */
  setHeading: (level: 0 | RichHeadingLevel) => void;
  /** Puts an image at the caret. Resolves to false when the address is not allowed or the caret is where the engine takes no image. */
  insertImage: (image: RichEditorImage) => Promise<boolean>;
  /** Links the selection, or inserts `text` as a link at the caret. False when the address is not a web, mail, phone or message link. */
  insertLink: (href: string, text?: string) => boolean;
  /** Turns what was typed after the sign into a mention, or inserts one at the caret after `startMention`. */
  insertMention: (indicator: string, text: string, attributes?: Record<string, string>) => void;
  /** Types the sign at the caret and opens its list. */
  startMention: (indicator: string) => void;
}
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export interface RichEditorProps extends Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly" | "accessibilityLabel" | "accessibilityHint"> {
  /** HTML or plain text shown at first. Later changes are ignored: use `ref.setValue`. */
  defaultValue?: string;
  /**
   * The document holds what the engine cannot: a table, a list inside a list, a divider, media, a callout, a toggle and the like.
   * Called before anything can be edited, with what would be lost, for `defaultValue` and for every `setValue`.
   */
  onUnsupportedContent?: (support: RichSupport) => void;
  /**
   * Such a document is shown read-only, because saving it would save the loss. True lets people edit it anyway. Default false.
   */
  allowLossyEditing?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** Lines of body text the box is tall when empty. Default 3. */
  minRows?: number;
  /** Lines it grows to before it scrolls inside. Default `Infinity`: it grows and the page scrolls. */
  maxRows?: number;
  /** The formatting bar. Default true. Mention lists are drawn by the bar, so they need it. */
  toolbar?: boolean;
  /** `keyboard` floats on the keyboard, `top` sits above the text. `auto` (default) is `top` when the editor itself is at least 600 points wide. */
  toolbarPlacement?: "auto" | "keyboard" | "top";
  /** The tools the bar offers, by name. Default all; `image` needs `onRequestImage` and `mention` needs `mentions`. */
  tools?: RichEditorTool[];
  /** Heading levels the text style tool offers. Default 1 to 6. */
  headingLevels?: RichHeadingLevel[];
  /** Plain text after every change. */
  onChangeText?: (text: string) => void;
  /** The HTML a moment after the last change, not on every key. For the exact document at a point in time use `ref.getHTML()`. */
  onChangeHtml?: (html: string) => void;
  /** Milliseconds without a change before `onChangeHtml` fires. Default 400. */
  htmlDelay?: number;
  /** Called when the image tool is pressed. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<RichEditorImage | null | undefined>;
  /** Called with images pasted from the clipboard. Upload them and resolve with what to insert, in order. Without it a pasted image is ignored. */
  onPasteImages?: (images: RichPastedImage[]) => Promise<Array<RichEditorImage | null | undefined> | null | undefined>;
  /** People, tags or anything else offered while typing after a sign. */
  mentions?: RichMentionSource[];
  /** `# ` to `###### `, `- `, `1. `, `[] `, `> `, three backticks, and `**bold**`, `*italic*`, `~~strike~~` and `` `code` `` format while typing. Default true. */
  markdownShortcuts?: boolean;
  /** Addresses typed as a whole word become links. Default true. */
  autoLink?: boolean;
  /** Extra entries in the system's selection menu. iOS and Android only. */
  contextMenuItems?: RichEditorMenuItem[];
  /** Characters allowed. Typing is not stopped: past the limit the counter and the frame turn to the error state. */
  maxLength?: number;
  /** Shows the word count under the text, or the characters used when `maxLength` is set. */
  showCount?: boolean;
  /** What the return key does. `submit` and `blurAndSubmit` call `onSubmit` instead of adding a line, for a chat box. Default `newline`. */
  submitBehavior?: "newline" | "submit" | "blurAndSubmit";
  onSubmit?: (text: string) => void;
  returnKeyType?: ReturnKeyTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Points of the bottom the bar and the keyboard cover, to pad a scroll view with. */
  onToolbarInsetChange?: (points: number) => void;
  /** Built-in words, for translation. */
  labels?: Partial<RichEditorLabels>;
  toolbarLabels?: Partial<EditorToolbarLabels>;
  linkLabels?: Partial<ToolbarLinkLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<RichEditorHandle>;
  testID?: string;
}
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export function richMetrics(text: string): RichEditorMetrics;
```

Source: `native/packages/native-editor-rich/src/RichEditor.tsx`

```tsx
export function RichEditor({
  defaultValue, onUnsupportedContent, allowLossyEditing = false, placeholder, autoFocus = false, variant = "field", minRows = RICH.minRows, maxRows = Infinity,
  toolbar = true, toolbarPlacement = "auto", tools = RICH_EDITOR_TOOLS, headingLevels = ALL_LEVELS,
  onChangeText, onChangeHtml, htmlDelay = RICH.htmlDelay, onRequestImage, onPasteImages, mentions, markdownShortcuts = true, autoLink = true, contextMenuItems,
  maxLength, showCount = false, submitBehavior = "newline", onSubmit, returnKeyType, autoCapitalize, autoCorrect,
  onFocus, onBlur, onToolbarInsetChange, labels: ownLabels, toolbarLabels, linkLabels,
  invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel, accessibilityHint, style, ref, testID,
}: RichEditorProps);
```

Source: `native/packages/native-editor-rich/src/RichText.tsx`

```tsx
export interface RichTextMention { text: string; indicator: string; attributes: Record<string, string> }
```

Source: `native/packages/native-editor-rich/src/RichText.tsx`

```tsx
export interface RichTextImage { uri: string; width: number; height: number }
```

Source: `native/packages/native-editor-rich/src/RichText.tsx`

```tsx
export interface RichTextProps {
  /** The document, as `RichEditor` gives it out. It is sanitized before it is drawn. */
  html: string;
  /** A link was pressed. Default opens web, mail, phone and message addresses with `Linking`; anything else is never opened. */
  onLinkPress?: (href: string) => void;
  onMentionPress?: (mention: RichTextMention) => void;
  onImagePress?: (image: RichTextImage) => void;
  /** Lets people select and copy the text. */
  selectable?: boolean;
  /** Cuts the document after this many lines, with an ellipsis. */
  numberOfLines?: number;
  accessibilityLabel?: string;
  style?: StyleProp<TextStyle>;
  testID?: string;
}
```

Source: `native/packages/native-editor-rich/src/RichText.tsx`

```tsx
export function RichText({ html, onLinkPress, onMentionPress, onImagePress, selectable = false, numberOfLines, accessibilityLabel, style, testID }: RichTextProps);
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export function isSafeHref(href: string): boolean;
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export function isSafeImageSource(src: string): boolean;
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export interface Tag { name: string; closing: boolean; selfClosing: boolean; attributes: Array<[string, string | null]>; end: number }
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export function readTag(html: string, at: number): Tag | null;
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export function sanitizeHtml(html: string): string;
```

Source: `native/packages/native-editor-rich/src/sanitize.ts`

```tsx
export function htmlToText(html: string): string;
```

Source: `native/packages/native-editor-rich/src/support.ts`

```tsx
export type RichLoss =
  | "table" | "nestedList" | "divider" | "media" | "callout" | "toggle" | "caption" | "block" | "comment" | "mention" | "indent" | "script" | "case"
  | "highlight" | "codeLanguage" | "math";
```

Source: `native/packages/native-editor-rich/src/support.ts`

```tsx
export interface RichSupport {
  /** True when the engine keeps the whole document. */
  supported: boolean;
  /** What it would lose, each named once. */
  lost: RichLoss[];
}
```

Source: `native/packages/native-editor-rich/src/support.ts`

```tsx
export function richSupport(html: string): RichSupport;
```

Source: `native/packages/native-editor-rich/src/support.ts`

```tsx
export function engineHtml(html: string): string;
```

Source: `native/packages/native-editor-rich/src/support.ts`

```tsx
export function readableHtml(html: string): string;
```

Source: `native/packages/native-editor-rich/src/tools.tsx`

```tsx
export type RichEditorTool =
  | "bold" | "italic" | "underline" | "strike" | "code"
  | "heading" | "quote" | "codeBlock"
  | "bulletList" | "orderedList" | "checkList"
  | "align" | "textColor" | "highlight" | "fontSize"
  | "link" | "image" | "mention" | "clear";
```

Source: `native/packages/native-editor-rich/src/tools.tsx`

```tsx
export type RichHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
```

Source: `native/packages/native-editor-rich/src/tools.tsx`

```tsx
export function clearFormatting(engine: EnrichedTextInputInstance, state: OnChangeStateEvent | null): void;
```

Source: `native/packages/native-editor-rich/src/tools.tsx`

```tsx
export interface ToolContext {
  theme: Theme;
  labels: RichEditorLabels;
  tools: RichEditorTool[];
  headingLevels: RichHeadingLevel[];
  /** Null until the engine has reported once. */
  state: OnChangeStateEvent | null;
  disabled: boolean;
  /** Signs that start a mention, in the order of `mentions`. */
  indicators: string[];
  /** Runs a command on the engine and notes that the document changed. */
  run: (command: (engine: EnrichedTextInputInstance) => void) => void;
  onLink: () => void;
  /** Left out when the app gave no `onRequestImage`. */
  onImage?: () => void;
}
```

Source: `native/packages/native-editor-rich/src/tools.tsx`

```tsx
export function buildTools({ theme, labels, tools, headingLevels, state, disabled, indicators, run, onLink, onImage }: ToolContext): ToolbarGroup[];
```

## Source files

- `native/packages/native-editor-rich/src/colors.ts`
- `native/packages/native-editor-rich/src/engine.ts`
- `native/packages/native-editor-rich/src/index.ts`
- `native/packages/native-editor-rich/src/labels.ts`
- `native/packages/native-editor-rich/src/RichEditor.tokens.ts`
- `native/packages/native-editor-rich/src/RichEditor.tsx`
- `native/packages/native-editor-rich/src/RichText.tsx`
- `native/packages/native-editor-rich/src/sanitize.ts`
- `native/packages/native-editor-rich/src/support.ts`
- `native/packages/native-editor-rich/src/tools.tsx`
- `native/packages/native-editor-rich/package.json`
