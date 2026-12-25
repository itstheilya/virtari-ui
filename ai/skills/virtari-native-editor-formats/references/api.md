# @virtari-packages/native-editor-formats API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `detectFormat` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `openDocument` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `saveDocument` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `DocumentFormat` (type) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `OpenedDocument` (type) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `SaveOptions` (type) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `fromLexical` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `toLexical` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `LEXICAL_NODES` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `LexicalOptions` (type) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `fromYoopta` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.
- `toYoopta` (export) from `@virtari-packages/native-editor-formats`; source: `native/packages/native-editor-formats/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export type DocumentFormat = "native" | "lexical" | "yoopta" | "html" | "markdown" | "text";
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export interface OpenedDocument { value: EditorValue; format: DocumentFormat }
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function detectFormat(stored: unknown): DocumentFormat;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function openDocument(stored: unknown): OpenedDocument;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export type SaveOptions = LexicalOptions;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function saveDocument(value: EditorValue, format: "html" | "markdown" | "text", options?: SaveOptions): string;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function saveDocument(value: EditorValue, format: "native", options?: SaveOptions): EditorValue;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function saveDocument(value: EditorValue, format: "lexical" | "yoopta", options?: SaveOptions): Record<string, unknown>;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function saveDocument(value: EditorValue, format: DocumentFormat, options?: SaveOptions): string | EditorValue | Record<string, unknown>;
```

Source: `native/packages/native-editor-formats/src/document.ts`

```tsx
export function saveDocument(value: EditorValue, format: DocumentFormat, options: SaveOptions = {}): string | EditorValue | Record<string, unknown>;
```

Source: `native/packages/native-editor-formats/src/lexical.ts`

```tsx
export interface LexicalOptions {
  /** The node types the editor that will open the document has registered. A block with no node among them is written as `vds-block`, or as a paragraph of its text. Default: all of react-editor's. */
  nodes?: readonly string[];
}
```

Source: `native/packages/native-editor-formats/src/lexical.ts`

```tsx
export function fromLexical(stored: unknown): EditorValue;
```

Source: `native/packages/native-editor-formats/src/lexical.ts`

```tsx
export function toLexical(value: EditorValue, options: LexicalOptions = {}): Json;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export type Json = Record<string, unknown>;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export type WebFormat = "lexical" | "yoopta";
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function deepEqual(a: unknown, b: unknown, depth = 0): boolean;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function parseJson(text: string): unknown;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function readStored(stored: unknown): unknown;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function scrub<T>(value: T, depth = 0): T;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export interface Carried extends Json {
  /** The node or block this one was read from. Written back as it is while the block still says the same. */
  node?: Json;
  /** A top-level node that the blocks from here on could not rebuild exactly: it is written back whole while they are unchanged. */
  whole?: Json;
  span?: number;
  sum?: string;
}
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function bare(block: EditorBlock): Json;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function fingerprint(text: string): string;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function sumOf(blocks: EditorBlock[], format: WebFormat): string;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function carryWhole(blocks: EditorBlock[], format: WebFormat, whole: Json): void;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function wholeAt(blocks: EditorBlock[], index: number, end: number, format: WebFormat): { whole: Json; span: number } | null;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function idMaker(): (wanted?: unknown) => string;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function flatten(node: unknown, depth = 0, budget = { left: 2000 }): string;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function restoreMarks(block: EditorBlock, marks: unknown, format: string): void;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export interface Piece {
  text: string;
  marks: EditorMark[];
}
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function piecesOf(text: string, marks: EditorMark[] | undefined, isUnit: (mark: EditorMark) => boolean): Piece[];
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function layout<T>(rows: T[][], span: (cell: T) => { cols: number; rows: number }): { at: Array<Array<{ cell: T; own: boolean } | undefined>>; width: number };
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function tidyText(unit: Json): Json;
```

Source: `native/packages/native-editor-formats/src/shared.ts`

```tsx
export function tidyBlock(item: unknown): EditorBlock | null;
```

Source: `native/packages/native-editor-formats/src/yoopta.ts`

```tsx
export function fromYoopta(stored: unknown): EditorValue;
```

Source: `native/packages/native-editor-formats/src/yoopta.ts`

```tsx
export function toYoopta(value: EditorValue): Json;
```

## Source files

- `native/packages/native-editor-formats/src/colors.ts`
- `native/packages/native-editor-formats/src/document.ts`
- `native/packages/native-editor-formats/src/index.ts`
- `native/packages/native-editor-formats/src/lexical.ts`
- `native/packages/native-editor-formats/src/native.ts`
- `native/packages/native-editor-formats/src/shared.ts`
- `native/packages/native-editor-formats/src/yoopta.ts`
- `native/packages/native-editor-formats/package.json`
