# @virtari-packages/native-card API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Card` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardContent` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardDescription` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardFooter` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardHeader` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardTitle` (export) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardContentProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardDescriptionProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardFooterProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardHeaderProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardTitleProps` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardSize` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.
- `CardVariant` (type) from `@virtari-packages/native-card`; source: `native/packages/native-card/src/index.ts`.

## Source type declarations

Source: `native/packages/native-card/src/Card.tokens.ts`

```tsx
export type CardVariant = "surface" | "outline" | "soft" | "ghost";
```

Source: `native/packages/native-card/src/Card.tokens.ts`

```tsx
export type CardSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-card/src/Card.tokens.ts`

```tsx
export function cardPaint(theme: Theme, variant: CardVariant, depth: number): { backgroundColor: string; borderColor: string };
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export interface CardProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** `surface` follows the theme's surface style. */
  variant?: CardVariant;
  size?: CardSize;
  /** The whole card is one button. On by itself when there is an `onPress`. */
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function Card({ variant = "surface", size = "md", onPress, onLongPress, interactive = !!(onPress || onLongPress), onPressIn, onPressOut, style, children, ref, ...props }: CardProps);
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export interface CardSectionProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export type CardHeaderProps = CardSectionProps;
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function CardHeader({ style, ...props }: CardHeaderProps);
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export type CardTitleProps = HeadingProps;
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function CardTitle({ level = 3, style, ...props }: CardTitleProps);
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export type CardDescriptionProps = TextProps;
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function CardDescription({ style, ...props }: CardDescriptionProps);
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export type CardContentProps = CardSectionProps;
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function CardContent(props: CardContentProps);
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export type CardFooterProps = CardSectionProps;
```

Source: `native/packages/native-card/src/Card.tsx`

```tsx
export function CardFooter({ style, ...props }: CardFooterProps);
```

## Source files

- `native/packages/native-card/src/Card.tokens.ts`
- `native/packages/native-card/src/Card.tsx`
- `native/packages/native-card/src/index.ts`
- `native/packages/native-card/package.json`
