# @virtari-packages/native-alert API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Alert` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertActions` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertClose` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertContent` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertDescription` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertIcon` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertTitle` (export) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertActionsProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertCloseProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertContentProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertDescriptionProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertIconProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertTitleProps` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertAppearance` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertSize` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.
- `AlertVariant` (type) from `@virtari-packages/native-alert`; source: `native/packages/native-alert/src/index.ts`.

## Source type declarations

Source: `native/packages/native-alert/src/Alert.tokens.ts`

```tsx
export type AlertVariant = "info" | "success" | "warning" | "danger";
```

Source: `native/packages/native-alert/src/Alert.tokens.ts`

```tsx
export type AlertSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-alert/src/Alert.tokens.ts`

```tsx
export type AlertAppearance = "soft" | "solid" | "outline";
```

Source: `native/packages/native-alert/src/Alert.tokens.ts`

```tsx
export interface AlertPaint { background: string; border: string; ink: string; icon: string }
```

Source: `native/packages/native-alert/src/Alert.tokens.ts`

```tsx
export function alertPaint({ color, isDark }: Theme, variant: AlertVariant, appearance: AlertAppearance): AlertPaint;
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertProps extends Omit<ViewProps, "ref"> {
  variant?: AlertVariant;
  size?: AlertSize;
  appearance?: AlertAppearance;
  /** Opens and closes the alert with a motion that moves what is below it along. Leave out for an alert that is simply there. */
  open?: boolean;
  /**
   * How it is read out when it appears. Danger interrupts, the others wait their turn.
   * Use `off` for a notice that belongs to the page.
   */
  live?: "assertive" | "polite" | "off";
  /** The word for the severity, read with the icon, in the app's language. */
  severityLabel?: string;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function Alert({ open, style, ...props }: AlertProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertIconProps extends Omit<ViewProps, "ref"> {
  /** Replaces the icon of the severity. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertIcon({ children, style, ref, ...props }: AlertIconProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertContentProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertContent({ style, children, ref, ...props }: AlertContentProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertTitleProps extends TextProps {
  /** Makes it a heading of this level. Most alerts are not part of the outline. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertTitle({ level, ...props }: AlertTitleProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export type AlertDescriptionProps = TextProps;
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertDescription(props: AlertDescriptionProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertActions({ style, children, ref, ...props }: AlertActionsProps);
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export interface AlertCloseProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild"> {
  style?: StyleProp<ViewStyle>;
  /** Replaces the cross. */
  children?: ReactNode;
}
```

Source: `native/packages/native-alert/src/Alert.tsx`

```tsx
export function AlertClose({ accessibilityLabel = "Dismiss", style, children, ...props }: AlertCloseProps);
```

## Source files

- `native/packages/native-alert/src/Alert.tokens.ts`
- `native/packages/native-alert/src/Alert.tsx`
- `native/packages/native-alert/src/index.ts`
- `native/packages/native-alert/package.json`
