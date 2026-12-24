# @virtari-packages/native-kbd API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Kbd` (export) from `@virtari-packages/native-kbd`; source: `native/packages/native-kbd/src/index.ts`.
- `KbdShortcut` (export) from `@virtari-packages/native-kbd`; source: `native/packages/native-kbd/src/index.ts`.
- `KbdProps` (type) from `@virtari-packages/native-kbd`; source: `native/packages/native-kbd/src/index.ts`.
- `KbdShortcutProps` (type) from `@virtari-packages/native-kbd`; source: `native/packages/native-kbd/src/index.ts`.
- `KeyboardPlatform` (type) from `@virtari-packages/native-kbd`; source: `native/packages/native-kbd/src/index.ts`.

## Source type declarations

Source: `native/packages/native-kbd/src/Kbd.tsx`

```tsx
export interface KbdProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-kbd/src/Kbd.tsx`

```tsx
export function Kbd({ style, children, ref, ...props }: KbdProps);
```

Source: `native/packages/native-kbd/src/Kbd.tsx`

```tsx
export interface KbdShortcutProps extends Omit<KbdProps, "children"> {
  /** Such as `mod+k`. `mod` is Command on Apple keyboards and Control elsewhere. */
  combo: string;
  /** Only for a known other computer, or documentation. */
  platform?: KeyboardPlatform;
}
```

Source: `native/packages/native-kbd/src/Kbd.tsx`

```tsx
export function KbdShortcut({ combo, platform = keyboardPlatform(), accessibilityLabel, style, ...props }: KbdShortcutProps);
```

Source: `native/packages/native-kbd/src/shortcut.ts`

```tsx
export type KeyboardPlatform = "mac" | "other";
```

Source: `native/packages/native-kbd/src/shortcut.ts`

```tsx
export function keyboardPlatform(): KeyboardPlatform;
```

Source: `native/packages/native-kbd/src/shortcut.ts`

```tsx
export function describeCombo(combo: string, platform: KeyboardPlatform): { shown: string; spoken: string };
```

## Source files

- `native/packages/native-kbd/src/index.ts`
- `native/packages/native-kbd/src/Kbd.tsx`
- `native/packages/native-kbd/src/shortcut.ts`
- `native/packages/native-kbd/package.json`
