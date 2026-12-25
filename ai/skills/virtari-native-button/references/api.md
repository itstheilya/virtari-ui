# @virtari-packages/native-button API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Button` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonProps` (type) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonGroupContext` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `useGroupMotion` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonGroupContextValue` (type) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `BUTTON_SIZES` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `SOFT_DYE` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `buttonGlass` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `buttonPaint` (export) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonColor` (type) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonSize` (type) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.
- `ButtonVariant` (type) from `@virtari-packages/native-button`; source: `native/packages/native-button/src/index.ts`.

## Source type declarations

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export type ButtonColor = Intent | "contrast";
```

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export type ButtonVariant = "solid" | "outline" | "ghost" | "soft" | "link";
```

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export type ButtonSize = ControlSize;
```

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export interface ButtonPaint { background: string; border: string; ink: string }
```

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export function buttonPaint(theme: Theme, name: ButtonColor, variant: ButtonVariant, pressed: boolean): ButtonPaint;
```

Source: `native/packages/native-button/src/Button.tokens.ts`

```tsx
export function buttonGlass(theme: Theme, name: ButtonColor, variant: ButtonVariant): { ink: string; dye?: string } | null;
```

Source: `native/packages/native-button/src/Button.tsx`

```tsx
export interface ButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "swell" | "pull" | "pulse" | "body" | "under"> {
  /** What the action means. */
  color?: ButtonColor;
  /** How loud it is. One solid button per view. */
  variant?: ButtonVariant;
  /** `md` is 44 points on touch. */
  size?: ButtonSize;
  /** Shows a spinner in place of the label, keeps the width, and blocks presses. */
  loading?: boolean;
  /** Spoken while loading, in the app's language. */
  loadingText?: string;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  /** Square, for a lone icon. Needs `accessibilityLabel`. */
  iconOnly?: boolean;
  fullWidth?: boolean;
  /**
   * `"success"` swells the button once and draws a check in its leading icon slot, or in place of the
   * icon of an icon-only button. The button's name is spoken when it turns on, so say what succeeded
   * in the label or `accessibilityLabel`. Clear it yourself when the moment has passed.
   */
  status?: "success";
  children?: ReactNode;
}
```

Source: `native/packages/native-button/src/Button.tsx`

```tsx
export function Button({
  color: ownColor, variant: ownVariant, size: ownSize, loading = false, loadingText = "Loading", leftSection, rightSection,
  iconOnly, fullWidth = false, status, disabled: ownDisabled, style, children, accessibilityLabel, accessibilityState, ...props
}: ButtonProps);
```

Source: `native/packages/native-button/src/context.ts`

```tsx
export interface ButtonGroupContextValue {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** The group presses as one body, so its buttons do not shrink on their own. */
  attached?: boolean;
  /** The body of an attached group, which its buttons press, pull and release. */
  motion?: PressMotion;
}
```

Source: `native/packages/native-button/src/context.ts`

```tsx
export function useGroupMotion(to: number, host: RefObject<unknown>): PressMotion;
```

## Source files

- `native/packages/native-button/src/Button.tokens.ts`
- `native/packages/native-button/src/Button.tsx`
- `native/packages/native-button/src/context.ts`
- `native/packages/native-button/src/index.ts`
- `native/packages/native-button/package.json`
