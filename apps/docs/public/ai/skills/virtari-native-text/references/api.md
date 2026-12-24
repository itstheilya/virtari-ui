# @virtari-packages/native-text API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Text` (export) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextProps` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextSize` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextTone` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextWeight` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `Heading` (export) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `HeadingLevel` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `HeadingProps` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `HeadingSize` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `HeadingTracking` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextLeading` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextAlign` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `TextStep` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.
- `Tone` (type) from `@virtari-packages/native-text`; source: `native/packages/native-text/src/index.ts`.

## Source type declarations

Source: `native/packages/native-text/src/Heading.tsx`

```tsx
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
```

Source: `native/packages/native-text/src/Heading.tsx`

```tsx
export type HeadingSize = TextStep;
```

Source: `native/packages/native-text/src/Heading.tsx`

```tsx
export type HeadingTracking = keyof Theme["tracking"];
```

Source: `native/packages/native-text/src/Heading.tsx`

```tsx
export interface HeadingProps extends Omit<RNTextProps, "ref"> {
  /** Announced heading level. Do not skip levels on a screen. */
  level?: HeadingLevel;
  /** Visual size. Follows `level` unless set. */
  size?: HeadingSize;
  weight?: FontWeight;
  tone?: Tone;
  align?: TextAlign;
  leading?: Leading;
  tracking?: HeadingTracking;
  truncate?: boolean;
  asChild?: boolean;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-text/src/Heading.tsx`

```tsx
export function Heading({ level = 2, size, weight = "semibold", tone = "default", align, leading, tracking, truncate = false, asChild = false, style, ref, ...props }: HeadingProps);
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export type TextStep = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export type Tone = "default" | "muted" | "subtle" | "primary" | "success" | "warning" | "danger" | "info" | "accent" | "inherit";
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export type TextAlign = "start" | "center" | "end" | "justify";
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export type Leading = keyof Theme["leading"];
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export function toneColor({ color }: Theme, tone: Tone, inherited: string | undefined): string;
```

Source: `native/packages/native-text/src/Text.tokens.ts`

```tsx
export function textAlign(align: TextAlign = "start", direction: Direction, platform: string, appIsRTL: boolean);
```

Source: `native/packages/native-text/src/Text.tsx`

```tsx
export type TextSize = TextStep;
```

Source: `native/packages/native-text/src/Text.tsx`

```tsx
export type TextWeight = FontWeight;
```

Source: `native/packages/native-text/src/Text.tsx`

```tsx
export type TextTone = Tone;
```

Source: `native/packages/native-text/src/Text.tsx`

```tsx
export interface TextProps extends Omit<RNTextProps, "ref"> {
  size?: TextSize;
  weight?: TextWeight;
  /** `inherit` takes the color of the control it sits in. */
  tone?: TextTone;
  align?: TextAlign;
  leading?: Leading;
  /** One line, ending in an ellipsis. */
  truncate?: boolean;
  asChild?: boolean;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-text/src/Text.tsx`

```tsx
export function Text({ size = "3", weight, tone = "default", align, leading, truncate = false, asChild = false, style, ref, ...props }: TextProps);
```

## Source files

- `native/packages/native-text/src/Heading.tsx`
- `native/packages/native-text/src/index.ts`
- `native/packages/native-text/src/Text.tokens.ts`
- `native/packages/native-text/src/Text.tsx`
- `native/packages/native-text/package.json`
