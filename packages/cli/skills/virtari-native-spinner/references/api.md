# @virtari-packages/native-spinner API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Spinner` (export) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.
- `SpinnerProps` (type) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.
- `SpinnerColor` (type) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.
- `SpinnerSize` (type) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.
- `SpinnerSpeed` (type) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.
- `SpinnerVariant` (type) from `@virtari-packages/native-spinner`; source: `native/packages/native-spinner/src/index.ts`.

## Source type declarations

Source: `native/packages/native-spinner/src/Spinner.tokens.ts`

```tsx
export type SpinnerVariant = "ring" | "segments" | "dots" | "bars" | "ripple" | "orbit";
```

Source: `native/packages/native-spinner/src/Spinner.tokens.ts`

```tsx
export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-spinner/src/Spinner.tokens.ts`

```tsx
export type SpinnerColor = Intent | "neutral" | "current";
```

Source: `native/packages/native-spinner/src/Spinner.tokens.ts`

```tsx
export type SpinnerSpeed = "slow" | "normal" | "fast";
```

Source: `native/packages/native-spinner/src/Spinner.tokens.ts`

```tsx
export function spinnerPaint({ color }: Theme, name: SpinnerColor, inherited: string | undefined): { ink: string; track: string };
```

Source: `native/packages/native-spinner/src/Spinner.tsx`

```tsx
export interface SpinnerProps extends Omit<ViewProps, "ref" | "children"> {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  /** `current` takes the color of the control it sits in. */
  color?: SpinnerColor;
  speed?: SpinnerSpeed;
  /** Read by a screen reader, in the app's language. Pass "" when the words next to it say the same. */
  label?: string;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-spinner/src/Spinner.tsx`

```tsx
export function Spinner({ variant = "ring", size = "md", color = "primary", speed = "normal", label = "Loading", style, ref, ...props }: SpinnerProps);
```

## Source files

- `native/packages/native-spinner/src/index.ts`
- `native/packages/native-spinner/src/Spinner.tokens.ts`
- `native/packages/native-spinner/src/Spinner.tsx`
- `native/packages/native-spinner/package.json`
