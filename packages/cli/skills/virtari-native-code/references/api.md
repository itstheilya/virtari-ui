# @virtari-packages/native-code API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `CodeBlock` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeBlockDiff` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeBlockProps` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeEditor` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `DEFAULT_ACCESSORY_KEYS` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeEditorProps` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `InlineCode` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `InlineCodeProps` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeSpans` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `monoFamily` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `tokenColor` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeBlockSize` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeBlockVariant` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `InlineCodeColor` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `KNOWN_LANGUAGES` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `resolveLanguage` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `tokenize` (export) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeLanguage` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeToken` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.
- `CodeTokenRole` (type) from `@virtari-packages/native-code`; source: `native/packages/native-code/src/index.ts`.

## Source type declarations

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export type CodeBlockVariant = "card" | "minimal" | "embedded";
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export type CodeBlockSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export type InlineCodeColor = "neutral" | "primary" | "accent";
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export interface CodeMetrics {
  fontSize: number;
  lineHeight: number;
  padBlock: number;
  padInline: number;
  gutter: number;
  headBlock: number;
  headInline: number;
  /** Width of one character. */
  advance: number;
}
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export function codeMetrics(theme: Theme, size: CodeBlockSize, variant: CodeBlockVariant): CodeMetrics;
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export function codeChrome(theme: Theme, variant: CodeBlockVariant);
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export function tokenColor({ color }: Theme, role: CodeTokenRole | undefined): string;
```

Source: `native/packages/native-code/src/Code.tokens.ts`

```tsx
export function inlineCodePaint({ color, surface }: Theme, name: InlineCodeColor);
```

Source: `native/packages/native-code/src/CodeBlock.tsx`

```tsx
export type CodeBlockDiff = "none" | "unified";
```

Source: `native/packages/native-code/src/CodeBlock.tsx`

```tsx
export interface CodeBlockProps extends CodeFrameProps {
  /** The source to show. */
  code: string;
  /** Spoken name of the source. Defaults to the filename. */
  codeLabel?: string;
  language?: CodeLanguage;
  showLineNumbers?: boolean;
  /** Line numbers to tint, counted from 1. */
  highlightLines?: number[];
  /** `unified` colors lines that start with `+` or `-`. It does not compute a diff. */
  diff?: CodeBlockDiff;
  /** Wraps long lines. Without it the block scrolls sideways. */
  wrap?: boolean;
  /** Tallest the body gets, in points, before it scrolls. */
  maxHeight?: number;
}
```

Source: `native/packages/native-code/src/CodeBlock.tsx`

```tsx
export function CodeBlock({
  code, codeLabel, language = "plaintext", showLineNumbers = false, highlightLines, diff = "none", wrap = false, maxHeight,
  variant = "card", size = "md", filename, ...frame
}: CodeBlockProps);
```

Source: `native/packages/native-code/src/CodeEditor.tsx`

```tsx
export interface CodeEditorProps extends Omit<CodeFrameProps, "ref"> {
  value: string;
  onValueChange: (next: string) => void;
  /** Spoken name of the input. Defaults to the field's label, then the filename. */
  editorLabel?: string;
  language?: CodeLanguage;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Line numbers. They need unwrapped lines, so `wrap` hides them. */
  showLineNumbers?: boolean;
  wrap?: boolean;
  /** Width of the indent the Tab key inserts. */
  tabSize?: number;
  /** The Tab key inserts spaces, not a tab character. */
  insertSpaces?: boolean;
  minLines?: number;
  maxLines?: number;
  /** Keys shown under the editor while it has focus, for characters that are deep in a phone keyboard. `"\t"` is the indent key. */
  accessoryKeys?: readonly string[] | false;
  /** Spoken name and face of the indent key. */
  tabKeyLabel?: string;
  onFocus?: TextInputProps["onFocus"];
  onBlur?: TextInputProps["onBlur"];
  onKeyPress?: TextInputProps["onKeyPress"];
  onSelectionChange?: TextInputProps["onSelectionChange"];
  /** The text input. */
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-code/src/CodeEditor.tsx`

```tsx
export function CodeEditor({
  value, onValueChange, editorLabel, language = "plaintext", placeholder, readOnly: ownReadOnly, disabled: ownDisabled, autoFocus = false,
  showLineNumbers = true, wrap = false, tabSize = 2, insertSpaces = true, minLines, maxLines,
  accessoryKeys = DEFAULT_ACCESSORY_KEYS, tabKeyLabel = "Tab", onFocus, onBlur, onKeyPress, onSelectionChange,
  variant = "card", size = "md", filename, ref, ...frame
}: CodeEditorProps);
```

Source: `native/packages/native-code/src/CodeFrame.tsx`

```tsx
export function useCodeText(size: CodeBlockSize, variant: CodeBlockVariant);
```

Source: `native/packages/native-code/src/CodeFrame.tsx`

```tsx
export function CodeSpans({ tokens }: { tokens: CodeToken[] });
```

Source: `native/packages/native-code/src/CodeFrame.tsx`

```tsx
export interface CopyLabels {
  copyLabel?: string;
  copiedLabel?: string;
  copyErrorLabel?: string;
}
```

Source: `native/packages/native-code/src/CodeFrame.tsx`

```tsx
export interface CodeFrameProps extends Omit<ViewProps, "children" | "ref" | "style">, CopyLabels {
  /** Shown in the header. */
  filename?: string;
  filenameIcon?: ReactNode;
  /** `card` has a border and corners, `minimal` has no chrome, `embedded` sits flush in another surface. */
  variant?: CodeBlockVariant;
  size?: CodeBlockSize;
  /** Set false to hide the copy button even when `onCopy` is given. */
  copyable?: boolean;
  /** Receives the source when the copy button is pressed. The button only appears when this is set. Return a promise to report failure. */
  onCopy?: (code: string) => void | Promise<void>;
  /** Shown under the code. */
  caption?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-code/src/CodeFrame.tsx`

```tsx
export function CodeFrame({
  source, language, filename, filenameIcon, variant = "card", size = "md", copyable = true, onCopy,
  copyLabel, copiedLabel, copyErrorLabel, caption, focused = false, style, children, ref, ...props
}: CodeFrameProps & { source: string; language?: string; focused?: boolean; children: ReactNode });
```

Source: `native/packages/native-code/src/InlineCode.tsx`

```tsx
export interface InlineCodeProps extends Omit<TextProps, "ref"> {
  color?: InlineCodeColor;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-code/src/InlineCode.tsx`

```tsx
export function InlineCode({ color = "neutral", style, ref, ...props }: InlineCodeProps);
```

Source: `native/packages/native-code/src/tokenize.ts`

```tsx
export type CodeTokenRole =
  | "keyword" | "string" | "number" | "constant" | "comment" | "function" | "operator" | "punctuation"
  | "tag" | "attribute" | "property" | "type" | "variable" | "heading" | "strong" | "emphasis" | "link";
```

Source: `native/packages/native-code/src/tokenize.ts`

```tsx
export interface CodeToken {
  text: string;
  role?: CodeTokenRole;
}
```

Source: `native/packages/native-code/src/tokenize.ts`

```tsx
export type CodeLanguage =
  | "javascript" | "js" | "typescript" | "ts" | "jsx" | "tsx" | "css" | "html" | "json" | "markdown" | "md"
  | "python" | "py" | "go" | "rust" | "rs" | "sql" | "yaml" | "yml" | "xml" | "bash" | "shell" | "sh"
  | "plaintext" | "text" | "txt" | (string & {});
```

Source: `native/packages/native-code/src/tokenize.ts`

```tsx
export function resolveLanguage(language: CodeLanguage | undefined): string | null;
```

Source: `native/packages/native-code/src/tokenize.ts`

```tsx
export function tokenize(code: string, language?: CodeLanguage): CodeToken[][];
```

## Source files

- `native/packages/native-code/src/Code.tokens.ts`
- `native/packages/native-code/src/CodeBlock.tsx`
- `native/packages/native-code/src/CodeEditor.tsx`
- `native/packages/native-code/src/CodeFrame.tsx`
- `native/packages/native-code/src/index.ts`
- `native/packages/native-code/src/InlineCode.tsx`
- `native/packages/native-code/src/tokenize.ts`
- `native/packages/native-code/package.json`
