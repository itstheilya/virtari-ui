# @virtari-packages/native-header API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Header` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSlot` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `useHeaderScroll` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderScroll` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderRow` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderTop` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderMain` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderBottom` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSection` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderStart` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderCenter` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderEnd` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderTitle` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderLargeTitle` (export) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderRowProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSlotRowProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderStickyMode` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSectionProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSideSectionProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderSide` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderTitleProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderLargeTitleProps` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderBackground` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderGap` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderGutter` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderHeight` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.
- `HeaderWidth` (type) from `@virtari-packages/native-header`; source: `native/packages/native-header/src/index.ts`.

## Source type declarations

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export type HeaderBackground = "none" | "subtle" | "muted" | "emphasis";
```

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export type HeaderGutter = "none" | "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export type HeaderWidth = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";
```

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export type HeaderGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export type HeaderHeight = "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-header/src/Header.tokens.ts`

```tsx
export function headerFill({ color }: Theme, background: HeaderBackground): { fill?: string; ink?: string };
```

Source: `native/packages/native-header/src/Header.tsx`

```tsx
export type HeaderSlot = "top" | "main" | "title" | "bottom";
```

Source: `native/packages/native-header/src/Header.tsx`

```tsx
export function useHeader(part: string): HeaderContextValue;
```

Source: `native/packages/native-header/src/Header.tsx`

```tsx
export interface HeaderProps extends Omit<ViewProps, "ref" | "role"> {
  /** From `useHeaderScroll()`. The header then floats over the scroller, and its rows can react to it. */
  scroll?: HeaderScroll;
  /** Stay clear of the status bar, and of a notch or camera at the sides when the device is held sideways. Default true. */
  safeArea?: boolean;
  /** Space above, for a banner over the header. */
  topOffset?: number;
  /** `true` paints nothing. `"at-top"` paints the surface once the page moves under it, for a header over a picture. */
  transparent?: boolean | "at-top";
  /** Line along the bottom. With `scroll` it appears once something is under the header. Default true. */
  bordered?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-header/src/Header.tsx`

```tsx
export function Header({ scroll, safeArea = true, topOffset = 0, transparent = false, bordered = true, style, children, ref, ...props }: HeaderProps);
```

Source: `native/packages/native-header/src/Header.tsx`

```tsx
export function useRowHeight(slot: HeaderSlot, scrolls: boolean, part: string);
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export type HeaderStickyMode = "none" | "always" | "smart" | "collapse";
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export interface HeaderRowProps extends Omit<ViewProps, "ref"> {
  slot: Exclude<HeaderSlot, "title">;
  /** Default `none`, as on the web. */
  sticky?: HeaderStickyMode;
  /** Keeps the middle section in the centre of the row, however wide the ends are. */
  center?: boolean;
  /** Paints over the header's surface. */
  background?: HeaderBackground;
  /** Default `sm`, 16 points. */
  gutter?: HeaderGutter;
  /** Widest the content gets. Default `xl`. */
  width?: HeaderWidth;
  gap?: HeaderGap;
  /** Default `md`, 56 points, and `sm`, 48 points, in a window under 480 points high. */
  height?: HeaderHeight;
  /** Exact least height. Wins over `height`. */
  minHeight?: number;
  /** `false` lets the content run the full width. */
  contained?: boolean;
  /** Scroll distance at which `collapse` folds. Defaults to the row's own height. */
  collapseAt?: number;
  /** Points of scroll in one direction before `smart` reacts. Default 4. */
  smartThreshold?: number;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export function HeaderRow({
  slot, sticky = "none", center = false, background = "none", gutter = "sm", width = "xl", gap = "sm", height, minHeight, contained = true,
  collapseAt, smartThreshold = 4, style, children, ref, ...props
}: HeaderRowProps);
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export type HeaderSlotRowProps = Omit<HeaderRowProps, "slot">;
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export type HeaderSide = "start" | "center" | "end";
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export interface HeaderSectionProps extends Omit<ViewProps, "ref"> {
  side: HeaderSide;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export function HeaderSection({ side, style, children, ref, ...props }: HeaderSectionProps);
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export type HeaderSideSectionProps = Omit<HeaderSectionProps, "side">;
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export interface HeaderTitleProps extends BaseTextProps {
  /** Heading level, for browsers. Default 1. */
  level?: HeadingLevel;
}
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export function HeaderTitle({ level = 1, style, children, ...props }: HeaderTitleProps);
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export interface HeaderLargeTitleProps extends HeadingProps {
  gutter?: HeaderGutter;
  width?: HeaderWidth;
}
```

Source: `native/packages/native-header/src/HeaderRow.tsx`

```tsx
export function HeaderLargeTitle({ gutter = "sm", width = "xl", style, ...props }: HeaderLargeTitleProps);
```

Source: `native/packages/native-header/src/useHeaderScroll.ts`

```tsx
export interface HeaderScroll {
  /** How far the page is scrolled. */
  y: SharedValue<number>;
  /** For an animated scroller: `Animated.ScrollView` or `Animated.FlatList`. */
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  /** Height of the whole header at rest, status bar included. Pad the content by it. */
  height: number;
  /** All of the above, to spread on the scroller. It sets `contentContainerStyle`, so merge that yourself if you have one. */
  scrollProps: {
    onScroll: ReturnType<typeof useAnimatedScrollHandler>;
    scrollEventThrottle: number;
    scrollIndicatorInsets: { top: number };
    contentContainerStyle: { paddingTop: number };
  };
  /** @internal */
  setHeight: (height: number) => void;
}
```

Source: `native/packages/native-header/src/useHeaderScroll.ts`

```tsx
export function useHeaderScroll(): HeaderScroll;
```

## Source files

- `native/packages/native-header/src/Header.tokens.ts`
- `native/packages/native-header/src/Header.tsx`
- `native/packages/native-header/src/HeaderRow.tsx`
- `native/packages/native-header/src/index.ts`
- `native/packages/native-header/src/useHeaderScroll.ts`
- `native/packages/native-header/package.json`
