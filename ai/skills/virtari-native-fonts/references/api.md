# @virtari-packages/native-fonts API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `geist` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `geistMono` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `vazirmatn` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `readexPro` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `VirtariFonts` (type) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `fontsFor` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `FontFiles` (type) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `fontFamilies` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.
- `useVirtariFonts` (export) from `@virtari-packages/native-fonts`; source: `native/packages/native-fonts/src/index.ts`.

## Source type declarations

Source: `native/packages/native-fonts/src/index.ts`

```tsx
export interface VirtariFonts {
  sans?: string;
  mono?: string;
}
```

Source: `native/packages/native-fonts/src/index.ts`

```tsx
export function fontsFor(language?: string | null): Required<VirtariFonts>;
```

Source: `native/packages/native-fonts/src/index.ts`

```tsx
export type FontFiles = Readonly<Record<string, FontSource>>;
```

Source: `native/packages/native-fonts/src/index.ts`

```tsx
export function fontFamilies(files: FontFiles): FontFamilyDefinition[];
```

Source: `native/packages/native-fonts/src/index.ts`

```tsx
export function useVirtariFonts(files: FontFiles, language?: string | null): VirtariFonts;
```

## Source files

- `native/packages/native-fonts/src/index.ts`
- `native/packages/native-fonts/package.json`
