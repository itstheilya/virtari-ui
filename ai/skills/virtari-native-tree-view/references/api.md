# @virtari-packages/native-tree-view API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `TreeView` (export) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewGroup` (export) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewItem` (export) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeSelectionMode` (type) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewGroupProps` (type) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewItemProps` (type) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewLabels` (type) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.
- `TreeViewProps` (type) from `@virtari-packages/native-tree-view`; source: `native/packages/native-tree-view/src/index.ts`.

## Source type declarations

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export type TreeSelectionMode = "none" | "single" | "multiple";
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export interface TreeViewLabels {
  /** Said after a name. Default "Level 2". */
  level: (level: number) => string;
  expand: string;
  collapse: string;
}
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export interface TreeViewProps extends Omit<ViewProps, "ref" | "role"> {
  selectionMode?: TreeSelectionMode;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Built-in words, in the app's language. */
  labels?: Partial<TreeViewLabels>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export function TreeView({
  selectionMode = "none", expandedIds, defaultExpandedIds = NONE, onExpandedChange, selectedIds, defaultSelectedIds = NONE, onSelectionChange, labels, children, ref, ...props
}: TreeViewProps);
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export interface TreeViewGroupProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export function TreeViewGroup(props: TreeViewGroupProps);
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export interface TreeViewItemProps extends Omit<ViewProps, "id" | "ref" | "role"> {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** More `TreeViewItem`s. The row then gets an arrow. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tree-view/src/TreeView.tsx`

```tsx
export function TreeViewItem({ id, label, icon, disabled = false, children, accessibilityLabel, style, ref, ...props }: TreeViewItemProps);
```

Source: `native/packages/native-tree-view/src/useTreeKeys.ts`

```tsx
export function useTreeKeys(ref: { current: ViewRef | null });
```

## Source files

- `native/packages/native-tree-view/src/index.ts`
- `native/packages/native-tree-view/src/TreeView.tokens.ts`
- `native/packages/native-tree-view/src/TreeView.tsx`
- `native/packages/native-tree-view/src/useTreeKeys.ts`
- `native/packages/native-tree-view/package.json`
