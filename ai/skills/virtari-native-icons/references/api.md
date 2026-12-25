# @virtari-packages/native-icons API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Icon` (export) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconContext` (export) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconProvider` (export) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `useIconDefaults` (export) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconColor` (type) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconComponent` (type) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconDefaults` (type) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconProps` (type) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.
- `IconSize` (type) from `@virtari-packages/native-icons`; source: `native/packages/native-icons/src/index.ts`.

## Source type declarations

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export type IconSize = "xs" | "sm" | "md" | "lg" | "xl" | number;
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export type IconColor = "current" | "default" | "muted" | "subtle" | "disabled" | Intent;
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export type IconComponent = ComponentType<{ size?: number | string; color?: string; stroke?: number | string; strokeWidth?: number | string }>;
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export interface IconDefaults {
  size?: IconSize;
  color?: IconColor;
  stroke?: number;
}
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export function IconProvider({ children, size, color, stroke }: IconDefaults & { children?: ReactNode });
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export interface IconProps {
  icon: IconComponent;
  /** Only for an icon that stands alone. A control, such as a button, a tab or a chip, sizes its own icons and ignores this. */
  size?: IconSize;
  /** Inside a control it follows the label. */
  color?: IconColor;
  stroke?: number;
  /** Says what the icon means. Without it the icon is hidden from screen readers. */
  label?: string;
  /** Mirrors in right-to-left. For arrows and chevrons that point along the reading direction. */
  directional?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
```

Source: `native/packages/native-icons/src/Icon.tsx`

```tsx
export function Icon({ icon: Glyph, size, color, stroke, label, directional = false, style, testID }: IconProps);
```

## Source files

- `native/packages/native-icons/src/Icon.tsx`
- `native/packages/native-icons/src/index.ts`
- `native/packages/native-icons/package.json`
