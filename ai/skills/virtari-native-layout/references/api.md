# @virtari-packages/native-layout API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Section` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionAlign` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionBackground` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionGutter` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionPadding` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SectionWidth` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Main` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `MainProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Row` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowAlign` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowCols` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowJustify` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowMode` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `RowProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Col` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ColAlign` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ColJustify` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ColProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ColSpan` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Container` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ContainerGutter` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ContainerProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ContainerWidth` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Stack` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `StackGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `StackProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Cluster` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ClusterAlign` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ClusterGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ClusterJustify` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `ClusterProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Grid` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `GridGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `GridProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Sidebar` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SidebarGap` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SidebarProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `SidebarSide` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `Center` (export) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `CenterGutter` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `CenterMaxWidth` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.
- `CenterProps` (type) from `@virtari-packages/native-layout`; source: `native/packages/native-layout/src/index.ts`.

## Source type declarations

Source: `native/packages/native-layout/src/Center.tsx`

```tsx
export type CenterMaxWidth = keyof typeof CENTER_CHARACTERS;
```

Source: `native/packages/native-layout/src/Center.tsx`

```tsx
export type CenterGutter = keyof typeof CENTER_GUTTER;
```

Source: `native/packages/native-layout/src/Center.tsx`

```tsx
export interface CenterProps extends Omit<ViewProps, "ref"> {
  /** Reading width: about 40, 60, 80 or 100 characters. */
  maxWidth?: CenterMaxWidth;
  gutter?: CenterGutter;
  /** Also centers each child on its own width. */
  intrinsic?: boolean;
  /** Any widest size. Wins over `maxWidth`. */
  maxInlineSize?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Center.tsx`

```tsx
export function Center({ maxWidth = "md", gutter = "md", intrinsic = false, maxInlineSize, style, children, ...props }: CenterProps);
```

Source: `native/packages/native-layout/src/children.tsx`

```tsx
export function listChildren(children: ReactNode): ReactElement[];
```

Source: `native/packages/native-layout/src/children.tsx`

```tsx
export function withText(children: ReactNode): ReactNode;
```

Source: `native/packages/native-layout/src/children.tsx`

```tsx
export function fillCell(child: ReactElement): ReactElement;
```

Source: `native/packages/native-layout/src/Cluster.tsx`

```tsx
export type ClusterGap = LayoutGap;
```

Source: `native/packages/native-layout/src/Cluster.tsx`

```tsx
export type ClusterAlign = keyof typeof ALIGN;
```

Source: `native/packages/native-layout/src/Cluster.tsx`

```tsx
export type ClusterJustify = keyof typeof JUSTIFY;
```

Source: `native/packages/native-layout/src/Cluster.tsx`

```tsx
export interface ClusterProps extends Omit<ViewProps, "ref"> {
  gap?: ClusterGap;
  align?: ClusterAlign;
  justify?: ClusterJustify;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Cluster.tsx`

```tsx
export function Cluster({ gap = "md", align = "center", justify = "start", style, children, ...props }: ClusterProps);
```

Source: `native/packages/native-layout/src/Col.tsx`

```tsx
export type ColSpan = number | "full" | "auto";
```

Source: `native/packages/native-layout/src/Col.tsx`

```tsx
export type ColAlign = "start" | "center" | "end" | "stretch";
```

Source: `native/packages/native-layout/src/Col.tsx`

```tsx
export type ColJustify = "start" | "center" | "end" | "stretch";
```

Source: `native/packages/native-layout/src/Col.tsx`

```tsx
export interface ColProps extends Omit<ViewProps, "ref"> {
  /** Columns it takes on a phone. Default is one. */
  span?: ColSpan;
  /** From a window width of 640, or a row width of 640 when the `Row` has `container`. */
  spanSm?: ColSpan;
  /** From 768. */
  spanMd?: ColSpan;
  /** From 1024. */
  spanLg?: ColSpan;
  /** From 1280. */
  spanXl?: ColSpan;
  /** First column, counted from 1, at every width. */
  start?: number;
  /** Lower numbers are drawn first. Screen readers follow the drawn order. */
  order?: number;
  align?: ColAlign;
  justify?: ColJustify;
  /** Flex rows only. */
  grow?: number;
  /** Flex rows only. Default 1. */
  shrink?: number;
  /** Flex rows only: a number of points or a percentage. */
  basis?: ViewStyle["flexBasis"];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Col.tsx`

```tsx
export function Col({
  span: _span, spanSm: _sm, spanMd: _md, spanLg: _lg, spanXl: _xl, start: _start, order: _order,
  align, justify, grow, shrink = 1, basis, style, children, ...props
}: ColProps);
```

Source: `native/packages/native-layout/src/Container.tsx`

```tsx
export type ContainerWidth = LayoutWidth;
```

Source: `native/packages/native-layout/src/Container.tsx`

```tsx
export type ContainerGutter = keyof typeof GUTTER;
```

Source: `native/packages/native-layout/src/Container.tsx`

```tsx
export interface ContainerProps extends Omit<ViewProps, "ref"> {
  width?: ContainerWidth;
  /** Any widest size. Wins over `width`. */
  maxInlineSize?: DimensionValue;
  gutter?: ContainerGutter;
  /** Centers it in its parent. Default true. */
  center?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Container.tsx`

```tsx
export function Container({ width = "xl", maxInlineSize, gutter = "md", center = true, style, children, ...props }: ContainerProps);
```

Source: `native/packages/native-layout/src/Grid.tsx`

```tsx
export type GridGap = LayoutGap;
```

Source: `native/packages/native-layout/src/Grid.tsx`

```tsx
export interface GridProps extends Omit<ViewProps, "ref"> {
  gap?: GridGap;
  /** Narrowest a column may get, in points. As many equal columns as fit are drawn. */
  minItemWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Grid.tsx`

```tsx
export function Grid({ gap = "md", minItemWidth, children, ...props }: GridProps);
```

Source: `native/packages/native-layout/src/Layout.tokens.ts`

```tsx
export type LayoutGap = "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-layout/src/Layout.tokens.ts`

```tsx
export type LayoutWidth = keyof typeof WIDTH | "prose" | "full";
```

Source: `native/packages/native-layout/src/Layout.tokens.ts`

```tsx
export function contentWidth(theme: Theme, width: LayoutWidth): number | undefined;
```

Source: `native/packages/native-layout/src/Main.tsx`

```tsx
export type MainProps = SectionProps;
```

Source: `native/packages/native-layout/src/Main.tsx`

```tsx
export function Main({ nativeID = "main", role = "main", padding = "none", gutter = "none", ...props }: MainProps);
```

Source: `native/packages/native-layout/src/placement.ts`

```tsx
export interface Item { span: number; start?: number }
```

Source: `native/packages/native-layout/src/placement.ts`

```tsx
export interface Place { span: number; before: number; after: number }
```

Source: `native/packages/native-layout/src/placement.ts`

```tsx
export function placeItems(items: readonly Item[], cols: number): Place[];
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export type RowMode = "grid" | "flex";
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export type RowCols = 1 | 2 | 3 | 4 | 6 | 8 | 12;
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export type RowGap = keyof typeof ROW_GAP;
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export type RowAlign = keyof typeof ALIGN;
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export type RowJustify = keyof typeof JUSTIFY;
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export interface RowProps extends Omit<ViewProps, "ref"> {
  /** `grid` has equal columns. `flex` lets content set the widths. */
  mode?: RowMode;
  /** Columns of the grid. Default 12. */
  cols?: RowCols;
  gap?: RowGap;
  /** Space between columns. Wins over `gap`. */
  colGap?: RowGap;
  /** Space between lines. Wins over `gap`. */
  rowGap?: RowGap;
  align?: RowAlign;
  justify?: RowJustify;
  /** Flex rows only. */
  wrap?: boolean;
  /** Flex rows only: draws the children in the opposite order. */
  reverse?: boolean;
  /** As many equal columns as fit, each at least `minColWidth` wide. */
  autoFit?: boolean;
  /** Narrowest column of `autoFit`, in points. */
  minColWidth?: number;
  /** Spans follow the row's own width instead of the window's, for a row in a side column or a split pane. */
  container?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Row.tsx`

```tsx
export function Row({
  mode = "grid", cols = 12, gap = "md", colGap = gap, rowGap = gap, align, justify, wrap = false, reverse = false,
  autoFit = false, minColWidth, container = false, style, children, ...props
}: RowProps);
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionPadding = keyof typeof SECTION_PADDING;
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionGutter = keyof typeof GUTTER;
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionWidth = LayoutWidth;
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionBackground = "none" | "subtle" | "muted" | "emphasis";
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionAlign = "start" | "center" | "end";
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export type SectionGap = keyof typeof SECTION_GAP;
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export interface SectionProps extends Omit<ViewProps, "ref"> {
  /** Space above and below. */
  padding?: SectionPadding;
  /** Space at the sides. */
  gutter?: SectionGutter;
  /** Widest the content gets while `contained`. */
  width?: SectionWidth;
  /** Any widest size, such as `720` or `"80%"`. Wins over `width`. */
  maxInlineSize?: DimensionValue;
  /** Set to false for content that runs edge to edge. */
  contained?: boolean;
  /** `emphasis` flips everything inside to the opposite color scheme. */
  background?: SectionBackground;
  /** Where the content sits when the band is wider than it. */
  align?: SectionAlign;
  /** Space between direct children. */
  gap?: SectionGap;
  /** At least as tall as the window. */
  fullHeight?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Section.tsx`

```tsx
export function Section({
  padding = "lg", gutter = "md", width = "xl", maxInlineSize, contained = true, background = "none", align = "center", gap = "lg",
  fullHeight = false, style, children, ...props
}: SectionProps);
```

Source: `native/packages/native-layout/src/Sidebar.tsx`

```tsx
export type SidebarSide = "start" | "end";
```

Source: `native/packages/native-layout/src/Sidebar.tsx`

```tsx
export type SidebarGap = LayoutGap;
```

Source: `native/packages/native-layout/src/Sidebar.tsx`

```tsx
export interface SidebarProps extends Omit<ViewProps, "ref"> {
  /** Which side the first child sits on. */
  side?: SidebarSide;
  sideWidth?: DimensionValue;
  /** When the content would get narrower than this, the two stack. */
  contentMin?: DimensionValue;
  gap?: SidebarGap;
  /** The side first, then the content. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Sidebar.tsx`

```tsx
export function Sidebar({ side = "start", sideWidth, contentMin = "60%", gap = "md", style, children, ...props }: SidebarProps);
```

Source: `native/packages/native-layout/src/Stack.tsx`

```tsx
export type StackGap = LayoutGap;
```

Source: `native/packages/native-layout/src/Stack.tsx`

```tsx
export interface StackProps extends Omit<ViewProps, "ref"> {
  gap?: StackGap;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-layout/src/Stack.tsx`

```tsx
export function Stack({ gap = "md", style, children, ...props }: StackProps);
```

Source: `native/packages/native-layout/src/Tracks.tsx`

```tsx
export interface Cell extends Item { node: ReactElement; align?: ViewStyle["alignSelf"] }
```

Source: `native/packages/native-layout/src/Tracks.tsx`

```tsx
export function useWidthGuess(): number;
```

Source: `native/packages/native-layout/src/Tracks.tsx`

```tsx
export function WidthGuess({ max, inset, children }: { max?: DimensionValue; inset: number; children: ReactNode });
```

Source: `native/packages/native-layout/src/Tracks.tsx`

```tsx
export function Tracks({ cells: given, cols, colGap, rowGap, align, justify, style, ...props }: TracksProps);
```

## Source files

- `native/packages/native-layout/src/Center.tsx`
- `native/packages/native-layout/src/children.tsx`
- `native/packages/native-layout/src/Cluster.tsx`
- `native/packages/native-layout/src/Col.tsx`
- `native/packages/native-layout/src/Container.tsx`
- `native/packages/native-layout/src/Grid.tsx`
- `native/packages/native-layout/src/index.ts`
- `native/packages/native-layout/src/Layout.tokens.ts`
- `native/packages/native-layout/src/Main.tsx`
- `native/packages/native-layout/src/placement.ts`
- `native/packages/native-layout/src/Row.tsx`
- `native/packages/native-layout/src/Section.tsx`
- `native/packages/native-layout/src/Sidebar.tsx`
- `native/packages/native-layout/src/Stack.tsx`
- `native/packages/native-layout/src/Tracks.tsx`
- `native/packages/native-layout/package.json`
