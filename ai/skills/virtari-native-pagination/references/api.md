# @virtari-packages/native-pagination API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `PaginationDefault` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationInfo` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationNext` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationPageSize` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationPages` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationPrev` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationRoot` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationButtonProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationDefaultProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationInfoProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationPageSizeProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationPagesProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationRootProps` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `computePageRange` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PageRangeItem` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationContext` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `usePaginationContext` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationContextValue` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationLabels` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `PaginationSize` (type) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.
- `Pagination` (export) from `@virtari-packages/native-pagination`; source: `native/packages/native-pagination/src/index.ts`.

## Source type declarations

Source: `native/packages/native-pagination/src/context.ts`

```tsx
export interface PaginationLabels {
  navigation: string;
  previous: string;
  next: string;
  page: (number: number) => string;
  rowsPerPage: string;
  range: (range: { start: number; end: number; total: number }) => ReactNode;
}
```

Source: `native/packages/native-pagination/src/context.ts`

```tsx
export interface PaginationContextValue {
  /** 0-based. */
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  pageSizeOptions: number[];
  siblingCount: number;
  size: PaginationSize;
  canPrev: boolean;
  canNext: boolean;
  labels: PaginationLabels;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}
```

Source: `native/packages/native-pagination/src/context.ts`

```tsx
export function usePaginationContext(): PaginationContextValue;
```

Source: `native/packages/native-pagination/src/Pagination.tokens.ts`

```tsx
export type PaginationSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-pagination/src/Pagination.tokens.ts`

```tsx
export function paginationPaint(theme: Theme, glass = false);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationRootProps extends Omit<ViewProps, "ref" | "role"> {
  /** 0-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /** Page numbers in the middle window. By default 3 on a phone, and 5 or 7 where its own width has room. */
  siblingCount?: number;
  size?: PaginationSize;
  /** The built-in words, in the app's language. */
  labels?: Partial<PaginationLabels>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationRoot({
  page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions = [10, 25, 50, 100], siblingCount: ownSiblings, size = "sm",
  labels: ownLabels, style, onLayout, children, ref, ...props
}: PaginationRootProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationInfoProps extends Omit<ViewProps, "ref" | "role"> {
  renderLabel?: (range: { start: number; end: number; total: number }) => ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationInfo({ renderLabel, ...props }: PaginationInfoProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  /** Replaces the chevron, for a button with words. */
  children?: ReactNode;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationPrev(props: PaginationButtonProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationNext(props: PaginationButtonProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationPageSizeProps {
  options?: number[];
  label?: ReactNode;
  size?: SegmentedControlSize;
  style?: ViewStyle;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationPageSize({ options, label, size, style }: PaginationPageSizeProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationPagesProps {
  siblingCount?: number;
  /** The highlight can be picked up and dropped on another page number. Default true. */
  draggable?: boolean;
  style?: ViewStyle;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationPages({ siblingCount, draggable = true, style }: PaginationPagesProps);
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export interface PaginationDefaultProps extends PaginationRootProps {
  hidePageSize?: boolean;
  hidePageNumbers?: boolean;
  hideInfo?: boolean;
}
```

Source: `native/packages/native-pagination/src/Pagination.tsx`

```tsx
export function PaginationDefault({ hidePageSize = false, hidePageNumbers = false, hideInfo = false, children, ...root }: PaginationDefaultProps);
```

Source: `native/packages/native-pagination/src/use-pagination.ts`

```tsx
export type PageRangeItem = number | "ellipsis-l" | "ellipsis-r";
```

Source: `native/packages/native-pagination/src/use-pagination.ts`

```tsx
export function computePageRange(current: number, total: number, siblingCount: number): PageRangeItem[];
```

## Source files

- `native/packages/native-pagination/src/context.ts`
- `native/packages/native-pagination/src/index.ts`
- `native/packages/native-pagination/src/Pagination.tokens.ts`
- `native/packages/native-pagination/src/Pagination.tsx`
- `native/packages/native-pagination/src/use-pagination.ts`
- `native/packages/native-pagination/package.json`
