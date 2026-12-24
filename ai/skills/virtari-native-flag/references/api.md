# @virtari-packages/native-flag API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Flag` (export) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `flagEmoji` (export) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `registerFlags` (export) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `FlagProps` (type) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `FlagSize` (type) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `countryCodes` (export) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `hasFlag` (export) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.
- `CountryCode` (type) from `@virtari-packages/native-flag`; source: `native/packages/native-flag/src/index.ts`.

## Source type declarations

Source: `native/packages/native-flag/src/codes.ts`

```tsx
export type CountryCode = (typeof countryCodes)[number];
```

Source: `native/packages/native-flag/src/Flag.tokens.ts`

```tsx
export type FlagSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number;
```

Source: `native/packages/native-flag/src/Flag.tsx`

```tsx
export interface FlagProps extends Omit<ViewProps, "style" | "children"> {
  /** ISO 3166-1 alpha-2 code in lowercase, or a region such as `gb-eng`. */
  code: CountryCode;
  size?: FlagSize;
  /** `true` is a small corner, `"full"` a circle, `false` a hard corner. */
  rounded?: boolean | "full";
  /** Says what the flag means. Without it the flag is hidden from screen readers. */
  title?: string;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-flag/src/Flag.tsx`

```tsx
export function registerFlags(svgByCode: Partial<Record<CountryCode, string>>);
```

Source: `native/packages/native-flag/src/Flag.tsx`

```tsx
export function flagEmoji(code: string): string | null;
```

## Source files

- `native/packages/native-flag/src/codes.ts`
- `native/packages/native-flag/src/drawings.ts`
- `native/packages/native-flag/src/Flag.tokens.ts`
- `native/packages/native-flag/src/Flag.tsx`
- `native/packages/native-flag/src/index.ts`
- `native/packages/native-flag/package.json`
