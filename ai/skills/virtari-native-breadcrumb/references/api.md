# @virtari-packages/native-breadcrumb API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Breadcrumb` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbList` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbItem` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbLink` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbPage` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbSeparator` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbEllipsis` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbHome` (export) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbListProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbItemProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbLinkProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbPageProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbSeparatorProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbEllipsisProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbHomeProps` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbItemData` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbSeparatorPreset` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbSize` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.
- `BreadcrumbVariant` (type) from `@virtari-packages/native-breadcrumb`; source: `native/packages/native-breadcrumb/src/index.ts`.

## Source type declarations

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tokens.ts`

```tsx
export type BreadcrumbVariant = "default" | "underline" | "ghost" | "soft" | "solid";
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tokens.ts`

```tsx
export type BreadcrumbSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tokens.ts`

```tsx
export function crumbPaint({ color }: Theme, variant: BreadcrumbVariant, kind: "link" | "page" | "text", pressed: boolean);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export type BreadcrumbSeparatorPreset = "chevron" | "slash" | "dot" | "arrow";
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbItemData {
  label: ReactNode;
  /** Handed to `onNavigate` on a press. */
  href?: string;
  onPress?: () => void;
  icon?: IconComponent;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: BreadcrumbVariant;
  size?: BreadcrumbSize;
  separator?: BreadcrumbSeparatorPreset;
  /** The trail. The last one is the current page. `children` are ignored with it. */
  items?: BreadcrumbItemData[];
  /** Longer trails fold their middle into a menu. 3 fits most phones. `auto` picks by the trail's own width: 3 under 480 points, 5 under 840, all above. */
  maxItems?: number | "auto";
  itemsBeforeCollapse?: number;
  itemsAfterCollapse?: number;
  /** Receives the `href` of a pressed item. */
  onNavigate?: (href: string) => void;
  /** Said after the last item's name. Default "current page". */
  currentLabel?: string;
  /** Name of the button for the folded items. Default "Show hidden navigation". */
  ellipsisLabel?: string;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function Breadcrumb({
  variant = "default", size = "md", separator = "chevron", items, maxItems, itemsBeforeCollapse = 1, itemsAfterCollapse = 1, onNavigate,
  currentLabel = "current page", ellipsisLabel, accessibilityLabel = "Breadcrumb", onLayout, children, ref, ...props
}: BreadcrumbProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbListProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbList({ style, children, ref, ...props }: BreadcrumbListProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbItemProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbItem({ style, children, ref, ...props }: BreadcrumbItemProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbLinkProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  href?: string;
  children?: ReactNode;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbLink({ href, onPress, style, children, asChild, ...props }: BreadcrumbLinkProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbPageProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbPage({ children, ...props }: BreadcrumbPageProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbSeparatorProps extends Omit<ViewProps, "ref"> {
  preset?: BreadcrumbSeparatorPreset;
  /** Your own mark, in place of the preset. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbSeparator({ preset, children, ref, ...props }: BreadcrumbSeparatorProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbEllipsisProps {
  /** What the menu lists. Without it this is three dots that mean "more", hidden from screen readers. */
  items?: BreadcrumbItemData[];
  /** Name of the button. Default "Show hidden navigation". */
  label?: string;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbEllipsis({ items, label = "Show hidden navigation" }: BreadcrumbEllipsisProps);
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export interface BreadcrumbHomeProps extends Omit<BreadcrumbLinkProps, "asChild"> {
  /** Spoken name. Default "Home". */
  label?: string;
}
```

Source: `native/packages/native-breadcrumb/src/Breadcrumb.tsx`

```tsx
export function BreadcrumbHome({ href = "/", label = "Home", children, ...props }: BreadcrumbHomeProps);
```

## Source files

- `native/packages/native-breadcrumb/src/Breadcrumb.tokens.ts`
- `native/packages/native-breadcrumb/src/Breadcrumb.tsx`
- `native/packages/native-breadcrumb/src/index.ts`
- `native/packages/native-breadcrumb/package.json`
