# @virtari-packages/native-utils API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `withAlpha` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/color.ts`.
- `glassInk` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/color.ts`.
- `useEvent` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/hooks.ts`.
- `ControllableStateOptions` (type) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/hooks.ts`.
- `useControllableState` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/hooks.ts`.
- `mergeRefs` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/hooks.ts`.
- `composeHandlers` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/hooks.ts`.
- `SPRINGS` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/spring.ts`.
- `springTo` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/spring.ts`.
- `springBy` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/spring.ts`.
- `fadeTo` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/spring.ts`.
- `rubberBand` (export) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/spring.ts`.
- `ViewRef` (type) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/refs.ts`.
- `TextRef` (type) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/refs.ts`.
- `TextInputRef` (type) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/refs.ts`.
- `ScrollViewRef` (type) from `@virtari-packages/native-utils`; source: `native/packages/native-utils/src/refs.ts`.

## Source type declarations

Source: `native/packages/native-utils/src/color.ts`

```tsx
export function withAlpha(color: string, alpha: number): string;
```

Source: `native/packages/native-utils/src/color.ts`

```tsx
export function glassInk(color: string, dark: boolean): string;
```

Source: `native/packages/native-utils/src/hooks.ts`

```tsx
export function useEvent<A extends unknown[], R>(handler: ((...args: A) => R) | undefined): (...args: A) => R | undefined;
```

Source: `native/packages/native-utils/src/hooks.ts`

```tsx
export interface ControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}
```

Source: `native/packages/native-utils/src/hooks.ts`

```tsx
export function useControllableState<T>({ value, defaultValue, onChange }: ControllableStateOptions<T>): [T, (next: T | ((current: T) => T)) => void];
```

Source: `native/packages/native-utils/src/hooks.ts`

```tsx
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T>;
```

Source: `native/packages/native-utils/src/hooks.ts`

```tsx
export function composeHandlers<E>(theirs: ((event: E) => void) | null | undefined, ours: ((event: E) => void) | undefined);
```

Source: `native/packages/native-utils/src/refs.ts`

```tsx
export type ViewRef = ComponentRef<typeof View>;
```

Source: `native/packages/native-utils/src/refs.ts`

```tsx
export type TextRef = ComponentRef<typeof Text>;
```

Source: `native/packages/native-utils/src/refs.ts`

```tsx
export type TextInputRef = ComponentRef<typeof TextInput>;
```

Source: `native/packages/native-utils/src/refs.ts`

```tsx
export type ScrollViewRef = ComponentRef<typeof ScrollView>;
```

Source: `native/packages/native-utils/src/spring.ts`

```tsx
export function springTo(value: number, name: SpringName = "settle", reduced = false, velocity = 0, done?: (finished?: boolean) => void);
```

Source: `native/packages/native-utils/src/spring.ts`

```tsx
export function springBy(value: number, omega: number, zeta: number, reduced = false);
```

Source: `native/packages/native-utils/src/spring.ts`

```tsx
export function fadeTo(
  value: number,
  duration: keyof typeof durations | number = "fast",
  easing: keyof typeof easings = "swift",
  reduced = false,
  done?: (finished?: boolean) => void,
);
```

Source: `native/packages/native-utils/src/spring.ts`

```tsx
export function rubberBand(offset: number, limit: number, resistance = 0.55): number;
```

## Source files

- `native/packages/native-utils/src/color.ts`
- `native/packages/native-utils/src/hooks.ts`
- `native/packages/native-utils/src/index.ts`
- `native/packages/native-utils/src/refs.ts`
- `native/packages/native-utils/src/spring.ts`
- `native/packages/native-utils/package.json`
