# @virtari-packages/native-label API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Label` (export) from `@virtari-packages/native-label`; source: `native/packages/native-label/src/index.ts`.
- `LabelProps` (type) from `@virtari-packages/native-label`; source: `native/packages/native-label/src/index.ts`.
- `LabelScope` (export) from `@virtari-packages/native-label`; source: `native/packages/native-label/src/index.ts`.
- `useLabelTarget` (export) from `@virtari-packages/native-label`; source: `native/packages/native-label/src/index.ts`.

## Source type declarations

Source: `native/packages/native-label/src/Label.tokens.ts`

```tsx
export interface LabelState { disabled: boolean; invalid: boolean }
```

Source: `native/packages/native-label/src/Label.tokens.ts`

```tsx
export function labelColor({ color }: Theme, { disabled, invalid }: LabelState): string;
```

Source: `native/packages/native-label/src/Label.tsx`

```tsx
export interface LabelProps extends Omit<TextProps, "ref"> {
  /** Adds the required marker. */
  required?: boolean;
  /** What marks a required field. Hidden from screen readers, which hear the control's own state. */
  requiredIndicator?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-label/src/Label.tsx`

```tsx
export function Label({ required = false, requiredIndicator = "*", disabled, invalid = false, onPress, style, children, ref, ...props }: LabelProps);
```

Source: `native/packages/native-label/src/LabelScope.tsx`

```tsx
export function LabelScope({ children }: { children?: ReactNode });
```

Source: `native/packages/native-label/src/LabelScope.tsx`

```tsx
export function useLabelTarget(focus: (() => void) | undefined);
```

## Source files

- `native/packages/native-label/src/index.ts`
- `native/packages/native-label/src/Label.tokens.ts`
- `native/packages/native-label/src/Label.tsx`
- `native/packages/native-label/src/LabelScope.tsx`
- `native/packages/native-label/package.json`
