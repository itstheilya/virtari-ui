# @virtari-packages/native-badge API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Badge` (export) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.
- `BadgeProps` (type) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.
- `BadgeColor` (type) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.
- `BadgeShape` (type) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.
- `BadgeSize` (type) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.
- `BadgeVariant` (type) from `@virtari-packages/native-badge`; source: `native/packages/native-badge/src/index.ts`.

## Source type declarations

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export type BadgeColor = Intent | "neutral";
```

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export type BadgeVariant = "soft" | "solid" | "outline" | "subtle" | "soft-outline";
```

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export type BadgeSize = "xs" | "sm" | "md" | "lg";
```

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export type BadgeShape = "pill" | "square";
```

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export interface BadgePaint { background: string; border: string; ink: string; dot: string }
```

Source: `native/packages/native-badge/src/Badge.tokens.ts`

```tsx
export function badgePaint({ color, palette }: Theme, name: BadgeColor, variant: BadgeVariant, pressed: boolean): BadgePaint;
```

Source: `native/packages/native-badge/src/Badge.tsx`

```tsx
export interface BadgeProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** What it means. */
  color?: BadgeColor;
  /** How loud it is. */
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** `square` takes the theme's small item radius. */
  shape?: BadgeShape;
  /** A colored dot before the label, in place of `leftSection`. */
  dot?: boolean;
  /** The dot alone. Give it `accessibilityLabel`, or it is hidden as decoration. */
  dotOnly?: boolean;
  leftSection?: ReactNode;
  /** Not shown while `onRemove` is set. */
  rightSection?: ReactNode;
  /** Adds a remove button. */
  onRemove?: () => void;
  /** Name of the remove button, in the app's language. Default "Remove" and the label. */
  removeLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-badge/src/Badge.tsx`

```tsx
export function Badge({
  color = "primary", variant = "soft", size = "md", shape = "pill", dot = false, dotOnly = false,
  leftSection, rightSection, onRemove, removeLabel, onPress, onLongPress, disabled, style, children, ref, ...props
}: BadgeProps);
```

Source: `native/packages/native-badge/src/BadgeCount.tsx`

```tsx
export function BadgeCount({ text }: { text: string });
```

## Source files

- `native/packages/native-badge/src/Badge.tokens.ts`
- `native/packages/native-badge/src/Badge.tsx`
- `native/packages/native-badge/src/BadgeCount.tsx`
- `native/packages/native-badge/src/index.ts`
- `native/packages/native-badge/package.json`
