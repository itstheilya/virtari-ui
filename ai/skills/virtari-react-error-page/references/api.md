# @virtari-packages/react-error-page API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": {
    "import": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "require": {
      "types": "./dist/index.d.cts",
      "default": "./dist/index.cjs"
    }
  },
  "./styles": "./dist/ErrorPage.css",
  "./tokens": "./dist/ErrorPage.tokens.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `ErrorPage` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageActions` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageCode` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageDescription` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageDetails` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageMedia` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageTitle` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageActionsProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageCodeProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageDescriptionProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageDetailsProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageFill` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageMediaProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageTitleProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageArt` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageArtProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorPageKind` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorBoundary` (export) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorBoundaryFallbackProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.
- `ErrorBoundaryProps` (type) from `@virtari-packages/react-error-page`; source: `packages/react-error-page/src/index.ts`.

## Source type declarations

Source: `packages/react-error-page/src/ErrorBoundary.tsx`

```tsx
export interface ErrorBoundaryFallbackProps {
  error: unknown;
  /** Clears the error and renders the children again. */
  reset: () => void;
}
```

Source: `packages/react-error-page/src/ErrorBoundary.tsx`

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

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export type ErrorPageFill = "screen" | "region";
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageProps extends HTMLAttributes<HTMLElement> {
  fill?: ErrorPageFill;
  /** Root element. `main` for a whole screen, `section` for a region. */
  as?: ElementType;
  /**
   * Moves focus to the title when the page appears, so a screen reader reads it
   * and the keyboard starts there. For an error that replaces what a person was
   * using; leave it off when the browser itself loaded the page.
   */
  focusOnMount?: boolean;
  /** Stays at the bottom without moving the message off center: `ErrorPageDetails`, a status link. */
  footer?: ReactNode;
  ref?: Ref<HTMLElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPage({ fill = "screen", as, focusOnMount = false, footer, className, children, ref, ...props }: ErrorPageProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageMediaProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageMedia({ className, ...props }: ErrorPageMediaProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageCodeProps extends HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageCode({ className, ...props }: ErrorPageCodeProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level. 1 for a whole screen, 2 inside a page that has its own title. */
  level?: 1 | 2 | 3;
  ref?: Ref<HTMLHeadingElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageTitle({ level = 1, className, ...props }: ErrorPageTitleProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageDescription({ className, ...props }: ErrorPageDescriptionProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageActionsProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageActions({ className, ...props }: ErrorPageActionsProps);
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export interface ErrorPageDetailsProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  /** The words on the control that opens it. */
  summary: ReactNode;
  ref?: Ref<HTMLDetailsElement>;
}
```

Source: `packages/react-error-page/src/ErrorPage.tsx`

```tsx
export function ErrorPageDetails({ summary, className, children, ...props }: ErrorPageDetailsProps);
```

Source: `packages/react-error-page/src/ErrorPageArt.tsx`

```tsx
export type ErrorPageKind = "crash" | "not-found" | "offline" | "forbidden" | "maintenance";
```

Source: `packages/react-error-page/src/ErrorPageArt.tsx`

```tsx
export interface ErrorPageArtProps extends Omit<SVGAttributes<SVGSVGElement>, "children" | "viewBox"> {
  kind?: ErrorPageKind;
  ref?: Ref<SVGSVGElement>;
}
```

Source: `packages/react-error-page/src/ErrorPageArt.tsx`

```tsx
export function ErrorPageArt({ kind = "crash", className, ...props }: ErrorPageArtProps);
```

## Source files

- `packages/react-error-page/src/ErrorBoundary.tsx`
- `packages/react-error-page/src/ErrorPage.css`
- `packages/react-error-page/src/ErrorPage.tokens.css`
- `packages/react-error-page/src/ErrorPage.tsx`
- `packages/react-error-page/src/ErrorPageArt.tsx`
- `packages/react-error-page/src/index.ts`
- `packages/react-error-page/package.json`
