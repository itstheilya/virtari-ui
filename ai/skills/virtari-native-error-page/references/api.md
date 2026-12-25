# @virtari-packages/native-error-page API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ErrorPage` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageActions` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageCode` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageDescription` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageDetails` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageMedia` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageTitle` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageActionsProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageCodeProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageDescriptionProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageDetailsProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageFill` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageMediaProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageTitleProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageArt` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageArtProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorPageKind` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorBoundary` (export) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorBoundaryFallbackProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.
- `ErrorBoundaryProps` (type) from `@virtari-packages/native-error-page`; source: `native/packages/native-error-page/src/index.ts`.

## Source type declarations

Source: `native/packages/native-error-page/src/ErrorBoundary.tsx`

```tsx
export interface ErrorBoundaryFallbackProps {
  error: unknown;
  /** Clears the error and renders the children again. */
  reset: () => void;
}
```

Source: `native/packages/native-error-page/src/ErrorBoundary.tsx`

```tsx
export interface ErrorBoundaryProps {
  children?: ReactNode;
  /** What to show in place of the children, usually an `ErrorPage`. */
  fallback: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
  /** Called once per caught error. Send it to the error log here. */
  onError?: (error: unknown, info: ErrorInfo) => void;
  /** Called by `reset`, before the children render again. Clear the state that broke here. */
  onReset?: () => void;
  /** When one of these changes, the error clears by itself. Pass the current route. */
  resetKeys?: readonly unknown[];
}
```

Source: `native/packages/native-error-page/src/ErrorPage.tokens.ts`

```tsx
export type ErrorPageKind = "crash" | "not-found" | "offline" | "forbidden" | "maintenance";
```

Source: `native/packages/native-error-page/src/ErrorPage.tokens.ts`

```tsx
export type ArtStart = { x?: number; y?: number; turn?: number };
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export type ErrorPageFill = "screen" | "region";
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageProps extends Omit<ViewProps, "ref"> {
  fill?: ErrorPageFill;
  /** Moves the screen reader to the title when the page appears. For an error that replaces what a person was using. */
  focusOnMount?: boolean;
  /** Stays at the bottom without moving the message off center: `ErrorPageDetails`, a status link. */
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPage({ fill = "screen", focusOnMount = false, footer, style, children, ref, ...props }: ErrorPageProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageMediaProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageMedia({ style, children, ...props }: ErrorPageMediaProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export type ErrorPageCodeProps = TextProps;
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageCode({ style, ...props }: ErrorPageCodeProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export type ErrorPageTitleProps = HeadingProps;
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageTitle({ level = 1, style, ref, ...props }: ErrorPageTitleProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export type ErrorPageDescriptionProps = TextProps;
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageDescription({ style, ...props }: ErrorPageDescriptionProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageActions({ style, ...props }: ErrorPageActionsProps);
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageDetailsProps extends Omit<ViewProps, "ref"> {
  /** The words on the control that opens it. */
  summary: string;
  defaultOpen?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageDetails({ summary, defaultOpen = false, style, children, ...props }: ErrorPageDetailsProps);
```

Source: `native/packages/native-error-page/src/ErrorPageArt.tsx`

```tsx
export interface ErrorPageArtProps extends Omit<ViewProps, "ref" | "children"> {
  kind?: ErrorPageKind;
  /** Drawn width in points. The height follows. */
  width?: number;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-error-page/src/ErrorPageArt.tsx`

```tsx
export function ErrorPageArt({ kind = "crash", width: given, style, ...props }: ErrorPageArtProps);
```

## Source files

- `native/packages/native-error-page/src/ErrorBoundary.tsx`
- `native/packages/native-error-page/src/ErrorPage.tokens.ts`
- `native/packages/native-error-page/src/ErrorPage.tsx`
- `native/packages/native-error-page/src/ErrorPageArt.tsx`
- `native/packages/native-error-page/src/index.ts`
- `native/packages/native-error-page/package.json`
