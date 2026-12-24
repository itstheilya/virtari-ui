# @virtari-packages/native-avatar API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Avatar` (export) from `@virtari-packages/native-avatar`; source: `native/packages/native-avatar/src/index.ts`.
- `AvatarProps` (type) from `@virtari-packages/native-avatar`; source: `native/packages/native-avatar/src/index.ts`.
- `avatarSlot` (export) from `@virtari-packages/native-avatar`; source: `native/packages/native-avatar/src/index.ts`.
- `AvatarColor` (type) from `@virtari-packages/native-avatar`; source: `native/packages/native-avatar/src/index.ts`.
- `AvatarSize` (type) from `@virtari-packages/native-avatar`; source: `native/packages/native-avatar/src/index.ts`.

## Source type declarations

Source: `native/packages/native-avatar/src/Avatar.tokens.ts`

```tsx
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-avatar/src/Avatar.tokens.ts`

```tsx
export type AvatarColor = "neutral" | "auto" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
```

Source: `native/packages/native-avatar/src/Avatar.tokens.ts`

```tsx
export function avatarPaint({ color, isDark }: Theme, slot: Exclude<AvatarColor, "auto">): { background: string; ink: string };
```

Source: `native/packages/native-avatar/src/Avatar.tokens.ts`

```tsx
export function avatarSlot(key: string): Exclude<AvatarColor, "auto" | "neutral">;
```

Source: `native/packages/native-avatar/src/Avatar.tsx`

```tsx
export interface AvatarProps extends Omit<ViewProps, "ref" | "children"> {
  /** An address, or a bundled picture from `require()`. */
  src?: string | ImageSourcePropType;
  /** Who it is. Pass "" when the name stands next to it, and a reader skips the avatar. */
  alt?: string;
  /** Initials, shown until the picture has loaded and when it fails. */
  fallback: string;
  size?: AvatarSize;
  /** Color behind the initials. `auto` picks one of eight from `colorKey`. */
  color?: AvatarColor;
  /** Something stable about the person, such as an id, so their color never changes. */
  colorKey?: string;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-avatar/src/Avatar.tsx`

```tsx
export function Avatar({ src, alt, fallback, size = "md", color = "neutral", colorKey, style, ref, ...props }: AvatarProps);
```

## Source files

- `native/packages/native-avatar/src/Avatar.tokens.ts`
- `native/packages/native-avatar/src/Avatar.tsx`
- `native/packages/native-avatar/src/index.ts`
- `native/packages/native-avatar/package.json`
