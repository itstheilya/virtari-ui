# @virtari-packages/native-table API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Table` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableBody` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableCaption` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableCell` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableFooter` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableHead` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableHeader` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableRow` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableAlign` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableBodyProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableCaptionProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableCellProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableFooterProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableHeadProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableHeaderCase` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableHeaderProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableLayout` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableRowProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableRowStyle` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableSortDirection` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableSticky` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableVariant` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableColor` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableDensity` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableSize` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `PinnedCell` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `Sideways` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `PinnedCellProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `SidewaysProps` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `SortMark` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `SELECTED_STRIPE` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `tableAccent` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `tableColors` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `tableMetrics` (export) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.
- `TableMetrics` (type) from `@virtari-packages/native-table`; source: `native/packages/native-table/src/index.ts`.

## Source type declarations

Source: `native/packages/native-table/src/Sideways.tsx`

```tsx
export interface SidewaysProps {
  /** Opaque color behind pinned cells while other columns pass under them. */
  cover: string;
  /** Width of the visible part. */
  onViewport?: (width: number) => void;
  /** Reports whether there is anything to scroll to. */
  onOverflow?: (overflows: boolean) => void;
  scrollEnabled?: boolean;
  /** Names the scrolling area for a keyboard user on the web. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-table/src/Sideways.tsx`

```tsx
export function Sideways({ cover, onViewport, onOverflow, scrollEnabled = true, label, style, contentStyle, children }: SidewaysProps);
```

Source: `native/packages/native-table/src/Sideways.tsx`

```tsx
export interface PinnedCellProps extends Omit<ViewProps, "ref"> {
  edge: "start" | "end";
  /** How far the cell scrolls with the others before it sticks: the width of the loose columns between it and its edge. */
  shift?: number;
  /** The last cell of the pinned group, which draws the line the others pass under. */
  outer?: boolean;
  /** See-through row colors, repeated over the cover so the row looks unbroken. */
  tints?: readonly (string | null | undefined | false)[];
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-table/src/Sideways.tsx`

```tsx
export function PinnedCell({ edge, shift = 0, outer = true, tints, style, children, ref, ...props }: PinnedCellProps);
```

Source: `native/packages/native-table/src/SortMark.tsx`

```tsx
export function SortMark({ direction, color, size }: { direction: "ascending" | "descending" | "none"; color: string; size: number });
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export type TableSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export type TableDensity = "compact" | "normal" | "comfortable";
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export type TableColor = Intent | "neutral";
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export interface TableMetrics { minHeight: number; paddingHorizontal: number; paddingVertical: number; text: TextSize; head: number; icon: number }
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export function tableMetrics(theme: Theme, size: TableSize, density: TableDensity): TableMetrics;
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export function tableColors({ color, palette }: Theme);
```

Source: `native/packages/native-table/src/Table.tokens.ts`

```tsx
export function tableAccent({ color, palette }: Theme, name: TableColor);
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableVariant = "surface" | "plain" | "bordered" | "ghost";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableRowStyle = "divided" | "striped" | "none";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableLayout = "auto" | "fixed";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableHeaderCase = "uppercase" | "sentence";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableAlign = "start" | "center" | "end";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableSticky = "start" | "end";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export type TableSortDirection = "ascending" | "descending" | "none";
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableProps extends Omit<ViewProps, "ref" | "role"> {
  /** Frame. `surface` follows the app's surface style, `bordered` adds lines between columns, `plain` and `ghost` have no frame. */
  variant?: TableVariant;
  rows?: TableRowStyle;
  size?: TableSize;
  density?: TableDensity;
  /** Accent for selected rows and the sort arrow. */
  color?: TableColor;
  /** `auto` measures the content. `fixed` gives columns without a `width` an equal share. */
  layout?: TableLayout;
  headerCase?: TableHeaderCase;
  /** Keeps the header in view while the body scrolls. Give the table a height or `maxHeight` in `style`. */
  stickyHeader?: boolean;
  /** Dims the table, blocks touches and says `loadingLabel`. */
  loading?: boolean;
  loadingLabel?: string;
  /** Name of the table. The caption's words are used when it is left out. */
  accessibilityLabel?: string;
  /** `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export function Table({
  variant = "surface", rows = "divided", size = "md", density = "normal", color = "primary", layout = "auto", headerCase = "uppercase",
  stickyHeader = false, loading = false, loadingLabel = "Loading", accessibilityLabel, style, children, ref, ...props
}: TableProps);
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableHeaderProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableBodyProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableFooterProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableRowProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild"> {
  /** Tint and a stripe at the start edge. */
  selected?: boolean;
  /** Spoken before the first cell of a selected row, in the app's language. */
  selectedLabel?: string;
  /** Makes the whole row one button for touch and screen readers. Leave it out when cells hold their own controls. */
  onPress?: PressableProps["onPress"];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export function TableRow({ selected = false, selectedLabel = "Selected", onPress, onLongPress, style, children, accessibilityState, ref, ...props }: TableRowProps);
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableHeadProps extends CellBase {
  /** Exact column width in points. */
  width?: number;
  /** Turns the label into a button with a sort arrow. Sort the rows yourself in `onSort`. */
  sortable?: boolean;
  sortDirection?: TableSortDirection;
  onSort?: () => void;
  sortIndicator?: ReactNode;
  /** Spoken state of the sort button, in the app's language. */
  sortLabels?: Record<TableSortDirection, string>;
}
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export function TableHead({
  align: ownAlign, numeric, wrap = false, sticky: ownSticky, colSpan, width, sortable = false, sortDirection = "none", onSort, sortIndicator, sortLabels = SORT_LABELS,
  style, children, onLayout: theirLayout, ...props
}: TableHeadProps);
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableCellProps extends CellBase {}
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export function TableCell({ align: ownAlign, numeric = false, wrap = false, sticky, colSpan, style, children, onLayout: theirLayout, ...props }: TableCellProps);
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export interface TableCaptionProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-table/src/Table.tsx`

```tsx
export function TableCaption({ style, children, ref, ...props }: TableCaptionProps);
```

## Source files

- `native/packages/native-table/src/index.ts`
- `native/packages/native-table/src/Sideways.tsx`
- `native/packages/native-table/src/SortMark.tsx`
- `native/packages/native-table/src/Table.tokens.ts`
- `native/packages/native-table/src/Table.tsx`
- `native/packages/native-table/package.json`
