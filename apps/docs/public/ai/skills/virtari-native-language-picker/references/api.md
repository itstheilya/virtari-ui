# @virtari-packages/native-language-picker API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `LanguagePicker` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguagePickerProps` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LocaleTag` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguageLabel` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguagePickerOption` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguageLabelProps` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguagePickerOptionProps` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `UiLocale` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LOCALE_TO_FLAG` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `languages` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `languagesByLocale` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `localeToFlag` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `resolveLanguage` (export) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.
- `LanguageEntry` (type) from `@virtari-packages/native-language-picker`; source: `native/packages/native-language-picker/src/index.ts`.

## Source type declarations

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export type UiLocale = "en" | "fa" | "ar";
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export interface LanguageNameProps {
  entry: LanguageEntry;
  uiLocale?: UiLocale;
  look: { flag: number; name: TextSize; native: TextSize | null };
  /** Gives one-line rows the height of two-line ones. */
  even?: boolean;
  hideFlag?: boolean;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export function LanguageName({ entry, uiLocale = "en", look, even = false, hideFlag = false, style }: LanguageNameProps);
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export interface LanguagePickerOptionProps {
  entry: LanguageEntry;
  /** The name in its own script, below. Default true. */
  showNative?: boolean;
  uiLocale?: UiLocale;
}
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export function LanguagePickerOption({ entry, showNative = true, uiLocale }: LanguagePickerOptionProps);
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export interface LanguageLabelProps {
  /** BCP 47 tag, such as `en`, `fa-IR` or `zh-Hant`. */
  locale: string;
  /** Adds the name in its own script as a second line. */
  showNative?: boolean;
  hideFlag?: boolean;
  uiLocale?: UiLocale;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-language-picker/src/LanguageName.tsx`

```tsx
export function LanguageLabel({ locale, showNative = false, hideFlag, uiLocale, style }: LanguageLabelProps);
```

Source: `native/packages/native-language-picker/src/LanguagePicker.tsx`

```tsx
export type LocaleTag = string;
```

Source: `native/packages/native-language-picker/src/LanguagePicker.tsx`

```tsx
export interface LanguagePickerProps extends FieldControlProps {
  value?: LocaleTag;
  defaultValue?: LocaleTag;
  onChange?: (locale: LocaleTag) => void;
  /** Only these, in this order. Pass the languages your app is translated into. */
  locales?: readonly LocaleTag[];
  /** Moved to the top. */
  preferredLocales?: readonly LocaleTag[];
  size?: SelectSize;
  appearance?: SelectAppearance;
  /** Adds each language's name in its own script. Default true. */
  showNativeName?: boolean;
  /** Language of the picker itself: names and built-in words. Follows the device by default. */
  uiLocale?: UiLocale;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** Heading of the sheet. The field's label by default. */
  title?: string;
  description?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-language-picker/src/LanguagePicker.tsx`

```tsx
export function LanguagePicker({
  value: given, defaultValue = "", onChange, locales, preferredLocales, size = "md", appearance, showNativeName = true, uiLocale, open, onOpenChange,
  placeholder, title, description, searchPlaceholder, emptyMessage, closeLabel, invalid, disabled, accessibilityLabel, ...props
}: LanguagePickerProps);
```

Source: `native/packages/native-language-picker/src/languages.ts`

```tsx
export interface LanguageEntry {
  /** BCP 47 tag, such as `fa` or `pt-BR`. */
  locale: string;
  /** Null where no country stands for the language. */
  flag: CountryCode | null;
  english: string;
  native: string;
  names: { en: string; fa: string; ar: string };
}
```

Source: `native/packages/native-language-picker/src/languages.ts`

```tsx
export function resolveLanguage(locale?: string | null): LanguageEntry | null;
```

## Source files

- `native/packages/native-language-picker/src/index.ts`
- `native/packages/native-language-picker/src/LanguageName.tsx`
- `native/packages/native-language-picker/src/LanguagePicker.tokens.ts`
- `native/packages/native-language-picker/src/LanguagePicker.tsx`
- `native/packages/native-language-picker/src/languages.ts`
- `native/packages/native-language-picker/src/table.ts`
- `native/packages/native-language-picker/package.json`
