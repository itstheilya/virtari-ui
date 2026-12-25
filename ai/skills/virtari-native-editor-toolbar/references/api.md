# @virtari-packages/native-editor-toolbar API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ToolbarAction` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/types.ts`.
- `ToolbarMenu` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/types.ts`.
- `ToolbarItem` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/types.ts`.
- `ToolbarGroup` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/types.ts`.
- `ToolbarSuggestion` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/types.ts`.
- `EditorToolbar` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `useToolbarInset` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `EditorToolbarProps` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarLinkEntry` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `normalizeHref` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarLinkEntryProps` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarColorPanel` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarColorPanelProps` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarSwatch` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarChoicePanel` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarChoicePanelProps` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarChoice` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `EDITOR_TOOLBAR_LABELS` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `TOOLBAR_LINK_LABELS` (export) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `EditorToolbarLabels` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.
- `ToolbarLinkLabels` (type) from `@virtari-packages/native-editor-toolbar`; source: `native/packages/native-editor-toolbar/src/index.ts`.

## Source type declarations

Source: `native/packages/native-editor-toolbar/src/EditorToolbar.tokens.ts`

```tsx
export function readableInk(theme: Theme, color: string): string | null;
```

Source: `native/packages/native-editor-toolbar/src/EditorToolbar.tsx`

```tsx
export function useToolbarInset(): number;
```

Source: `native/packages/native-editor-toolbar/src/EditorToolbar.tsx`

```tsx
export interface EditorToolbarProps {
  open: boolean;
  groups: ToolbarGroup[];
  /** `keyboard` floats on the docked keyboard, or on the bottom safe area without one. `top` is drawn in place, above the document. Default `keyboard`. */
  placement?: "keyboard" | "top";
  /** Replaces the tools with one row, such as `ToolbarLinkEntry`. */
  entry?: ReactNode;
  /** Rows offered while typing `/` or `@`. Null or undefined shows no list; an empty array shows `suggestionsEmpty`. */
  suggestions?: ToolbarSuggestion[] | null;
  onSuggestion?: (key: string) => void;
  /** Spoken name of the list. */
  suggestionsLabel?: string;
  /** Shown when `suggestions` is empty. Without it an empty list is hidden. */
  suggestionsEmpty?: string;
  /** Adds the hide-keyboard button, on the `keyboard` placement. */
  onHide?: () => void;
  /** How many points of the bottom the bar and the keyboard cover. 0 for `top` and when closed. */
  onInsetChange?: (points: number) => void;
  labels?: Partial<EditorToolbarLabels>;
  testID?: string;
}
```

Source: `native/packages/native-editor-toolbar/src/EditorToolbar.tsx`

```tsx
export function EditorToolbar({
  open, groups, placement = "keyboard", entry, suggestions, onSuggestion, suggestionsLabel, suggestionsEmpty, onHide, onInsetChange, labels: ownLabels, testID,
}: EditorToolbarProps);
```

Source: `native/packages/native-editor-toolbar/src/labels.ts`

```tsx
export interface EditorToolbarLabels {
  /** Name of the bar. */
  toolbar: string;
  hideKeyboard: string;
  /** Closes the open panel. */
  close: string;
  /** The button at the end of a row that holds more tools than fit. It scrolls on. */
  more: string;
  /** The same at the start, once the row has been scrolled. */
  back: string;
  /** Name of the list that opens while typing `/` or `@`, unless `suggestionsLabel` is set. */
  suggestions: string;
  /** Spoken when the list changes. `{count}` is replaced with the number of rows. */
  suggestionsCount: string;
}
```

Source: `native/packages/native-editor-toolbar/src/labels.ts`

```tsx
export interface ToolbarLinkLabels {
  address: string;
  /** Name of the second field, shown when `text` is given. */
  text: string;
  apply: string;
  remove: string;
  cancel: string;
  /** Said and shown when the address cannot be used. */
  invalid: string;
}
```

Source: `native/packages/native-editor-toolbar/src/ToolbarChoicePanel.tsx`

```tsx
export interface ToolbarChoice { key: string; label: string; description?: string; icon?: IconComponent; selected?: boolean; disabled?: boolean }
```

Source: `native/packages/native-editor-toolbar/src/ToolbarChoicePanel.tsx`

```tsx
export interface ToolbarChoicePanelProps {
  /** Spoken name of the group. */
  label: string;
  options: ToolbarChoice[];
  onSelect: (key: string) => void;
  /** `grid` for block types, `list` for rows with a description, `row` for a few icons such as alignment. Default `grid`. */
  layout?: "grid" | "list" | "row";
}
```

Source: `native/packages/native-editor-toolbar/src/ToolbarChoicePanel.tsx`

```tsx
export function ToolbarChoicePanel({ label, options, onSelect, layout = "grid" }: ToolbarChoicePanelProps);
```

Source: `native/packages/native-editor-toolbar/src/ToolbarColorPanel.tsx`

```tsx
export interface ToolbarSwatch { key: string; label: string; value: string }
```

Source: `native/packages/native-editor-toolbar/src/ToolbarColorPanel.tsx`

```tsx
export interface ToolbarColorPanelProps {
  swatches: ToolbarSwatch[];
  /** The color in use. Without it the first choice, no color, is the selected one. */
  value?: string;
  /** Null removes the color. */
  onSelect: (value: string | null) => void;
  /** Spoken name of the group, such as "Text color". */
  label: string;
  /** Name of the first choice, which removes the color. Default "No color". */
  clearLabel?: string;
}
```

Source: `native/packages/native-editor-toolbar/src/ToolbarColorPanel.tsx`

```tsx
export function ToolbarColorPanel({ swatches, value, onSelect, label, clearLabel = "No color" }: ToolbarColorPanelProps);
```

Source: `native/packages/native-editor-toolbar/src/ToolbarLinkEntry.tsx`

```tsx
export interface ToolbarLinkEntryProps {
  href: string;
  /** The words the link covers. Give it to let people edit them in a second field. */
  text?: string;
  /** The selection already is a link: offers Remove. */
  existing: boolean;
  onApply: (href: string, text?: string) => void;
  onRemove: () => void;
  onCancel: () => void;
  labels?: Partial<ToolbarLinkLabels>;
}
```

Source: `native/packages/native-editor-toolbar/src/ToolbarLinkEntry.tsx`

```tsx
export function normalizeHref(value: string): string | null;
```

Source: `native/packages/native-editor-toolbar/src/ToolbarLinkEntry.tsx`

```tsx
export function ToolbarLinkEntry({ href: initialHref, text: initialText, existing, onApply, onRemove, onCancel, labels: ownLabels }: ToolbarLinkEntryProps);
```

Source: `native/packages/native-editor-toolbar/src/types.ts`

```tsx
export interface ToolbarAction extends ToolbarItemBase {
  type: "action";
  selected?: boolean;
  onPress: () => void;
}
```

Source: `native/packages/native-editor-toolbar/src/types.ts`

```tsx
export interface ToolbarMenu extends ToolbarItemBase {
  type: "menu";
  /** Shown as on, for example when the text has a color. */
  selected?: boolean;
  /** Drawn under the icon, for the current text or highlight color. */
  swatch?: string;
  panel: (close: () => void) => ReactNode;
}
```

Source: `native/packages/native-editor-toolbar/src/types.ts`

```tsx
export type ToolbarItem = ToolbarAction | ToolbarMenu;
```

Source: `native/packages/native-editor-toolbar/src/types.ts`

```tsx
export interface ToolbarGroup {
  key: string;
  /** Spoken name of the group, such as "Text style". */
  label?: string;
  items: ToolbarItem[];
}
```

Source: `native/packages/native-editor-toolbar/src/types.ts`

```tsx
export interface ToolbarSuggestion {
  key: string;
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
}
```

## Source files

- `native/packages/native-editor-toolbar/src/EditorToolbar.tokens.ts`
- `native/packages/native-editor-toolbar/src/EditorToolbar.tsx`
- `native/packages/native-editor-toolbar/src/index.ts`
- `native/packages/native-editor-toolbar/src/labels.ts`
- `native/packages/native-editor-toolbar/src/ToolbarChoicePanel.tsx`
- `native/packages/native-editor-toolbar/src/ToolbarColorPanel.tsx`
- `native/packages/native-editor-toolbar/src/ToolbarLinkEntry.tsx`
- `native/packages/native-editor-toolbar/src/types.ts`
- `native/packages/native-editor-toolbar/package.json`
